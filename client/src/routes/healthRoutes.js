const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// @desc    Get dashboard stats
// @route   GET /api/health/dashboard
router.get('/dashboard', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // For now, return default stats (we'll add real tracking later)
    res.status(200).json({
      success: true,
      data: {
        steps: user.healthStats?.steps || 0,
        stepsTarget: 10000,
        calories: user.healthStats?.calories || 0,
        caloriesTarget: 2000,
        water: user.healthStats?.water || 0,
        waterTarget: 8,
        mood: user.healthStats?.mood || null,
        streak: user.healthStats?.streak || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard data' });
  }
});

// @desc    Update steps
// @route   POST /api/health/steps
router.post('/steps', protect, async (req, res) => {
  try {
    const { steps } = req.body;
    const user = await User.findById(req.userId);
    
    if (!user.healthStats) user.healthStats = {};
    user.healthStats.steps = (user.healthStats.steps || 0) + Number(steps);
    await user.save();

    res.status(200).json({
      success: true,
      data: { steps: user.healthStats.steps },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update steps' });
  }
});

// @desc    Update water
// @route   POST /api/health/water
router.post('/water', protect, async (req, res) => {
  try {
    const { glasses } = req.body;
    const user = await User.findById(req.userId);
    
    if (!user.healthStats) user.healthStats = {};
    user.healthStats.water = (user.healthStats.water || 0) + Number(glasses);
    await user.save();

    res.status(200).json({
      success: true,
      data: { water: user.healthStats.water },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update water' });
  }
});

// @desc    Update mood
// @route   POST /api/health/mood
router.post('/mood', protect, async (req, res) => {
  try {
    const { mood } = req.body;
    const user = await User.findById(req.userId);
    
    if (!user.healthStats) user.healthStats = {};
    user.healthStats.mood = mood;
    await user.save();

    res.status(200).json({
      success: true,
      data: { mood: user.healthStats.mood },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update mood' });
  }
});

module.exports = router;