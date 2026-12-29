import { retrieve } from "@/lib/rag/retrieve";
import { cachedRetrieve } from "@/lib/rag/cache";
import { embedMany } from "@/lib/rag/embed";

export const dynamic = "force-dynamic";
const QUERIES = ["react hooks", "database indexing", "rest api design", "javascript closures"];
let vectors; // embedded once, so the test doesn't use up Gemini quota

export async function GET(req) {
  const key = process.env.LOAD_TEST_KEY;
  if (!key || req.headers.get("x-load-key") !== key) return new Response("Not found", { status: 404 });
  vectors ??= await embedMany(QUERIES, "RETRIEVAL_QUERY");
  const i = Math.floor(Math.random() * QUERIES.length);
  const search = new URL(req.url).searchParams.get("cache") === "1" ? cachedRetrieve : retrieve;
  const rows = await search(QUERIES[i], { k: 5, vector: vectors[i] });
  return Response.json({ count: rows.length });
}