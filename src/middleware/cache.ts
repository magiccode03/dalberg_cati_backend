/**
 * Cache Middleware
 * Middleware for caching GET request responses with configurable TTL
 */

import { Request, Response, NextFunction } from 'express';
import { cacheService } from '@/utils/cache';
import { logger } from '@/utils/logger';
import { cacheConfig } from '@/config/environment';

/**
 * Cache middleware for GET requests
 * Caches responses for configured TTL (default: 15 minutes from environment)
 */
export const cacheMiddleware = (options?: {
  prefix?: string;
  ttl?: number;
  skipCache?: (req: Request) => boolean;
}) => {
  const prefix = options?.prefix || 'api';
  const customTtl = options?.ttl || cacheConfig.ttlSeconds; // Use environment variable as default
  const skipCache = options?.skipCache;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Skip cache if skipCache function returns true
    if (skipCache && skipCache(req)) {
      logger.debug('Cache skipped', { path: req.path, reason: 'skipCache function returned true' });
      return next();
    }

    try {
      const cacheQuery = { ...req.query } as Record<string, any>;
      // const userGroup = req.user?.group;
      const userGroup = (req as any).user?.group;
      if (userGroup !== undefined && userGroup !== null) {
        cacheQuery.group = userGroup;
      }
      const cacheKey = cacheService.generateKey(prefix, req.path, cacheQuery);

      // Check cache
      const cachedResponse = cacheService.get<any>(cacheKey);

      if (cachedResponse !== undefined) {
        logger.info('Cache hit', { 
          path: req.path, 
          key: cacheKey,
          ttl: cacheService.getTtl(cacheKey)
        });

        // Set cache headers
        res.setHeader('X-Cache', 'HIT');
        res.setHeader('X-Cache-Key', cacheKey);
        
        // Return cached response
        res.status(cachedResponse.status || 200).json(cachedResponse);
        return;
      }

      // Cache miss - intercept response
      logger.debug('Cache miss', { path: req.path, key: cacheKey });

      // Store original json method
      const originalJson = res.json.bind(res);

      // Override json method to cache response
      res.json = function (body: any): Response {
        // Only cache successful responses (2xx status codes)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const responseData = {
              ...body,
              status: res.statusCode
            };

            // Store in cache
            const success = cacheService.set(cacheKey, responseData, customTtl);
            
            if (success) {
              logger.info('Response cached', { 
                path: req.path, 
                key: cacheKey,
                statusCode: res.statusCode,
                ttl: customTtl
              });
            }

            // Set cache headers
            res.setHeader('X-Cache', 'MISS');
            res.setHeader('X-Cache-Key', cacheKey);
            res.setHeader('X-Cache-TTL', customTtl.toString());
          } catch (error) {
            logger.error('Error caching response', { path: req.path, key: cacheKey, error });
          }
        } else {
          // Don't cache error responses
          res.setHeader('X-Cache', 'SKIP');
          logger.debug('Cache skipped for error response', { 
            path: req.path, 
            statusCode: res.statusCode 
          });
        }

        // Call original json method
        return originalJson(body);
      };

      next();
    } catch (error) {
      logger.error('Cache middleware error', { path: req.path, error });
      // Continue without caching on error
      next();
    }
  };
};

/**
 * Clear cache for specific path pattern
 */
export const clearCacheByPattern = (pattern: string): number => {
  try {
    const stats = cacheService.getStats();
    // Note: node-cache doesn't support pattern-based deletion directly
    // This would require maintaining a key registry or using a different approach
    logger.warn('Pattern-based cache clearing not directly supported', { pattern });
    return 0;
  } catch (error) {
    logger.error('Error clearing cache by pattern', { pattern, error });
    return 0;
  }
};

/**
 * Clear all cache
 */
export const clearAllCache = (): void => {
  try {
    cacheService.flush();
    logger.info('All cache cleared');
  } catch (error) {
    logger.error('Error clearing all cache', { error });
  }
};

