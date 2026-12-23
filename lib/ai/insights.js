import { Type } from "@google/genai";
import { generateJSON } from "@/lib/gemini";

const str = { type: Type.STRING };
const num = { type: Type.NUMBER };
const strArr = { type: Type.ARRAY, items: str };

const insightsSchema = {
  type: Type.OBJECT,
  properties: {
    salaryRanges: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { role: str, min: num, max: num, median: num, location: str },
        required: ["role", "min", "max", "median", "location"],
      },
    },
    growthRate: num,
    demandLevel: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
    topSkills: strArr,
    marketOutlook: { type: Type.STRING, enum: ["Positive", "Neutral", "Negative"] },
    keyTrends: strArr,
    recommendedSkills: strArr,
  },
  required: ["salaryRanges", "growthRate", "demandLevel", "topSkills", "marketOutlook", "keyTrends", "recommendedSkills"],
};

export async function generateAIInsights(industry) {
  const prompt = `Analyze the current state of the ${industry} industry.
Include at least 5 common roles for salary ranges (annual, USD).
Growth rate should be a percentage. Include at least 5 skills and 5 trends.`;
  return generateJSON(prompt, insightsSchema);
}