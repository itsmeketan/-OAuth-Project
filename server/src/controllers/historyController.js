import Search from '../models/Search.js';
import { cacheWrapper } from '../config/redis.js';
import logger from '../utils/logger.js';

export async function getUserHistory(req, res) {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const userId = req.user._id;
    const { page, limit, skip } = req.pagination;

    // Use $facet for efficient pagination with total count
    const [result] = await Search.aggregate([
      { $match: { userId } },
      { $facet: {
        metadata: [
          { $count: 'total' }
        ],
        data: [
          { $sort: { timestamp: -1 } },
          { $skip: skip },
          { $limit: limit },
          { $project: { term: 1, timestamp: 1, _id: 0 } }
        ]
      }}
    ]);

    const { metadata, data } = result;
    const total = metadata[0]?.total || 0;
    const totalPages = Math.ceil(total / limit);

    return res.json({
      history: data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });
  } catch (err) {
    logger.error('getUserHistory error', { error: err.message });
    return res.status(500).json({ message: 'Failed to fetch history', error: err.message });
  }
}

export async function getTopSearches(req, res) {
  try {
    const { limit = 5 } = req.query;
    const cacheKey = `top-searches:${limit}`;
    
    const fetchTopSearches = async () => {
      const agg = await Search.aggregate([
        { $group: { _id: '$term', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: parseInt(limit) },
        { $project: { term: '$_id', count: 1, _id: 0 } }
      ]);
      return agg;
    };

    // Cache for 5 minutes
    const top = await cacheWrapper(cacheKey, 300, fetchTopSearches);
    return res.json({ top });
  } catch (err) {
    logger.error('getTopSearches error', { error: err.message });
    return res.status(500).json({ message: 'Failed to fetch top searches', error: err.message });
  }
}
