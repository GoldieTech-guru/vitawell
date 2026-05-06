const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// ============================================
// GUIDED MEDITATIONS LIBRARY
// ============================================
const meditations = [
  {
    id: 1,
    title: 'Morning Calm',
    duration: 5,
    category: 'morning',
    description: 'Start your day with clarity and peace',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400',
    steps: '1. Find a comfortable seated position\n2. Close your eyes gently\n3. Take 5 deep breaths\n4. Scan your body from head to toe\n5. Set an intention for the day',
  },
  {
    id: 2,
    title: 'Deep Sleep',
    duration: 10,
    category: 'sleep',
    description: 'Drift into restful sleep with this guided session',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    image: 'https://images.unsplash.com/photo-1511295742362-92c96b1cf484?w=400',
    steps: '1. Lie down in your bed\n2. Relax each muscle group\n3. Breathe deeply (4-7-8 pattern)\n4. Visualize a peaceful scene\n5. Let go of the day\'s thoughts',
  },
  {
    id: 3,
    title: 'Stress Relief',
    duration: 7,
    category: 'stress',
    description: 'Release tension and find inner calm',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    image: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?w=400',
    steps: '1. Sit comfortably\n2. Identify areas of tension\n3. Progressive muscle relaxation\n4. Ocean breath technique\n5. Return to natural breathing',
  },
  {
    id: 4,
    title: 'Focus & Clarity',
    duration: 8,
    category: 'focus',
    description: 'Sharpen your concentration and mental clarity',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    image: 'https://images.unsplash.com/photo-1432821596592-e2c18b78144f?w=400',
    steps: '1. Sit upright at your desk\n2. Focus on a single point\n3. Count breaths (1-10, repeat)\n4. When mind wanders, gently return\n5. Expand awareness gradually',
  },
  {
    id: 5,
    title: 'Gratitude Practice',
    duration: 6,
    category: 'gratitude',
    description: 'Cultivate gratitude and positive emotions',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    image: 'https://images.unsplash.com/photo-1489710437720-ebb67ec84dd2?w=400',
    steps: '1. Sit in a quiet place\n2. Think of 3 things you\'re grateful for\n3. Feel the warmth of gratitude\n4. Extend gratitude to yourself\n5. Carry this feeling forward',
  },
  {
    id: 6,
    title: 'Anxiety Relief',
    duration: 10,
    category: 'anxiety',
    description: 'Calm anxious thoughts and find grounding',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    image: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=400',
    steps: '1. 5-4-3-2-1 grounding technique\n2. Notice 5 things you see\n3. Touch 4 things around you\n4. Hear 3 sounds\n5. Smell 2 scents\n6. Taste 1 thing',
  },
];

// ============================================
// BREATHING EXERCISES
// ============================================
const breathingExercises = [
  {
    id: 1,
    title: 'Box Breathing',
    description: 'Navy SEAL technique for instant calm',
    pattern: { inhale: 4, hold1: 4, exhale: 4, hold2: 4 },
    rounds: 5,
    icon: '⬜',
  },
  {
    id: 2,
    title: '4-7-8 Breathing',
    description: 'Deep relaxation and sleep aid',
    pattern: { inhale: 4, hold1: 7, exhale: 8, hold2: 0 },
    rounds: 4,
    icon: '😴',
  },
  {
    id: 3,
    title: 'Energizing Breath',
    description: 'Boost energy and alertness',
    pattern: { inhale: 2, hold1: 0, exhale: 2, hold2: 0 },
    rounds: 20,
    icon: '⚡',
  },
];

// ============================================
// JOURNAL PROMPTS
// ============================================
const journalPrompts = [
  'What are 3 things you\'re grateful for today?',
  'How are you feeling right now? Describe it fully.',
  'What\'s one thing you accomplished today?',
  'What\'s something that challenged you today?',
  'What would make tomorrow a great day?',
  'Describe a moment of joy you experienced recently.',
  'What\'s a self-care activity you can do today?',
  'Write a letter to your future self.',
  'What boundaries do you need to set?',
  'What\'s something you need to let go of?',
];

// ============================================
// SELF-CARE TIPS
// ============================================
const selfCareTips = [
  { title: 'Digital Detox', description: 'Take a 1-hour break from all screens today', emoji: '📱' },
  { title: 'Hydrate', description: 'Drink a full glass of water right now', emoji: '💧' },
  { title: 'Stretch Break', description: 'Stand up and stretch for 2 minutes', emoji: '🧘' },
  { title: 'Deep Breaths', description: 'Take 10 slow, deep breaths', emoji: '🌬️' },
  { title: 'Nature Walk', description: 'Spend 15 minutes outside in nature', emoji: '🌿' },
  { title: 'Gratitude List', description: 'Write down 5 things you appreciate', emoji: '🙏' },
  { title: 'Music Therapy', description: 'Listen to your favorite song mindfully', emoji: '🎵' },
  { title: 'Connect', description: 'Call or text someone you care about', emoji: '💝' },
];

// ============================================
// ROUTES
// ============================================

// Get all meditations
router.get('/meditations', protect, async (req, res) => {
  res.json({ success: true, data: meditations });
});

// Get breathing exercises
router.get('/breathing', protect, async (req, res) => {
  res.json({ success: true, data: breathingExercises });
});

// Get journal prompts
router.get('/prompts', protect, async (req, res) => {
  const random = journalPrompts[Math.floor(Math.random() * journalPrompts.length)];
  res.json({ success: true, data: { prompts: journalPrompts, daily: random } });
});

// Get self-care tips
router.get('/tips', protect, async (req, res) => {
  const shuffled = [...selfCareTips].sort(() => 0.5 - Math.random());
  res.json({ success: true, data: shuffled.slice(0, 4) });
});

// Save journal entry
router.post('/journal', protect, async (req, res) => {
  try {
    const { content, mood } = req.body;
    const user = await User.findById(req.userId);
    
    if (!user.healthStats) user.healthStats = {};
    if (!user.healthStats.journalEntries) user.healthStats.journalEntries = [];
    
    user.healthStats.journalEntries.push({
      content,
      mood: mood || null,
      createdAt: new Date(),
    });
    
    await user.save();
    
    res.status(201).json({
      success: true,
      message: 'Journal entry saved! 📝',
      data: user.healthStats.journalEntries[user.healthStats.journalEntries.length - 1],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save journal' });
  }
});

// Get journal entries
router.get('/journal', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const entries = (user.healthStats?.journalEntries || []).reverse().slice(0, 20);
    res.json({ success: true, data: entries });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch journal' });
  }
});

// Save meditation session
router.post('/meditate', protect, async (req, res) => {
  try {
    const { meditationId, duration, completed } = req.body;
    const user = await User.findById(req.userId);
    
    if (!user.healthStats) user.healthStats = {};
    if (!user.healthStats.meditationSessions) user.healthStats.meditationSessions = [];
    if (!user.healthStats.meditationMinutes) user.healthStats.meditationMinutes = 0;
    
    user.healthStats.meditationSessions.push({
      meditationId,
      duration,
      completed,
      createdAt: new Date(),
    });
    user.healthStats.meditationMinutes += (completed ? duration : 0);
    
    await user.save();
    
    res.json({
      success: true,
      message: completed ? 'Meditation complete! 🧘' : 'Session logged',
      totalMinutes: user.healthStats.meditationMinutes,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save session' });
  }
});

// Get wellness stats
router.get('/stats', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json({
      success: true,
      data: {
        meditationMinutes: user.healthStats?.meditationMinutes || 0,
        totalSessions: (user.healthStats?.meditationSessions || []).length,
        journalEntries: (user.healthStats?.journalEntries || []).length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

module.exports = router;