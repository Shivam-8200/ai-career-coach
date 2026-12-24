import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export const MODEL = "gemini-2.5-flash";

const MODELS = [MODEL, MODEL, "gemini-3.5-flash-lite"];

async function generate(request) {
   
  let lastError;
  for (const [i, model] of MODELS.entries()) {
    try {
      return await ai.models.generateContent({ ...request, model });
    } catch (err) {
      lastError = err;
      if (![429, 500, 503].includes(err.status)) throw err;
      console.warn(`Gemini ${model} failed with ${err.status}`);
      if (i < MODELS.length - 1) await new Promise((r) => setTimeout(r, 1000 * 2 ** i));
    }
  }
  throw lastError;
}

async function askGroq(prompt) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-20b",
      reasoning_effort: "low",
      messages: [{ role: "user", content: prompt }],
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`Groq ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.choices[0].message.content.trim();
}

function canUseGroq(err) {
  const ok = [429, 500, 503].includes(err.status) && Boolean(process.env.GROQ_API_KEY);
  if (ok) console.warn("Gemini unavailable, using Groq");
  return ok;
}

export async function generateText(prompt) {
  try {
    const res = await generate({ contents: prompt });
    return res.text.trim();
  } catch (err) {
    if (!canUseGroq(err)) throw err;
    return askGroq(prompt);
  }
}

// Forces JSON that matches `schema`
export async function generateJSON(prompt, schema) {
  try {
    const res = await generate({
      contents: prompt,
      config: { responseMimeType: "application/json", responseSchema: schema },
    });
    return JSON.parse(res.text);
  } catch (err) {
    if (!canUseGroq(err)) throw err;
    const text = await askGroq(
      `${prompt}\n\nReply with only valid JSON matching this schema:\n${JSON.stringify(schema)}`
    );
    const start = text.search(/[\[{]/);
    const end = Math.max(text.lastIndexOf("}"), text.lastIndexOf("]"));
    return JSON.parse(text.slice(start, end + 1));
  }
}