import Redis from "ioredis";

export const redis =
  globalThis.redis || new Redis(process.env.REDIS_URL || "redis://localhost:6379", { maxRetriesPerRequest: 2 });

if (process.env.NODE_ENV !== "production") globalThis.redis = redis;

// Fixed window limit per user, protects the Gemini quota
export async function rateLimit(name, userId, limit = 10, windowSec = 3600) {
  const key = `rl:${name}:${userId}`;
  const [[, count]] = await redis.multi().incr(key).expire(key, windowSec, "NX").exec();
  if (count > limit) throw new Error("Too many requests. Please try again later.");
}