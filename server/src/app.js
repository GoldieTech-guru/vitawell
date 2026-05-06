require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

// Import routes - ONLY THE ONES WE'VE CREATED
const authRoutes = require('./routes/authRoutes');
const healthRoutes = require('./routes/healthRoutes');
const fitnessRoutes = require('./routes/fitnessRoutes');
const nutritionRoutes = require('./routes/nutritionRoutes');
const wellnessRoutes = require('./routes/wellnessRoutes');
const telehealthRoutes = require('./routes/telehealthRoutes');
const healthTopicsRoutes = require('./routes/healthTopicsRoutes');
const symptomRoutes = require('./routes/symptomRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const emergencyRoutes = require('./routes/emergencyRoutes');

const app = express();

// ---------- DATABASE CONNECTION ----------
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully!');
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
  });

// ---------- MIDDLEWARE ----------
app.use(helmet());
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
app.use(compression());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/api/health-topics', healthTopicsRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/emergency', emergencyRoutes);

// ---------- ROUTES ----------

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to VitaWell API! 🚀',
    version: '1.0.0',
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'VitaWell API is running! 🚀',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Auth routes
app.use('/api/auth', authRoutes);

// Health stats routes
app.use('/api/health-stats', healthRoutes);

// Fitness routes
app.use('/api/fitness', fitnessRoutes);

app.use('/api/nutrition', nutritionRoutes);

app.use('/api/wellness', wellnessRoutes);

app.use('/api/telehealth', telehealthRoutes);

// ---------- ERROR HANDLING ----------
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ---------- START SERVER ----------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});