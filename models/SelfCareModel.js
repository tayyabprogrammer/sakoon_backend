import mongoose from 'mongoose';

const selfCareSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['breathing', 'meditation'],
    required: true
  },
  durationMinutes: {
    type: Number,
    required: true
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

export const SelfCare = mongoose.model('SelfCare', selfCareSchema);