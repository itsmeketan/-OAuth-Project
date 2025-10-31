import axios from 'axios';
import Search from '../models/Search.js';
import { cacheWrapper } from '../config/redis.js';
import logger from '../utils/logger.js';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;

// Helper: call OpenAI for completions (simple prompt)
async function openaiSuggest(prompt, maxTokens = 64) {
  if (!OPENAI_API_KEY) throw new Error('OpenAI key not configured');
  const url = 'https://api.openai.com/v1/chat/completions';
  const resp = await axios.post(
    url,
    {
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'system', content: 'You are a helpful search suggestion assistant.' }, { role: 'user', content: prompt }],
      max_tokens: maxTokens,
      temperature: 0.7
    },
    { headers: { Authorization: `Bearer ${OPENAI_API_KEY}` } }
  );
  const text = resp.data?.choices?.[0]?.message?.content || '';
  return text;
}

// Fallback suggestion generation using DB terms
async function dbSuggest(term, limit = 8) {
  // Find distinct terms starting with the query, plus most common related
  const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

  // Top matching terms
  const agg = await Search.aggregate([
    { $match: { term: { $regex: regex } } },
    { $group: { _id: '$term', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: limit },
    { $project: { _id: 0, term: '$_id', count: 1 } }
  ]);

  return agg.map((a) => a.term);
}

export async function getSuggestions(req, res) {
  try {
    const q = String(req.query.query || '').trim();
    if (!q) return res.json({ suggestions: [] });

    const cacheKey = `suggestions:${q.toLowerCase()}`;

    const fetchFn = async () => {
      // Prefer OpenAI if configured
      try {
        if (OPENAI_API_KEY) {
          const prompt = `Provide a JSON array of 6 concise search query suggestions related to: "${q}". Return only the JSON array.`;
          const raw = await openaiSuggest(prompt, 80);
          // Try to parse JSON out of the response
          const jsonStart = raw.indexOf('[');
          const jsonEnd = raw.lastIndexOf(']') + 1;
          let parsed = null;
          if (jsonStart !== -1 && jsonEnd !== -1) {
            const substr = raw.substring(jsonStart, jsonEnd);
            parsed = JSON.parse(substr);
          }
          if (Array.isArray(parsed) && parsed.length) return parsed;
        }
      } catch (err) {
        logger.error('OpenAI suggestions error', { error: err.message });
      }

      // fallback to DB-based suggestions
      const dbres = await dbSuggest(q, 8);
      return dbres;
    };

    const suggestions = await cacheWrapper(cacheKey, 300, fetchFn); // 5 minutes
    return res.json({ suggestions });
  } catch (err) {
    logger.error('getSuggestions error', { error: err.message });
    return res.status(500).json({ suggestions: [], error: err.message });
  }
}

export async function getRecommendations(req, res) {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const userId = req.user._id.toString();
    const cacheKey = `recommendations:${userId}`;

    const fetchFn = async () => {
      // Aggregate user's top terms
      const agg = await Search.aggregate([
        { $match: { userId: req.user._id } },
        { $group: { _id: '$term', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, term: '$_id', count: 1 } }
      ]);

      const topTerms = agg.map((a) => a.term);

      // For each top term, find other common pairings
      const relatedAgg = await Search.aggregate([
        { $match: { term: { $in: topTerms } } },
        { $group: { _id: '$term', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 20 },
        { $project: { _id: 0, term: '$_id', count: 1 } }
      ]);

      const related = relatedAgg.map((r) => r.term).filter((t) => !topTerms.includes(t));

      // If OpenAI available, expand recommendations
      if (OPENAI_API_KEY) {
        try {
          const prompt = `Given these user top search terms: ${JSON.stringify(topTerms)}. Suggest 10 related search terms or topics the user might like, as a JSON array.`;
          const raw = await openaiSuggest(prompt, 120);
          const jsonStart = raw.indexOf('[');
          const jsonEnd = raw.lastIndexOf(']') + 1;
          if (jsonStart !== -1 && jsonEnd !== -1) {
            const substr = raw.substring(jsonStart, jsonEnd);
            const parsed = JSON.parse(substr);
            if (Array.isArray(parsed) && parsed.length) {
              return { topTerms, recommendations: parsed.slice(0, 12) };
            }
          }
        } catch (err) {
          logger.error('OpenAI recommendations error', { error: err.message });
        }
      }

      // Fallback: return combined list
      const combined = Array.from(new Set([...topTerms, ...related])).slice(0, 12);
      return { topTerms, recommendations: combined };
    };

    const payload = await cacheWrapper(cacheKey, 600, fetchFn); // 10 minutes
    return res.json(payload);
  } catch (err) {
    logger.error('getRecommendations error', { error: err.message });
    return res.status(500).json({ message: 'Failed to compute recommendations', error: err.message });
  }
}

export async function generateTags(req, res) {
  try {
    const { imageUrl } = req.body || {};
    if (!imageUrl) return res.status(400).json({ tags: [] });

    // Prefer HuggingFace/other vision API if configured
    if (HUGGINGFACE_API_KEY) {
      try {
        const resp = await axios.post(
          'https://api-inference.huggingface.co/models/google/vit-base-patch16-224',
          { inputs: imageUrl },
          { headers: { Authorization: `Bearer ${HUGGINGFACE_API_KEY}` } }
        );
        // Model responses vary; try to extract labels
        const labels = resp.data?.[0]?.labels || resp.data?.labels || [];
        return res.json({ tags: labels });
      } catch (err) {
        logger.error('HuggingFace image tag error', { error: err.message });
      }
    }

    // Fallback: simple tags from URL filename
    const parts = imageUrl.split('/').pop().split(/[\W_]+/).filter(Boolean).slice(0, 6);
    return res.json({ tags: parts });
  } catch (err) {
    logger.error('generateTags error', { error: err.message });
    return res.status(500).json({ tags: [], error: err.message });
  }
}

export async function getInsights(req, res) {
  try {
    // Admin only should call this; check middleware in routes
    // Gather recent top searches and a sample of searches
    const top = await Search.aggregate([
      { $group: { _id: '$term', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
      { $project: { _id: 0, term: '$_id', count: 1 } }
    ]);

    const sample = await Search.find().sort({ timestamp: -1 }).limit(200).select('term -_id').lean();
    const sampleTerms = sample.map((s) => s.term).slice(0, 200);

    // If OpenAI available, ask for a short summary of trends
    let summary = '';
    if (OPENAI_API_KEY) {
      try {
        const prompt = `Summarize the main search trends and intents from these search terms (sample): ${JSON.stringify(sampleTerms)}. Provide a short bullet list (max 6 items).`;
        const raw = await openaiSuggest(prompt, 180);
        summary = raw;
      } catch (err) {
        logger.error('OpenAI insights error', { error: err.message });
      }
    }

    return res.json({ top, summary });
  } catch (err) {
    logger.error('getInsights error', { error: err.message });
    return res.status(500).json({ message: 'Failed to compute insights', error: err.message });
  }
}

export default {
  getSuggestions,
  getRecommendations,
  generateTags,
  getInsights
};