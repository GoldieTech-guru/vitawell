const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    activityType: {
      type: String,
      enum: [
        'walking', 'running', 'cycling', 'swimming',
        'yoga', 'gym_workout', 'dancing', 'football',
        'basketball', 'other',
      ],
      required: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 1,
      max: 480,
    },
    intensity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true,
    },
    caloriesBurned: {
      type: Number,
      required: true,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
activityLogSchema.index({ userId: 1, createdAt: -1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

module.exports = ActivityLog;