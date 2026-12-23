import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { db } from "../lib/prisma.js";
import { embedMany } from "../lib/rag/embed.js";

const DIR = "data/corpus";
const BATCH = 20;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// chunking v1: one "## section" = one chunk (we tune this in the eval, Step 3)
function parse(file) {
  const raw = fs.readFileSync(path.join(DIR, file), "utf8");
  return raw.split(/^## /m).slice(1).map((s) => {
    const [title, ...rest] = s.split("\n");
    return { title: title.trim(), content: `${title.trim()}\n${rest.join("\n").trim()}` };
  });
}

const t0 = Date.now();
await db.$executeRaw`TRUNCATE TABLE "KnowledgeChunk", "KnowledgeDoc"`; // safe to re-run
let total = 0;

for (const file of fs.readdirSync(DIR).filter((f) => f.endsWith(".md"))) {
  const topic = file.replace(".md", "");
  const sections = parse(file);
  const doc = await db.knowledgeDoc.create({
    data: { title: topic, source: "synthetic (Gemini-generated study notes)" },
  });

  for (let i = 0; i < sections.length; i += BATCH) {
    const batch = sections.slice(i, i + BATCH);
    const vectors = await embedMany(batch.map((s) => s.content), "RETRIEVAL_DOCUMENT");
    for (let j = 0; j < batch.length; j++) {
      const vec = `[${vectors[j].join(",")}]`;
      await db.$executeRaw`
        INSERT INTO "KnowledgeChunk" (id, "docId", idx, topic, content, embedding, tsv)
        VALUES (${crypto.randomUUID()}, ${doc.id}, ${i + j}, ${topic}, ${batch[j].content},
                ${vec}::vector, to_tsvector('english', ${batch[j].content}))`;
      total++;
    }
    await sleep(2000);
  }
  console.log(`${topic}: ${sections.length} chunks`);
}

console.log(`DONE: ${total} chunks in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
await db.$disconnect();