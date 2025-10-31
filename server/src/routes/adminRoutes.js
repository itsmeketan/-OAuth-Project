import express from 'express';
import { getOverview, getTopSearches, getRecentActivity } from '../controllers/adminController.js';

const router = express.Router();

router.get('/overview', getOverview);
router.get('/top-searches', getTopSearches);
router.get('/recent-activity', getRecentActivity);

export default router;
