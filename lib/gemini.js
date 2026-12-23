import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export const MODEL = "gemini-2.5-flash";

export async function generateText(prompt) {
  const res = await ai.models.generateContent({ model: MODEL, contents: prompt });
  return res.text.trim();
}

// Forces Gemini to return JSON that matches `schema` (no regex, no fences)
export async function generateJSON(prompt, schema) {
  const res = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: { responseMimeType: "application/json", responseSchema: schema },
  });
  return JSON.parse(res.text);
}