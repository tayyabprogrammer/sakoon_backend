import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ["user", "assistant"], required: true },
  content: { type: String, required: true },
  phase: { type: String, default: "intake" },
  detectedMood: { type: String, default: null },
  detectedIntent: { type: String, default: null },
}, { _id: false, timestamps: true });

const therapySessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  fastapiSessionId: { type: String, default: null },
  sessionNumber: { type: Number, default: 1 },
  phase: {
    type: String,
    enum: ["intake", "checkin", "main", "wrapup", "closed"],
    default: "intake",
  },
  status: {
    type: String,
    enum: ["active", "completed"],
    default: "active",
  },
  techniqueUsed: { type: String, default: null },
  summary: { type: String, default: null },
  dominantMood: { type: String, default: null },
  crisisDetected: { type: Boolean, default: false },
  messages: [messageSchema],
}, { timestamps: true });

export const TherapySession = mongoose.model("TherapySession", therapySessionSchema);