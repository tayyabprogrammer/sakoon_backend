import mongoose from 'mongoose';

const moodSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mood: {
    type: String,
    required: true
  },
  emoji: {
    type: String
  },
  note: {
    type: String,
    default: ""
  }
}, { timestamps: true });

export const Mood = mongoose.model('Mood', moodSchema);