import fs from "node:fs";
import { Type } from "@google/genai";
import { generateJSON } from "../lib/gemini.js";

const TOPICS = [
  "javascript-core", "react", "nextjs", "nodejs-express", "sql-postgres",
  "prisma-orm", "mongodb", "dsa-core", "system-design-basics",
  "redis-caching", "docker-aws-basics", "rest-auth-security", "behavioral-hr",
];

const schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: { title: { type: Type.STRING }, content: { type: Type.STRING } },
    required: ["title", "content"],
  },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync("data/corpus", { recursive: true });

for (const topic of TOPICS) {
      if (fs.existsSync(`data/corpus/${topic}.md`)) continue; // already generated
  const prompt = `You are writing study notes for a fresher preparing for software engineer interviews.
Topic: ${topic}.
Write 12 sections. Each section: a specific concept as the title (e.g. "useEffect cleanup and the dependency array"),
and 150-250 words of content: a clear explanation, one concrete example, and one common interview pitfall.
Plain text only, no markdown headings. Be technically accurate.`;

  let sections;
  for (let attempt = 1; attempt <= 3 && !sections; attempt++) {
    try {
      sections = await generateJSON(prompt, schema);
    } catch (e) {
      console.log(`  retry ${attempt} for ${topic}: ${e.message}`);
      await sleep(15000);
    }
  }
  if (!sections) { console.log(`SKIPPED ${topic}`); continue; }

  const md = sections.map((s) => `## ${s.title}\n${s.content.trim()}`).join("\n\n");
  fs.writeFileSync(`data/corpus/${topic}.md`, md + "\n");
  console.log(`${topic}: ${sections.length} sections`);
  await sleep(8000); // stay under free-tier rate limits
}