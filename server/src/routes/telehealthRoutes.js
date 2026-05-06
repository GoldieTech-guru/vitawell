const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// ============================================
// DOCTORS / PROVIDERS DATABASE
// ============================================
const providers = [
  {
    id: 1,
    name: 'Dr. Adebayo Okafor',
    specialty: 'General Practitioner',
    image: 'https://www.shutterstock.com/image-photo/portrait-afro-american-male-doctor-260nw-1734034196.jpg',
    rating: 4.8,
    reviews: 124,
    experience: '15 years',
    hospital: 'Lagos University Teaching Hospital',
    fee: 5000,
    availableSlots: ['9:00 AM', '10:00 AM', '2:00 PM', '4:00 PM'],
    bio: 'Experienced general practitioner with expertise in preventive medicine and chronic disease management.',
    languages: ['English', 'Yoruba'],
    education: 'MBBS - University of Lagos, FMCFM',
  },
  {
    id: 2,
    name: 'Dr. Fatima Ibrahim',
    specialty: 'Nutritionist/Dietitian',
    image: 'https://img.freepik.com/photos-premium/portrait-soins-sante-medecin-sourire-stethoscope-radiologie-hopital-bien-etre-medical-manteau-laboratoire-pour-medecin-professionnel-du-nigeria-neurologie-chirurgienne-medecine_590464-316619.jpg?semt=ais_hybrid&w=740&q=80',
    rating: 4.9,
    reviews: 89,
    experience: '10 years',
    hospital: 'National Hospital Abuja',
    fee: 4000,
    availableSlots: ['11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM'],
    bio: 'Registered dietitian specializing in weight management, diabetes care, and Nigerian dietary counseling.',
    languages: ['English', 'Hausa'],
    education: 'BSc Nutrition - ABU Zaria, RDN',
  },
  {
    id: 3,
    name: 'Dr. Chidi Eze',
    specialty: 'Mental Health Therapist',
    image: 'https://media.licdn.com/dms/image/v2/D5603AQGJtrZX0i1ZYA/profile-displayphoto-scale_400_400/B56ZkR8rCiG4Ak-/0/1756942743493?e=2147483647&v=beta&t=cF3vbNzdTZWoKx0y3xQ2wPsDMUa3hsekY_bkhE52dMA',
    rating: 4.7,
    reviews: 156,
    experience: '12 years',
    hospital: 'Federal Neuropsychiatric Hospital Enugu',
    fee: 6000,
    availableSlots: ['10:00 AM', '12:00 PM', '2:00 PM', '6:00 PM'],
    bio: 'Clinical psychologist focused on cognitive behavioral therapy, stress management, and anxiety treatment.',
    languages: ['English', 'Igbo'],
    education: 'PhD Clinical Psychology - UNN, C.Psychol',
  },
  {
    id: 4,
    name: 'Dr. Oluwaseun Adeleke',
    specialty: 'Cardiologist',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRv3_0Ds-Ifpj7cIGeTMiXYAGcCtWabMBLKYA&s=400',
    rating: 4.9,
    reviews: 201,
    experience: '20 years',
    hospital: 'Reddington Hospital Lagos',
    fee: 10000,
    availableSlots: ['8:00 AM', '11:00 AM', '3:00 PM'],
    bio: 'Senior cardiologist specializing in hypertension management, heart disease prevention, and cardiac rehabilitation.',
    languages: ['English', 'Yoruba'],
    education: 'MBBS - UI, FWACP Cardiology',
  },
  {
    id: 5,
    name: 'Dr. Amina Suleiman',
    specialty: 'Gynecologist',
    image: 'https://medicalmirror.org/wp-content/uploads/2021/12/IMG_20210901_121615-e1640933085810-631x410.jpg',
    rating: 4.6,
    reviews: 178,
    experience: '14 years',
    hospital: 'Aminu Kano Teaching Hospital',
    fee: 7000,
    availableSlots: ['9:00 AM', '1:00 PM', '4:00 PM', '5:00 PM'],
    bio: 'Compassionate gynecologist providing women\'s health services, prenatal care, and reproductive health counseling.',
    languages: ['English', 'Hausa', 'Arabic'],
    education: 'MBBS - BUK, FWACS OB/GYN',
  },
  {
    id: 6,
    name: 'Dr. Emeka Nwosu',
    specialty: 'Fitness & Sports Medicine',
    image: 'https://img.freepik.com/premium-photo/health-arms-crossed-portrait-black-man-hospital-with-doctor-confidence-medical-support-wellness-lens-flare-trust-medic-with-stethoscope-consulting-medicine-service_590464-407192.jpg?semt=ais_hybrid&w=740&q=80',
    rating: 4.7,
    reviews: 92,
    experience: '8 years',
    hospital: 'Sports Medicine Center Lagos',
    fee: 4500,
    availableSlots: ['7:00 AM', '8:00 AM', '4:00 PM', '6:00 PM'],
    bio: 'Sports medicine physician helping athletes and active individuals prevent injuries and optimize performance.',
    languages: ['English', 'Igbo'],
    education: 'MBBS - ESUT, MSc Sports Medicine',
  },
];

// ============================================
// ROUTES
// ============================================

// Get all providers with optional filtering
router.get('/providers', protect, async (req, res) => {
  try {
    const { specialty, search, maxFee } = req.query;
    let results = [...providers];

    if (specialty && specialty !== 'all') {
      results = results.filter(p => p.specialty === specialty);
    }
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.specialty.toLowerCase().includes(q) ||
        p.hospital.toLowerCase().includes(q)
      );
    }
    if (maxFee) {
      results = results.filter(p => p.fee <= Number(maxFee));
    }

    const specialties = [...new Set(providers.map(p => p.specialty))];

    res.json({ success: true, data: results, specialties });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch providers' });
  }
});

// Get single provider
router.get('/providers/:id', protect, async (req, res) => {
  try {
    const provider = providers.find(p => p.id === Number(req.params.id));
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found' });
    res.json({ success: true, data: provider });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch provider' });
  }
});

// Book an appointment
router.post('/appointments', protect, async (req, res) => {
  try {
    const { providerId, date, time, type, reason } = req.body;
    const provider = providers.find(p => p.id === Number(providerId));
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found' });

    const user = await User.findById(req.userId);
    if (!user.healthStats) user.healthStats = {};
    if (!user.healthStats.appointments) user.healthStats.appointments = [];

    const appointment = {
      providerId: Number(providerId),
      providerName: provider.name,
      providerSpecialty: provider.specialty,
      providerImage: provider.image,
      date,
      time,
      type: type || 'video',
      reason: reason || '',
      status: 'confirmed',
      fee: provider.fee,
      createdAt: new Date(),
    };

    user.healthStats.appointments.push(appointment);
    await user.save();

    const saved = user.healthStats.appointments[user.healthStats.appointments.length - 1];

    res.status(201).json({
      success: true,
      message: `Appointment booked with ${provider.name}! 📅`,
      data: saved,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to book appointment' });
  }
});

// Get user's appointments
router.get('/appointments', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const appointments = (user.healthStats?.appointments || []).reverse();
    
    const upcoming = appointments.filter(a => a.status === 'confirmed');
    const past = appointments.filter(a => a.status !== 'confirmed');

    res.json({ success: true, data: { upcoming, past, all: appointments } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch appointments' });
  }
});

// Cancel appointment
router.put('/appointments/:appointmentId/cancel', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const idx = (user.healthStats?.appointments || []).findIndex(
      a => a._id.toString() === req.params.appointmentId
    );
    if (idx === -1) return res.status(404).json({ success: false, message: 'Appointment not found' });

    user.healthStats.appointments[idx].status = 'cancelled';
    await user.save();

    res.json({ success: true, message: 'Appointment cancelled' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to cancel' });
  }
});

// Send message to provider
router.post('/messages', protect, async (req, res) => {
  try {
    const { providerId, message } = req.body;
    
    const user = await User.findById(req.userId);
    
    // Initialize if needed
    if (!user.healthStats) user.healthStats = {};
    if (!user.healthStats.messages) user.healthStats.messages = [];

    // Add user message
    const userMessage = {
      providerId: Number(providerId),
      message,
      from: 'user',
      createdAt: new Date(),
    };
    
    user.healthStats.messages.push(userMessage);
    
    // Add auto-reply IMMEDIATELY (not in setTimeout)
    const autoReply = {
      providerId: Number(providerId),
      message: 'Thank you for your message! Dr. will respond shortly. For emergencies, call 112.',
      from: 'provider',
      createdAt: new Date(Date.now() + 1000), // 1 second later
    };
    
    user.healthStats.messages.push(autoReply);
    
    await user.save();

    // Return all messages for this provider
    const providerMessages = user.healthStats.messages.filter(
      m => m.providerId === Number(providerId)
    );

    res.status(201).json({ 
      success: true, 
      message: 'Message sent!', 
      data: providerMessages 
    });
  } catch (error) {
    console.error('Message error:', error);
    res.status(500).json({ success: false, message: 'Failed to send message' });
  }
});
// Get messages
router.get('/messages/:providerId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user.healthStats) user.healthStats = {};
    if (!user.healthStats.messages) user.healthStats.messages = [];
    
    const messages = user.healthStats.messages.filter(
      m => m.providerId === Number(req.params.providerId)
    );
    res.json({ success: true, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch messages' });
  }
});

module.exports = router;