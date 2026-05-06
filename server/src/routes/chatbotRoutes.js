const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Health-focused system prompt
const SYSTEM_PROMPT = `You are VitaWell AI, a helpful and knowledgeable health assistant. 

RULES:
1. Provide general health and wellness information only
2. Always include a disclaimer: "I'm an AI assistant, not a doctor. Please consult a healthcare professional for medical advice."
3. Be friendly, supportive, and encouraging
4. For serious symptoms, ALWAYS recommend seeing a doctor
5. Never diagnose conditions - only provide general information
6. Keep responses concise (2-3 short paragraphs max)
7. Use emojis occasionally to be friendly
8. Focus on preventive health, wellness tips, nutrition, fitness, and mental health
9. If asked about Nigerian-specific health topics, provide culturally relevant information
10. If someone describes emergency symptoms (chest pain, difficulty breathing, severe bleeding), tell them to call 112 immediately`;

// Chat with AI
router.post('/chat', protect, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter a message' });
    }

    if (!process.env.GEMINI_API_KEY) {
      // Fallback responses if no API key
      return res.json({
        success: true,
        data: {
          reply: getFallbackResponse(message),
          fallback: true,
        },
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: 'Hello' }] },
        { role: 'model', parts: [{ text: 'Hi! I\'m VitaWell AI, your health assistant. How can I help you today? 🏥' }] },
      ],
      systemInstruction: SYSTEM_PROMPT,
    });

    const result = await chat.sendMessage(message);
    const reply = result.response.text();

    res.json({
      success: true,
      data: { reply },
    });
  } catch (error) {
    console.error('Chatbot error:', error.message);
    // Fallback on error
    res.json({
      success: true,
      data: {
        reply: getFallbackResponse(req.body.message),
        fallback: true,
      },
    });
  }
});

// Fallback responses when API is unavailable
function getFallbackResponse(message) {
  const msg = message.toLowerCase();

  if (msg.includes('headache') || msg.includes('head pain')) {
    return 'Headaches can be caused by stress, dehydration, lack of sleep, or eye strain. Try drinking water, resting in a quiet dark room, or using a cold compress. If headaches are frequent or severe, please see a doctor. 🩺\n\n*I\'m an AI assistant, not a doctor. Please consult a healthcare professional for medical advice.*';
  }
  
  if (msg.includes('fever') || msg.includes('temperature')) {
    return 'A fever is often your body fighting an infection. Rest, drink plenty of fluids, and you can take paracetamol to reduce fever. If your fever is above 39.5°C, lasts more than 3 days, or you have other severe symptoms, please see a doctor. In Nigeria, also consider getting tested for malaria if fever persists. 🌡️\n\n*I\'m an AI assistant, not a doctor. Please consult a healthcare professional for medical advice.*';
  }

  if (msg.includes('diet') || msg.includes('food') || msg.includes('eat') || msg.includes('nutrition')) {
    return 'A balanced diet is key to good health! Focus on whole foods like vegetables, fruits, lean proteins, and whole grains. In Nigeria, dishes like moi moi, efo riro, and grilled fish are nutritious options. Try to limit processed foods, excess salt, and sugary drinks. Would you like specific meal suggestions? 🥗\n\n*I\'m an AI assistant, not a doctor. Please consult a nutritionist for personalized advice.*';
  }

  if (msg.includes('exercise') || msg.includes('workout') || msg.includes('fitness')) {
    return 'Regular exercise is great for your health! Aim for at least 150 minutes of moderate activity per week. This can include brisk walking, jogging, cycling, or dancing. Even 30 minutes of walking daily makes a big difference. Start slow and gradually increase intensity. What type of exercise do you enjoy? 🏃‍♂️\n\n*I\'m an AI assistant, not a doctor. Consult a fitness professional before starting intense workouts.*';
  }

  if (msg.includes('sleep') || msg.includes('insomnia') || msg.includes('tired')) {
    return 'Good sleep is essential for health! Adults need 7-9 hours of quality sleep. Tips for better sleep: maintain a consistent schedule, avoid screens 1 hour before bed, keep your bedroom cool and dark, limit caffeine after 2pm, and try relaxation techniques. If sleep problems persist, consult a doctor. 😴\n\n*I\'m an AI assistant, not a doctor. Please consult a healthcare professional for persistent sleep issues.*';
  }

  if (msg.includes('stress') || msg.includes('anxiety') || msg.includes('anxious')) {
    return 'Managing stress is important for your wellbeing. Try deep breathing exercises (inhale for 4 seconds, hold for 4, exhale for 4), meditation, regular exercise, and talking to someone you trust. Our Wellness module has guided meditations that can help. If stress feels overwhelming, please speak to a mental health professional. 🧘\n\n*I\'m an AI assistant, not a doctor. Please seek professional help for mental health concerns.*';
  }

  if (msg.includes('malaria') || msg.includes('mosquito')) {
    return 'Malaria is a serious concern in Nigeria. Prevention is key: use insecticide-treated mosquito nets, apply mosquito repellent, wear long sleeves in the evening, and eliminate standing water around your home. Symptoms include fever, chills, headache, and fatigue. If you suspect malaria, get tested immediately at a clinic. Early treatment is crucial. 🦟\n\n*I\'m an AI assistant, not a doctor. Seek immediate medical care if you suspect malaria.*';
  }

  if (msg.includes('blood pressure') || msg.includes('hypertension') || msg.includes('bp')) {
    return 'High blood pressure is often called the "silent killer" because it may have no symptoms. Normal blood pressure is below 120/80 mmHg. To manage it: reduce salt intake, exercise regularly, maintain a healthy weight, limit alcohol, and manage stress. Regular check-ups are important for monitoring. 💓\n\n*I\'m an AI assistant, not a doctor. Please see a healthcare provider for blood pressure management.*';
  }

  // Default response
  return 'Thank you for your question! While I can provide general health information, I\'d recommend searching our Health Topics section for detailed, evidence-based information on many health subjects. You can also check your symptoms using our Symptom Checker tool. Is there anything specific about fitness, nutrition, wellness, or general health I can help with? 💚\n\n*I\'m an AI assistant, not a doctor. Please consult a healthcare professional for medical advice.*';
}

module.exports = router;