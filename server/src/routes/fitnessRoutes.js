const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

// @desc    Log a new activity
// @route   POST /api/fitness/activities
router.post('/activities', protect, async (req, res) => {
  try {
    const { activityType, durationMinutes, intensity, notes } = req.body;

    // Calculate estimated calories burned
    const metValues = {
      walking: { low: 2.5, medium: 3.5, high: 4.5 },
      running: { low: 6.0, medium: 8.0, high: 12.0 },
      cycling: { low: 4.0, medium: 6.8, high: 10.0 },
      swimming: { low: 5.0, medium: 7.0, high: 10.0 },
      yoga: { low: 2.5, medium: 3.5, high: 4.5 },
      gym_workout: { low: 3.5, medium: 5.0, high: 7.0 },
      dancing: { low: 3.0, medium: 5.5, high: 7.0 },
      football: { low: 5.0, medium: 7.0, high: 10.0 },
      basketball: { low: 4.5, medium: 6.5, high: 8.5 },
      other: { low: 3.0, medium: 5.0, high: 7.0 },
    };

    const met = metValues[activityType]?.[intensity] || 5.0;
    const caloriesBurned = Math.round((met * 70 * durationMinutes) / 60);

    const activity = await ActivityLog.create({
      userId: req.userId,
      activityType,
      durationMinutes: Number(durationMinutes),
      intensity,
      caloriesBurned,
      notes: notes || '',
    });

    // Also update dashboard steps if walking/running
    if (activityType === 'walking' || activityType === 'running') {
      const estimatedSteps = activityType === 'running' 
        ? durationMinutes * 150 
        : durationMinutes * 100;
      
      const user = await User.findById(req.userId);
      if (user?.healthStats) {
        user.healthStats.steps = (user.healthStats.steps || 0) + estimatedSteps;
        user.healthStats.calories = (user.healthStats.calories || 0) + caloriesBurned;
        await user.save();
      }
    }

    res.status(201).json({
      success: true,
      message: 'Activity logged!',
      data: activity,
    });
  } catch (error) {
    console.error('Activity error:', error);
    res.status(500).json({ success: false, message: 'Failed to log activity' });
  }
});

// @desc    Get user activities
// @route   GET /api/fitness/activities
router.get('/activities', protect, async (req, res) => {
  try {
    const { limit = 20, page = 1 } = req.query;

    const activities = await ActivityLog.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await ActivityLog.countDocuments({ userId: req.userId });

    res.status(200).json({
      success: true,
      data: activities,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch activities' });
  }
});

// @desc    Get weekly stats
// @route   GET /api/fitness/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const stats = await ActivityLog.aggregate([
      { 
        $match: { 
          userId: new mongoose.Types.ObjectId(req.userId), 
          createdAt: { $gte: weekAgo } 
        } 
      },
      { 
        $group: {
          _id: null,
          totalWorkouts: { $sum: 1 },
          totalMinutes: { $sum: '$durationMinutes' },
          totalCalories: { $sum: '$caloriesBurned' },
        }
      },
    ]);

    const result = stats[0] || { totalWorkouts: 0, totalMinutes: 0, totalCalories: 0 };

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

// @desc    Update an activity
// @route   PUT /api/fitness/activities/:id
router.put('/activities/:id', protect, async (req, res) => {
  try {
    const activity = await ActivityLog.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    // Check ownership
    if (activity.userId.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { activityType, durationMinutes, intensity, notes } = req.body;

    // Recalculate calories
    const metValues = {
      walking: { low: 2.5, medium: 3.5, high: 4.5 },
      running: { low: 6.0, medium: 8.0, high: 12.0 },
      cycling: { low: 4.0, medium: 6.8, high: 10.0 },
      swimming: { low: 5.0, medium: 7.0, high: 10.0 },
      yoga: { low: 2.5, medium: 3.5, high: 4.5 },
      gym_workout: { low: 3.5, medium: 5.0, high: 7.0 },
      dancing: { low: 3.0, medium: 5.5, high: 7.0 },
      football: { low: 5.0, medium: 7.0, high: 10.0 },
      basketball: { low: 4.5, medium: 6.5, high: 8.5 },
      other: { low: 3.0, medium: 5.0, high: 7.0 },
    };

    const met = metValues[activityType || activity.activityType]?.[intensity || activity.intensity] || 5.0;
    const caloriesBurned = Math.round((met * 70 * (durationMinutes || activity.durationMinutes)) / 60);

    // Update fields
    if (activityType) activity.activityType = activityType;
    if (durationMinutes) activity.durationMinutes = durationMinutes;
    if (intensity) activity.intensity = intensity;
    if (notes !== undefined) activity.notes = notes;
    activity.caloriesBurned = caloriesBurned;

    await activity.save();

    res.status(200).json({
      success: true,
      message: 'Activity updated!',
      data: activity,
    });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ success: false, message: 'Failed to update activity' });
  }
});

// @desc    Delete an activity
// @route   DELETE /api/fitness/activities/:id
router.delete('/activities/:id', protect, async (req, res) => {
  try {
    const activity = await ActivityLog.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    // Check ownership
    if (activity.userId.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await ActivityLog.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Activity deleted!',
    });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete activity' });
  }
});

module.exports = router;