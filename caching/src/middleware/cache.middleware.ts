import { Request, Response, NextFunction } from 'express';
import redis from '../lib/redis';

interface CacheOptions {
  ttl?: number; // Time to live in seconds
  keyPrefix?: string; // Prefix for cache keys
}

export function cacheMiddleware(options: CacheOptions = {}) {
  const { ttl = 300, keyPrefix = 'api' } = options;

  return async (req: Request, res: Response, next: NextFunction) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Build the cache key from the URL and query parameters
    const cacheKey = `${keyPrefix}:${req.originalUrl}`;

    try {
      // Check cache
      const cached = await redis.get(cacheKey);

      if (cached) {
        console.log(`Cache HIT: ${cacheKey}`);
        const parsed = JSON.parse(cached);
        return res.json(parsed);
      }

      console.log(`Cache MISS: ${cacheKey}`);

      // Override res.json to intercept the response and cache it
      const originalJson = res.json.bind(res);
      res.json = ((body: any) => {
        // Only cache successful responses
        if (res.statusCode >= 200 && res.statusCode < 300) {
          redis.setex(cacheKey, ttl, JSON.stringify(body)).catch((err) => {
            console.error('Failed to cache response:', err.message);
          });
        }
        return originalJson(body);
      }) as any;

      next();
    } catch (error) {
      // If Redis fails, just proceed without caching
      console.error('Cache middleware error:', error);
      next();
    }
  };
}
