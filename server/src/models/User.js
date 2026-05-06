const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'provider', 'admin'],
      default: 'user',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    healthProfile: {
      dateOfBirth: Date,
      gender: { type: String, enum: ['male', 'female', 'other'] },
      height: {
        value: Number,
        unit: { type: String, enum: ['cm', 'ft'], default: 'cm' },
      },
      weight: {
        value: Number,
        unit: { type: String, enum: ['kg', 'lbs'], default: 'kg' },
      },
      fitnessGoal: {
        type: String,
        enum: ['weight_loss', 'muscle_gain', 'general_fitness', 'flexibility', 'endurance'],
        default: 'general_fitness',
      },
      dietaryGoal: {
        type: String,
        enum: ['weight_loss', 'muscle_building', 'diabetic_friendly', 'heart_healthy', 'vegetarian', 'no_preference'],
        default: 'no_preference',
      },
    },
        healthStats: {
      steps: { type: Number, default: 0 },
      calories: { type: Number, default: 0 },
      water: { type: Number, default: 0 },
      mood: { type: String, default: null },
      streak: { type: Number, default: 0 },
    },
    lastLogin: Date,
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;