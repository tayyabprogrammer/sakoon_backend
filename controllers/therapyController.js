import { startPythonSession, sendMessageToPython, closePythonSession } from "../services/pythonApi.js";
import { TherapySession } from "../models/TherapySession.js";

// @POST /api/therapy/start
export const startSession = async (req, res) => {

  try {
    const userId = req.id.toString();
    // Count previous sessions for session number
    const count = await TherapySession.countDocuments({ user: req.id });

    // Start session in FastAPI
    const aiData = await startPythonSession(userId);
    const fastapiSessionId = aiData.session_id || `${userId}_${count + 1}`;

    // Save to MongoDB
    const session = await TherapySession.create({
      user: req.id,
      fastapiSessionId,
      sessionNumber: count + 1,
    });

    res.status(201).json({
      success: true,
      sessionId: session._id,           // use this for all future calls
      fastapiSessionId,
      sessionNumber: session.sessionNumber,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/therapy/message
export const sendMessage = async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message?.trim()) {
      return res.status(400).json({ success: false, message: "sessionId and message required" });
    }

    // Find session and verify it belongs to this user
    const session = await TherapySession.findOne({ _id: sessionId, user: req.id });
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });
    if (session.status === "completed") return res.status(400).json({ success: false, message: "Session already closed" });

    // Send to FastAPI
    const aiData = await sendMessageToPython(req.id.toString(), message, session.fastapiSessionId);

    // Save both messages to MongoDB
    session.messages.push({ role: "user", content: message, phase: session.phase, detectedMood: aiData.detected_mood || null, detectedIntent: aiData.detected_intent || null });
    session.messages.push({ role: "assistant", content: aiData.reply, phase: aiData.phase || session.phase });

    // Sync phase and NLP data
    if (aiData.phase) session.phase = aiData.phase;
    if (aiData.detected_mood) session.dominantMood = aiData.detected_mood;
    if (aiData.is_crisis) session.crisisDetected = true;
    if (aiData.session?.main_session?.technique_used) session.techniqueUsed = aiData.session.main_session.technique_used;

    await session.save();

    res.json({
      success: true,
      reply: aiData.reply,
      phase: session.phase,
      isCrisis: aiData.is_crisis || false,
      detectedMood: aiData.detected_mood || null,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/therapy/close
export const closeSession = async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = await TherapySession.findOne({ _id: sessionId, user: req.id });
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });

    if (session.status === "completed" || session.phase === "closed") {
      return res.json({
        success: true,
        summary: session.summary || "Session completed.",
      });
    }

    // Get summary from FastAPI
    let aiData = null;
    try {
      aiData = await closePythonSession(session.fastapiSessionId);
    } catch (error) {
      console.error('Python close session failed:', error.message);
    }

    session.summary = aiData?.summary || "Session completed.";
    session.phase = "closed";
    session.status = "completed";
    await session.save();

    res.json({ success: true, summary: session.summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/therapy/history
export const getHistory = async (req, res) => {
  try {
    const sessions = await TherapySession.find({ user: req.id })
      .sort({ createdAt: -1 })
      .select("-messages"); // list mein messages nahi chahiye, heavy hoti hain

    res.json({ success: true, sessions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/therapy/history/:id
export const getSessionById = async (req, res) => {
  try {
    const session = await TherapySession.findOne({ _id: req.params.id, user: req.id });
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });

    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};