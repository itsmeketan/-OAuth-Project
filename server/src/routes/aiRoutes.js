import express from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import { getSuggestions, getRecommendations, generateTags, getInsights } from '../controllers/aiController.js';
import { ensureAuthenticated } from '../middlewares/authMiddleware.js';
import isAdmin from '../middlewares/isAdmin.js';

const router = express.Router();

// Public suggestions (can be rate-limited)
router.get('/suggestions', asyncHandler(getSuggestions));

// User-specific recommendations
router.get('/recommendations', ensureAuthenticated, asyncHandler(getRecommendations));

// Image tagging (POST)
router.post('/generate-tags', ensureAuthenticated, asyncHandler(generateTags));

// Admin insights (protected)
router.get('/admin/insights', ensureAuthenticated, isAdmin, asyncHandler(getInsights));

export default router;