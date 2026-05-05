import { Mood } from '../models/MoodModel.js';

// Mood save karo
export const saveMood = async (req, res) => {
  try {
    const userId = req.id; // authMiddleware se aata hai
    const { mood, emoji, note } = req.body;

    if (!mood) {
      return res.status(400).json({
        success: false,
        message: "Mood is required"
      });
    }

    const newMood = await Mood.create({ userId, mood, emoji, note });

    return res.status(201).json({
      success: true,
      message: "Mood saved successfully",
      mood: newMood
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Last 7 days moods fetch karo
export const getMoods = async (req, res) => {
  try {
    const userId = req.id;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const moods = await Mood.find({
      userId,
      createdAt: { $gte: sevenDaysAgo }
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      moods
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Aaj ka mood fetch karo
export const getTodayMood = async (req, res) => {
  try {
    const userId = req.id;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const mood = await Mood.findOne({
      userId,
      createdAt: { $gte: startOfDay }
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      mood: mood || null
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
// Monthly moods fetch karo
export const getMonthlyMoods = async (req, res) => {
  try {
    const userId = req.id;
    const { month, year } = req.query;

    const startDate = new Date(year || new Date().getFullYear(), month || new Date().getMonth(), 1);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0, 23, 59, 59);

    const moods = await Mood.find({
      userId,
      createdAt: { $gte: startDate, $lte: endDate }
    }).sort({ createdAt: 1 });

    return res.status(200).json({ success: true, moods });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Weekly moods + stats
export const getWeeklyStats = async (req, res) => {
  try {
    const userId = req.id;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const moods = await Mood.find({
      userId,
      createdAt: { $gte: sevenDaysAgo }
    }).sort({ createdAt: 1 });

    // Most frequent mood
    const moodCount = {};
    moods.forEach(m => { moodCount[m.mood] = (moodCount[m.mood] || 0) + 1; });
    const mostFrequent = Object.entries(moodCount).sort((a, b) => b[1] - a[1])[0];

    // Streak calculation
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const day = new Date(today);
      day.setDate(today.getDate() - i);
      const dayStart = new Date(day.setHours(0, 0, 0, 0));
      const dayEnd = new Date(day.setHours(23, 59, 59, 999));
      const found = await Mood.findOne({ userId, createdAt: { $gte: dayStart, $lte: dayEnd } });
      if (found) streak++;
      else break;
    }

    return res.status(200).json({
      success: true,
      moods,
      stats: {
        totalLogs: moods.length,
        mostFrequentMood: mostFrequent ? mostFrequent[0] : null,
        mostFrequentCount: mostFrequent ? mostFrequent[1] : 0,
        streak
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
// Stats - streak + most frequent mood
export const getMoodStats = async (req, res) => {
  try {
    const userId = req.id;

    const allMoods = await Mood.find({ userId }).sort({ createdAt: -1 });

    // Streak calculate karo
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
      const day = new Date(today);
      day.setDate(today.getDate() - i);
      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);

      const found = allMoods.find(m => {
        const d = new Date(m.createdAt);
        return d >= day && d < nextDay;
      });

      if (found) streak++;
      else break;
    }

    // Most frequent mood
    const moodCount = {};
    allMoods.forEach(m => {
      moodCount[m.mood] = (moodCount[m.mood] || 0) + 1;
    });
    const mostFrequent = Object.entries(moodCount).sort((a, b) => b[1] - a[1])[0];

    return res.status(200).json({
      success: true,
      streak,
      mostFrequentMood: mostFrequent ? { mood: mostFrequent[0], count: mostFrequent[1] } : null,
      totalLogs: allMoods.length
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};