import express from 'express';
import { saveSession, getSessions } from '../controllers/SelfCareControllers.js';
import { isAuthenticated } from '../middleware/isAuthenticated.js';

const router = express.Router();

router.post('/save', isAuthenticated, saveSession);
router.get('/sessions', isAuthenticated, getSessions);

export default router;