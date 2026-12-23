import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const DIMS = 768;

// taskType: "RETRIEVAL_DOCUMENT" for chunks, "RETRIEVAL_QUERY" for user questions
export async function embedMany(texts, taskType = "RETRIEVAL_DOCUMENT") {
  const res = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: texts,
    config: { taskType, outputDimensionality: DIMS },
  });
  return res.embeddings.map((e) => e.values);
}

export async function embed(text, taskType = "RETRIEVAL_QUERY") {
  return (await embedMany([text], taskType))[0];
}