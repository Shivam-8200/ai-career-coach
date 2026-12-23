import { db } from "../prisma.js";
import { embed } from "./embed.js";

// Hybrid search: semantic (pgvector) + keyword (Postgres full-text), merged with RRF.
// mode: "hybrid" | "vector" | "keyword"  (we compare these in the eval, Step 3)
export async function retrieve(query, { topic = null, k = 5, mode = "hybrid", vector = null } = {}) {
  const useVec = mode !== "keyword";
  const useKw = mode !== "vector";
  const vec = useVec ? `[${(vector ?? (await embed(query, "RETRIEVAL_QUERY"))).join(",")}]` : null;

  return db.$queryRaw`
    WITH sem AS (
      SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> ${vec}::vector) AS r
      FROM "KnowledgeChunk"
      WHERE ${useVec} AND (${topic}::text IS NULL OR topic = ${topic})
      ORDER BY embedding <=> ${vec}::vector
      LIMIT 20
    ),
    kw AS (
      SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank_cd(tsv, q) DESC) AS r
      FROM "KnowledgeChunk", CAST(replace(plainto_tsquery('english', ${query})::text, '&', '|') AS tsquery) q
      WHERE ${useKw} AND tsv @@ q AND (${topic}::text IS NULL OR topic = ${topic})
      ORDER BY ts_rank_cd(tsv, q) DESC
      LIMIT 20
    )
    SELECT c.id, c.topic, c.content, d.title AS "docTitle",
           (COALESCE(1.0/(60+sem.r),0) + COALESCE(1.0/(60+kw.r),0))::float8 AS score
    FROM "KnowledgeChunk" c
    JOIN "KnowledgeDoc" d ON d.id = c."docId"
    LEFT JOIN sem ON sem.id = c.id
    LEFT JOIN kw  ON kw.id  = c.id
    WHERE sem.id IS NOT NULL OR kw.id IS NOT NULL
    ORDER BY score DESC
    LIMIT ${k}`;
}