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

export async function generateText(prompt) {
  const res = await generate({ contents: prompt });
  return res.text.trim();
}

// Forces Gemini to return JSON that matches `schema` (no regex, no fences)
export async function generateJSON(prompt, schema) {
  const res = await generate({
    contents: prompt,
    config: { responseMimeType: "application/json", responseSchema: schema },
  });
  return JSON.parse(res.text);
}