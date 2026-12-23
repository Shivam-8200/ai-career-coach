import fs from "node:fs";
import { retrieve } from "../lib/rag/retrieve.js";
import { embedMany } from "../lib/rag/embed.js";
import { db } from "../lib/prisma.js";

const K = 5;
const golden = JSON.parse(fs.readFileSync("data/eval/golden.json", "utf8"));
const keyOf = (c) => `${c.topic}|${c.content.split("\n")[0]}`;

// stop early if a gold title does not exist in the database
const known = new Set((await db.knowledgeChunk.findMany({ select: { topic: true, content: true } })).map(keyOf));
const missing = golden.flatMap(([, g]) => g).filter((g) => !known.has(g));
if (missing.length) {
  console.log("Gold titles not found:", missing);
  process.exit(1);
}

const vectors = await embedMany(golden.map(([q]) => q), "RETRIEVAL_QUERY"); // one API call
const report = { date: new Date().toISOString(), questions: golden.length, chunks: known.size, k: K, modes: {} };

for (const mode of ["vector", "keyword", "hybrid"]) {
  let hit = 0, recall = 0, mrr = 0;
  const misses = [];
  for (const [i, [q, gold]] of golden.entries()) {
    const found = (await retrieve(q, { mode, k: K, vector: vectors[i] })).map(keyOf);
    const first = found.findIndex((f) => gold.includes(f));
    recall += gold.filter((g) => found.includes(g)).length / gold.length;
    if (first >= 0) { hit++; mrr += 1 / (first + 1); }
    else misses.push({ q, expected: gold, got: found.slice(0, 3) });
  }
  const n = golden.length;
  report.modes[mode] = { hitAt5: +(hit / n).toFixed(3), recallAt5: +(recall / n).toFixed(3), mrr: +(mrr / n).toFixed(3), misses };
}

console.table(Object.fromEntries(Object.entries(report.modes).map(([m, { misses, ...s }]) => [m, s])));
console.log(`Questions: ${golden.length}, chunks: ${known.size}`);
console.log("Hybrid misses:", report.modes.hybrid.misses.map((m) => m.q));
fs.writeFileSync("data/eval/results.json", JSON.stringify(report, null, 2));
await db.$disconnect();