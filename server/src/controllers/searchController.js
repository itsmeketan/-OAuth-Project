import axios from 'axios';
import Search from '../models/Search.js';

const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY;
const UNSPLASH_BASE = 'https://api.unsplash.com';

export async function searchImages(req, res) {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { term } = req.body;
    if (!term || typeof term !== 'string') return res.status(400).json({ message: 'Missing search term' });

    // Save search
    await Search.create({ userId: req.user._id, term, timestamp: new Date() });

    if (!UNSPLASH_KEY) {
      return res.status(500).json({ message: 'Unsplash key not configured' });
    }

    const url = `${UNSPLASH_BASE}/search/photos`;

    const resp = await axios.get(url, {
      params: { query: term, per_page: 30 },
      headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` }
    });

    const results = (resp.data && resp.data.results) || [];

    const images = results.map((i) => ({
      id: i.id,
      description: i.description || i.alt_description || '',
      small: i.urls && i.urls.small,
      full: i.urls && i.urls.full,
      thumb: i.urls && i.urls.thumb
    }));

    return res.json({ total: results.length, results: images });
  } catch (err) {
    console.error('searchImages error:', err.message || err);
    return res.status(500).json({ message: 'Search failed', error: err.message });
  }
}
