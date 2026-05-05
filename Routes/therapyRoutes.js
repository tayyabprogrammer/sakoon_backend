import express from "express";
import { startSession, sendMessage, closeSession, getHistory, getSessionById } from "../controllers/therapyController.js";
import { isAuthenticated } from "../middleware/isAuthenticated.js";

const router = express.Router();

router.post("/start",       isAuthenticated, startSession);
router.post("/message",     isAuthenticated, sendMessage);
router.post("/close",       isAuthenticated, closeSession);
router.get("/history",      isAuthenticated, getHistory);
router.get("/history/:id",  isAuthenticated, getSessionById);

export default router;