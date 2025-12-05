/**
 * Cache Utility
 * Singleton cache instance using node-cache with configurable TTL for CATI and CAPI GET APIs
 */

import NodeCache from 'node-cache';
import { logger } from './logger';
import { cacheConfig } from '@/config/environment';

/**
 * Cache configuration
 * TTL: From environment variable (default: 15 minutes / 900 seconds)
 */
const CACHE_TTL = cacheConfig.ttlSeconds;
const CACHE_CHECK_PERIOD = 60; // Check for expired keys every 60 seconds

/**
 * Singleton cache instance
 */
class CacheService {
  private cache: NodeCache;
  private static instance: CacheService;

  private constructor() {
    this.cache = new NodeCache({
      stdTTL: CACHE_TTL,
      checkperiod: CACHE_CHECK_PERIOD,
      useClones: false, // Better performance, but be careful with object mutations
      deleteOnExpire: true,
      enableLegacyCallbacks: false
    });

    // Event listeners for monitoring
    this.cache.on('set', (key, value) => {
      logger.debug('Cache set', { key, ttl: CACHE_TTL });
    });

    this.cache.on('del', (key, value) => {
      logger.debug('Cache deleted', { key });
    });

    this.cache.on('expired', (key, value) => {
      logger.debug('Cache expired', { key });
    });

    logger.info('Cache service initialized', { ttl: CACHE_TTL, checkPeriod: CACHE_CHECK_PERIOD });
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }

  /**
   * Get value from cache
   */
  public get<T>(key: string): T | undefined {
    try {
      const value = this.cache.get<T>(key);
      if (value !== undefined) {
        logger.debug('Cache hit', { key });
      } else {
        logger.debug('Cache miss', { key });
      }
      return value;
    } catch (error) {
      logger.error('Cache get error', { key, error });
      return undefined;
    }
  }

  /**
   * Set value in cache
   */
  public set<T>(key: string, value: T, ttl?: number): boolean {
    try {
      const success = this.cache.set(key, value, ttl || CACHE_TTL);
      if (success) {
        logger.debug('Cache set successful', { key, ttl: ttl || CACHE_TTL });
      }
      return success;
    } catch (error) {
      logger.error('Cache set error', { key, error });
      return false;
    }
  }

  /**
   * Delete value from cache
   */
  public del(key: string): number {
    try {
      const deleted = this.cache.del(key);
      logger.debug('Cache delete', { key, deleted });
      return deleted;
    } catch (error) {
      logger.error('Cache delete error', { key, error });
      return 0;
    }
  }

  /**
   * Delete multiple keys
   */
  public delMultiple(keys: string[]): number {
    try {
      const deleted = this.cache.del(keys);
      logger.debug('Cache delete multiple', { keys, deleted });
      return deleted;
    } catch (error) {
      logger.error('Cache delete multiple error', { keys, error });
      return 0;
    }
  }

  /**
   * Clear all cache
   */
  public flush(): void {
    try {
      this.cache.flushAll();
      logger.info('Cache flushed');
    } catch (error) {
      logger.error('Cache flush error', { error });
    }
  }

  /**
   * Get cache statistics
   */
  public getStats(): NodeCache.Stats {
    return this.cache.getStats();
  }

  /**
   * Generate cache key from request
   */
  public generateKey(prefix: string, path: string, query: Record<string, any> = {}): string {
    // Sort query params for consistent keys
    const sortedQuery = Object.keys(query)
      .sort()
      .reduce((acc, key) => {
        if (query[key] !== undefined && query[key] !== null && query[key] !== '') {
          acc[key] = query[key];
        }
        return acc;
      }, {} as Record<string, any>);

    // Create hash from query params
    const queryString = JSON.stringify(sortedQuery);
    const queryHash = Buffer.from(queryString).toString('base64').replace(/[^a-zA-Z0-9]/g, '');

    return `${prefix}:${path}:${queryHash}`;
  }

  /**
   * Check if key exists
   */
  public has(key: string): boolean {
    return this.cache.has(key);
  }

  /**
   * Get TTL for a key
   */
  public getTtl(key: string): number | undefined {
    return this.cache.getTtl(key);
  }
}

// Export singleton instance
export const cacheService = CacheService.getInstance();

// Export for direct access if needed
export default cacheService;

