import express from 'express';
import { ensureAuthenticated } from '../middlewares/authMiddleware.js';
import { getUserHistory, getTopSearches } from '../controllers/historyController.js';
import paginationMiddleware from '../middlewares/paginationMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

// GET /api/history -> user's history (paginated)
router.get('/history', 
  ensureAuthenticated, 
  paginationMiddleware,
  asyncHandler(getUserHistory)
);

// GET /api/top-searches -> global top searches (cached)
router.get('/top-searches', 
  ensureAuthenticated, 
  asyncHandler(getTopSearches));

export default router;
