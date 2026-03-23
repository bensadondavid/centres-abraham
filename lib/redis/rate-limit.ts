import { Redis } from "@upstash/redis"

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

type RateLimitResult = {
  success: boolean
  remaining: number
  reset: number
}

export async function rateLimitByIp(
  ip: string,
  limit = 5,
  windowSeconds = 600
): Promise<RateLimitResult> {
  const key = `rate_limit:contact:${ip}`
  const now = Date.now()

  const current = await redis.incr(key)

  if (current === 1) {
    await redis.expire(key, windowSeconds)
  }

  const ttl = await redis.ttl(key)

  return {
    success: current <= limit,
    remaining: Math.max(0, limit - current),
    reset: now + Math.max(ttl, 0) * 1000,
  }
}