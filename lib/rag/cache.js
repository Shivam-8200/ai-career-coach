import { createHash } from "node:crypto";
import { redis } from "../redis.js";
import { retrieve } from "./retrieve.js";

export async function cachedRetrieve(query, opts = {}) {
  const id = JSON.stringify([query, opts.topic ?? null, opts.k ?? 5]);
  const key = "rag:" + createHash("sha1").update(id).digest("hex");
  const hit = await redis.get(key).catch(() => null);
  if (hit) return JSON.parse(hit);
  const rows = await retrieve(query, opts);
  await redis.set(key, JSON.stringify(rows), "EX", 3600).catch(() => {});
  return rows;
}