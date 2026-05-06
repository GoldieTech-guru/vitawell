const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// Check if stats need reset (new day)
const checkAndResetDaily = (user) => {
  const today = new Date().toDateString();
  if (!user.healthStats) user.healthStats = {};
  
  if (user.healthStats.lastResetDate !== today) {
    user.healthStats.steps = 0;
    user.healthStats.calories = 0;
    user.healthStats.water = 0;
    user.healthStats.mood = null;
    user.healthStats.lastResetDate = today;
    if (user.healthStats.streak === undefined) user.healthStats.streak = 0;
  }
};

// @desc    Get dashboard stats
// @route   GET /api/health-stats/dashboard
router.get('/dashboard', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    checkAndResetDaily(user);
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        steps: user.healthStats?.steps || 0,
        stepsTarget: user.healthProfile?.dailyStepsTarget || 10000,
        calories: user.healthStats?.calories || 0,
        caloriesTarget: user.healthProfile?.dailyCalorieTarget || 2000,
        water: user.healthStats?.water || 0,
        waterTarget: user.healthProfile?.dailyWaterTarget || 8,
        mood: user.healthStats?.mood || null,
        moodNote: user.healthStats?.moodNote || '',
        streak: user.healthStats?.streak || 0,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch data' });
  }
});

// @desc    Update steps (set exact value)
// @route   PUT /api/health-stats/steps
router.put('/steps', protect, async (req, res) => {
  try {
    const { steps, action } = req.body; // action: 'add', 'subtract', 'set'
    const user = await User.findById(req.userId);
    if (!user.healthStats) user.healthStats = {};
    
    checkAndResetDaily(user);

    if (action === 'add') {
      user.healthStats.steps = (user.healthStats.steps || 0) + Number(steps);
    } else if (action === 'subtract') {
      user.healthStats.steps = Math.max(0, (user.healthStats.steps || 0) - Number(steps));
    } else {
      user.healthStats.steps = Number(steps);
    }

    await user.save();
    res.status(200).json({ success: true, data: { steps: user.healthStats.steps } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update steps' });
  }
});

// @desc    Update water (set exact value)
// @route   PUT /api/health-stats/water
router.put('/water', protect, async (req, res) => {
  try {
    const { glasses, action } = req.body;
    const user = await User.findById(req.userId);
    if (!user.healthStats) user.healthStats = {};
    
    checkAndResetDaily(user);

    if (action === 'add') {
      user.healthStats.water = (user.healthStats.water || 0) + Number(glasses);
    } else if (action === 'subtract') {
      user.healthStats.water = Math.max(0, (user.healthStats.water || 0) - Number(glasses));
    } else {
      user.healthStats.water = Number(glasses);
    }

    await user.save();
    res.status(200).json({ success: true, data: { water: user.healthStats.water } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update water' });
  }
});

// @desc    Update calories
// @route   PUT /api/health-stats/calories
router.put('/calories', protect, async (req, res) => {
  try {
    const { calories, action } = req.body;
    const user = await User.findById(req.userId);
    if (!user.healthStats) user.healthStats = {};
    
    checkAndResetDaily(user);

    if (action === 'add') {
      user.healthStats.calories = (user.healthStats.calories || 0) + Number(calories);
    } else if (action === 'subtract') {
      user.healthStats.calories = Math.max(0, (user.healthStats.calories || 0) - Number(calories));
    } else {
      user.healthStats.calories = Number(calories);
    }

    await user.save();
    res.status(200).json({ success: true, data: { calories: user.healthStats.calories } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update calories' });
  }
});

// @desc    Update mood (with notes)
// @route   PUT /api/health-stats/mood
router.put('/mood', protect, async (req, res) => {
  try {
    const { mood, note } = req.body;
    const user = await User.findById(req.userId);
    if (!user.healthStats) user.healthStats = {};
    
    checkAndResetDaily(user);
    user.healthStats.mood = mood;
    user.healthStats.moodNote = note || '';
    
    await user.save();
    res.status(200).json({ success: true, data: { mood: user.healthStats.mood, moodNote: user.healthStats.moodNote } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update mood' });
  }
});

module.exports = router;