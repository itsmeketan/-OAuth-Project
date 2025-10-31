import express from 'express';
import { searchImages } from '../controllers/searchController.js';
import { ensureAuthenticated } from '../middlewares/authMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

// POST /api/search -> body: { term }
router.post('/', ensureAuthenticated, asyncHandler(searchImages));

export default router;
