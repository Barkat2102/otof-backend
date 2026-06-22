import Redis from 'ioredis'
import logger from '../utils/logger'

let redisClient: Redis | null = null

export const getRedis = (): Redis | null => {
  if (redisClient) return redisClient

  try {
    const redisUrl  = process.env.REDIS_URL  || ''
    const redisHost = process.env.REDIS_HOST || ''

    // Detect if full URL is provided (Upstash / cloud Redis)
    const isUrl = redisUrl.startsWith('redis') || redisHost.startsWith('redis')
    const connectionUrl = isUrl ? (redisUrl || redisHost) : null

    if (connectionUrl) {
      // URL-based connection — Upstash, Redis Cloud, etc.
      redisClient = new Redis(connectionUrl, {
        tls:                {},   // Upstash requires TLS
        retryStrategy:      (times) => Math.min(times * 500, 5000),
        lazyConnect:        true,
        enableOfflineQueue: false,
        maxRetriesPerRequest: 3,
      })
    } else {
      // Local Redis — host/port/password
      redisClient = new Redis({
        host:               process.env.REDIS_HOST     || 'localhost',
        port:               parseInt(process.env.REDIS_PORT || '6379'),
        password:           process.env.REDIS_PASSWORD || undefined,
        retryStrategy:      (times) => Math.min(times * 500, 5000),
        lazyConnect:        true,
        enableOfflineQueue: false,
        maxRetriesPerRequest: 3,
      })
    }

    redisClient.on('connect', () => logger.info('Redis connected'))
    redisClient.on('error',   (err) => logger.warn(`Redis error: ${err.message}`))
    redisClient.on('close',   () => logger.warn('Redis connection closed'))

  } catch {
    logger.warn('Redis init failed — caching disabled')
    return null
  }

  return redisClient
}

export const cacheGet = async (key: string): Promise<string | null> => {
  try { return await getRedis()?.get(key) ?? null } catch { return null }
}

export const cacheSet = async (key: string, value: string, ttlSeconds = 3600): Promise<void> => {
  try { await getRedis()?.set(key, value, 'EX', ttlSeconds) } catch {}
}

export const cacheDel = async (key: string): Promise<void> => {
  try { await getRedis()?.del(key) } catch {}
}
