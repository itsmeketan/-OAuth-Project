import User from '../models/User.js';
import Search from '../models/Search.js';

export async function getOverview(req, res) {
  try {
    const totalUsers = await User.countDocuments();
    const totalSearches = await Search.countDocuments();

    return res.json({ totalUsers, totalSearches });
  } catch (err) {
    console.error('getOverview error:', err.message || err);
    return res.status(500).json({ message: 'Failed to fetch overview', error: err.message });
  }
}

export async function getTopSearches(req, res) {
  try {
    const agg = await Search.aggregate([
      { $group: { _id: '$term', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $project: { _id: 0, term: '$_id', count: 1 } }
    ]);

    return res.json({ top: agg });
  } catch (err) {
    console.error('getTopSearches error:', err.message || err);
    return res.status(500).json({ message: 'Failed to fetch top searches', error: err.message });
  }
}

export async function getRecentActivity(req, res) {
  try {
    const agg = await Search.aggregate([
      { $sort: { timestamp: -1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          term: 1,
          timestamp: 1,
          'user._id': 1,
          'user.name': 1,
          'user.email': 1
        }
      }
    ]);

    return res.json({ recent: agg });
  } catch (err) {
    console.error('getRecentActivity error:', err.message || err);
    return res.status(500).json({ message: 'Failed to fetch recent activity', error: err.message });
  }
}
