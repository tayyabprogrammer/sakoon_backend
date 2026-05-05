import express from 'express';
import { getYoutubeAnalysis } from '../controllers/SocialMediaController.js';
import {isAuthenticated} from '../middleware/isAuthenticated.js';

const router = express.Router();

router.get('/youtube-analysis', isAuthenticated, getYoutubeAnalysis);

export default router;