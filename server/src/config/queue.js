import { Queue, Worker } from 'bullmq';
import logger from '../utils/logger.js';
import redisClient from './redis.js';

// Queue Configuration
const queueConfig = {
  connection: redisClient,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000
    }
  }
};

// Create queues
export const analyticsQueue = new Queue('analytics', queueConfig);
export const cacheQueue = new Queue('cache', queueConfig);

// Analytics queue worker
const analyticsWorker = new Worker('analytics', async (job) => {
  const { type, data } = job.data;
  logger.info('Processing analytics job', { type, jobId: job.id });

  try {
    switch (type) {
      case 'SEARCH_ANALYTICS':
        await processSearchAnalytics(data);
        break;
      case 'USER_ACTIVITY':
        await processUserActivity(data);
        break;
      default:
        throw new Error(`Unknown analytics job type: ${type}`);
    }
  } catch (error) {
    logger.error('Analytics job failed', { 
      error: error.message, 
      jobId: job.id, 
      type 
    });
    throw error; // Retry job
  }
}, queueConfig);

// Cache queue worker
const cacheWorker = new Worker('cache', async (job) => {
  const { type, key, data } = job.data;
  logger.info('Processing cache job', { type, jobId: job.id });

  try {
    switch (type) {
      case 'CACHE_CLEANUP':
        await clearOldCache();
        break;
      case 'CACHE_WARM':
        await warmCache(key, data);
        break;
      default:
        throw new Error(`Unknown cache job type: ${type}`);
    }
  } catch (error) {
    logger.error('Cache job failed', { 
      error: error.message, 
      jobId: job.id, 
      type 
    });
    throw error; // Retry job
  }
}, queueConfig);

// Job processors
async function processSearchAnalytics(data) {
  // Implement search analytics processing
  // e.g., update trending searches, user patterns, etc.
}

async function processUserActivity(data) {
  // Implement user activity processing
  // e.g., update user stats, engagement metrics, etc.
}

async function clearOldCache() {
  // Implement cache cleanup logic
  // e.g., remove expired cache entries
}

async function warmCache(key, data) {
  // Implement cache warming logic
  // e.g., pre-cache popular searches
}

// Handle worker events
[analyticsWorker, cacheWorker].forEach(worker => {
  worker.on('completed', job => {
    logger.info('Job completed', { 
      queue: job.queueName, 
      jobId: job.id 
    });
  });

  worker.on('failed', (job, error) => {
    logger.error('Job failed', { 
      queue: job.queueName, 
      jobId: job.id, 
      error: error.message 
    });
  });
});

export default {
  analyticsQueue,
  cacheQueue
};