import { retrieve } from "../lib/rag/retrieve.js";
import { db } from "../lib/prisma.js";

const q = process.argv[2] || "how does useEffect cleanup work";
for (const mode of ["vector", "keyword", "hybrid"]) {
  const t = Date.now();
  const rows = await retrieve(q, { mode });
  console.log(`\n[${mode}] ${Date.now() - t}ms`);
  rows.forEach((r, i) => console.log(`${i + 1}. (${r.topic}) ${r.content.split("\n")[0]}  score=${r.score.toFixed(4)}`));
}
await db.$disconnect();