import { SelfCare } from '../models/SelfCareModel.js';

// Session save karo
export const saveSession = async (req, res) => {
  try {
    const userId = req.id;
    const { type, durationMinutes } = req.body;

    if (!type || !durationMinutes) {
      return res.status(400).json({
        success: false,
        message: "Type and duration required"
      });
    }

    const session = await SelfCare.create({ userId, type, durationMinutes });

    return res.status(201).json({
      success: true,
      message: `${type} session saved!`,
      session
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Last 7 days sessions fetch karo
export const getSessions = async (req, res) => {
  try {
    const userId = req.id;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const sessions = await SelfCare.find({
      userId,
      createdAt: { $gte: sevenDaysAgo }
    }).sort({ createdAt: -1 });

    // Stats calculate karo
    const breathingSessions = sessions.filter(s => s.type === 'breathing');
    const meditationSessions = sessions.filter(s => s.type === 'meditation');

    const totalBreathingMins = breathingSessions.reduce((a, b) => a + b.durationMinutes, 0);
    const totalMeditationMins = meditationSessions.reduce((a, b) => a + b.durationMinutes, 0);

    return res.status(200).json({
      success: true,
      sessions,
      stats: {
        totalSessions: sessions.length,
        breathingSessions: breathingSessions.length,
        meditationSessions: meditationSessions.length,
        totalBreathingMins,
        totalMeditationMins
      }
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};