import express from 'express';
import { saveMood, getMoods, getTodayMood, getWeeklyStats, getMonthlyMoods, getMoodStats } from '../controllers/moodController.js';
import { isAuthenticated } from '../middleware/isAuthenticated.js';

const router = express.Router();

router.post('/save', isAuthenticated, saveMood);
router.get('/get', isAuthenticated, getMoods);
router.get('/today', isAuthenticated, getTodayMood);
router.get('/weekly', isAuthenticated, getWeeklyStats);
router.get('/monthly', isAuthenticated, getMonthlyMoods);
router.get('/stats', isAuthenticated, getMoodStats);

export default router;