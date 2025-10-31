import Redis from 'ioredis';
import logger from '../utils/logger.js';

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  }
};

export const redisClient = new Redis(redisConfig);

redisClient.on('error', (err) => {
  logger.error('Redis Client Error', { error: err.message });
});

redisClient.on('connect', () => {
  logger.info('Redis Client Connected');
});

// Cache wrapper function
export const cacheWrapper = async (key, ttl, fetchFn) => {
  try {
    // Try to get cached data
    const cached = await redisClient.get(key);
    if (cached) {
      return JSON.parse(cached);
    }

    // If no cache, fetch data
    const data = await fetchFn();
    
    // Store in cache
    await redisClient.setex(key, ttl, JSON.stringify(data));
    
    return data;
  } catch (error) {
    logger.error('Cache Error', { error: error.message, key });
    // Return data from original function if cache fails
    return fetchFn();
  }
};

// Clear cache by pattern
export const clearCacheByPattern = async (pattern) => {
  const stream = redisClient.scanStream({
    match: pattern,
    count: 100
  });

  return new Promise((resolve, reject) => {
    const keys = [];
    stream.on('data', (resultKeys) => {
      keys.push(...resultKeys);
    });

    stream.on('end', async () => {
      if (keys.length) {
        await redisClient.del(...keys);
      }
      resolve();
    });

    stream.on('error', reject);
  });
};

export default redisClient;