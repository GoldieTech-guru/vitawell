const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Symptom to condition mapping database
const symptomDatabase = [
  {
    id: 1,
    symptom: 'Headache',
    icon: '🤕',
    category: 'Neurological',
    possibleConditions: [
      { condition: 'Tension Headache', probability: 'High', severity: 'Mild', advice: 'Rest in a quiet dark room. Over-the-counter pain relievers may help. Stay hydrated.', seeDoctor: false },
      { condition: 'Migraine', probability: 'Medium', severity: 'Moderate', advice: 'Lie down in a dark room. Apply cold compress. Avoid triggers like bright lights and loud sounds.', seeDoctor: true },
      { condition: 'Dehydration', probability: 'Medium', severity: 'Mild', advice: 'Drink water or electrolyte solutions. Avoid caffeine and alcohol.', seeDoctor: false },
    ]
  },
  {
    id: 2,
    symptom: 'Fever',
    icon: '🌡️',
    category: 'General',
    possibleConditions: [
      { condition: 'Common Cold/Flu', probability: 'High', severity: 'Mild', advice: 'Rest, drink plenty of fluids. Paracetamol can help reduce fever.', seeDoctor: false },
      { condition: 'Malaria', probability: 'Medium', severity: 'Serious', advice: 'Seek immediate medical attention. Malaria is common in Nigeria and requires prompt treatment.', seeDoctor: true },
      { condition: 'COVID-19', probability: 'Medium', severity: 'Moderate', advice: 'Isolate yourself. Get tested. Monitor oxygen levels if possible.', seeDoctor: true },
      { condition: 'Typhoid Fever', probability: 'Low', severity: 'Serious', advice: 'See a doctor for proper diagnosis and antibiotic treatment.', seeDoctor: true },
    ]
  },
  {
    id: 3,
    symptom: 'Chest Pain',
    icon: '💔',
    category: 'Cardiovascular',
    possibleConditions: [
      { condition: 'Heart Attack', probability: 'Low', severity: 'Emergency', advice: 'CALL EMERGENCY SERVICES IMMEDIATELY (112). Do not drive yourself to the hospital.', seeDoctor: true },
      { condition: 'Anxiety/Panic Attack', probability: 'Medium', severity: 'Moderate', advice: 'Practice deep breathing. Focus on slow exhales. The feeling will pass.', seeDoctor: false },
      { condition: 'Indigestion/Heartburn', probability: 'Medium', severity: 'Mild', advice: 'Take antacids. Avoid lying down after eating. Avoid spicy foods.', seeDoctor: false },
      { condition: 'Muscle Strain', probability: 'Medium', severity: 'Mild', advice: 'Rest the affected area. Apply heat or cold. Gentle stretching may help.', seeDoctor: false },
    ]
  },
  {
    id: 4,
    symptom: 'Fatigue',
    icon: '😴',
    category: 'General',
    possibleConditions: [
      { condition: 'Sleep Deprivation', probability: 'High', severity: 'Mild', advice: 'Aim for 7-9 hours of sleep. Maintain a consistent sleep schedule.', seeDoctor: false },
      { condition: 'Anemia', probability: 'Medium', severity: 'Moderate', advice: 'Eat iron-rich foods (meat, beans, leafy greens). See a doctor for blood test.', seeDoctor: true },
      { condition: 'Depression', probability: 'Medium', severity: 'Moderate', advice: 'Talk to a healthcare provider. Therapy and medication can help.', seeDoctor: true },
      { condition: 'Thyroid Issues', probability: 'Low', severity: 'Moderate', advice: 'See a doctor for thyroid function testing.', seeDoctor: true },
    ]
  },
  {
    id: 5,
    symptom: 'Stomach Pain',
    icon: '🤢',
    category: 'Gastrointestinal',
    possibleConditions: [
      { condition: 'Indigestion', probability: 'High', severity: 'Mild', advice: 'Avoid spicy and fatty foods. Eat smaller meals. Over-the-counter antacids may help.', seeDoctor: false },
      { condition: 'Food Poisoning', probability: 'Medium', severity: 'Moderate', advice: 'Stay hydrated. Rest your stomach by eating bland foods. See doctor if symptoms persist over 24 hours.', seeDoctor: true },
      { condition: 'Appendicitis', probability: 'Low', severity: 'Emergency', advice: 'If pain is severe and on the right side, seek emergency care immediately.', seeDoctor: true },
      { condition: 'Ulcer', probability: 'Low', severity: 'Serious', advice: 'See a doctor for proper diagnosis. Avoid NSAIDs and spicy foods.', seeDoctor: true },
    ]
  },
  {
    id: 6,
    symptom: 'Cough',
    icon: '😷',
    category: 'Respiratory',
    possibleConditions: [
      { condition: 'Common Cold', probability: 'High', severity: 'Mild', advice: 'Rest, stay hydrated. Honey and warm liquids can soothe throat.', seeDoctor: false },
      { condition: 'Bronchitis', probability: 'Medium', severity: 'Moderate', advice: 'Rest and drink fluids. See doctor if cough lasts more than 3 weeks.', seeDoctor: true },
      { condition: 'Asthma', probability: 'Low', severity: 'Moderate', advice: 'Use prescribed inhaler. Avoid triggers. See doctor for management plan.', seeDoctor: true },
      { condition: 'Pneumonia', probability: 'Low', severity: 'Serious', advice: 'Seek medical attention if you have high fever, chest pain, or difficulty breathing.', seeDoctor: true },
    ]
  },
  {
    id: 7,
    symptom: 'Joint Pain',
    icon: '🦵',
    category: 'Musculoskeletal',
    possibleConditions: [
      { condition: 'Arthritis', probability: 'High', severity: 'Moderate', advice: 'Gentle exercise, warm compresses, and over-the-counter pain relievers. See doctor for diagnosis.', seeDoctor: true },
      { condition: 'Injury/Sprain', probability: 'Medium', severity: 'Mild', advice: 'RICE method: Rest, Ice, Compression, Elevation. See doctor if severe.', seeDoctor: false },
      { condition: 'Gout', probability: 'Low', severity: 'Moderate', advice: 'Avoid red meat, alcohol, and sugary drinks. See doctor for medication.', seeDoctor: true },
    ]
  },
  {
    id: 8,
    symptom: 'Skin Rash',
    icon: '🔴',
    category: 'Dermatological',
    possibleConditions: [
      { condition: 'Allergic Reaction', probability: 'High', severity: 'Mild', advice: 'Identify and avoid trigger. Antihistamines may help. Apply cool compress.', seeDoctor: false },
      { condition: 'Eczema', probability: 'Medium', severity: 'Mild', advice: 'Moisturize regularly. Avoid harsh soaps. See doctor for prescription creams.', seeDoctor: true },
      { condition: 'Infection', probability: 'Low', severity: 'Serious', advice: 'If rash is painful, spreading, or accompanied by fever, see a doctor immediately.', seeDoctor: true },
    ]
  },
  {
    id: 9,
    symptom: 'Dizziness',
    icon: '💫',
    category: 'Neurological',
    possibleConditions: [
      { condition: 'Dehydration', probability: 'High', severity: 'Mild', advice: 'Drink water immediately. Rest in a cool place.', seeDoctor: false },
      { condition: 'Low Blood Sugar', probability: 'Medium', severity: 'Mild', advice: 'Eat something with carbohydrates. Fruit juice can help quickly.', seeDoctor: false },
      { condition: 'Inner Ear Problem', probability: 'Medium', severity: 'Moderate', advice: 'Avoid sudden movements. See doctor if dizziness persists.', seeDoctor: true },
      { condition: 'Low Blood Pressure', probability: 'Low', severity: 'Moderate', advice: 'Stand up slowly. Increase salt intake slightly. See doctor if frequent.', seeDoctor: true },
    ]
  },
  {
    id: 10,
    symptom: 'Shortness of Breath',
    icon: '🫁',
    category: 'Respiratory',
    possibleConditions: [
      { condition: 'Anxiety', probability: 'High', severity: 'Mild', advice: 'Practice slow deep breathing. Focus on long exhales. The feeling will pass.', seeDoctor: false },
      { condition: 'Asthma', probability: 'Medium', severity: 'Serious', advice: 'Use prescribed inhaler. Seek help if no improvement.', seeDoctor: true },
      { condition: 'COVID-19', probability: 'Medium', severity: 'Serious', advice: 'Isolate and get tested. Monitor oxygen levels. Seek care if worsening.', seeDoctor: true },
      { condition: 'Heart Problem', probability: 'Low', severity: 'Emergency', advice: 'If accompanied by chest pain, seek emergency care immediately.', seeDoctor: true },
    ]
  },
  {
    id: 11,
    symptom: 'Sore Throat',
    icon: '🗣️',
    category: 'Respiratory',
    possibleConditions: [
      { condition: 'Viral Infection', probability: 'High', severity: 'Mild', advice: 'Gargle warm salt water. Drink warm liquids. Rest your voice.', seeDoctor: false },
      { condition: 'Strep Throat', probability: 'Medium', severity: 'Moderate', advice: 'See doctor for strep test. Antibiotics may be needed.', seeDoctor: true },
      { condition: 'Tonsillitis', probability: 'Low', severity: 'Moderate', advice: 'Rest and drink fluids. See doctor if severe or recurring.', seeDoctor: true },
    ]
  },
  {
    id: 12,
    symptom: 'Nausea',
    icon: '🤮',
    category: 'Gastrointestinal',
    possibleConditions: [
      { condition: 'Food Poisoning', probability: 'High', severity: 'Mild', advice: 'Stay hydrated with small sips. Eat bland foods when ready. Rest.', seeDoctor: false },
      { condition: 'Pregnancy', probability: 'Medium', severity: 'Mild', advice: 'Eat small frequent meals. Ginger tea may help. Consult your doctor.', seeDoctor: false },
      { condition: 'Migraine', probability: 'Low', severity: 'Moderate', advice: 'Rest in a dark quiet room. See doctor if migraines are frequent.', seeDoctor: true },
    ]
  },
  {
    id: 13,
    symptom: 'Back Pain',
    icon: '🧎',
    category: 'Musculoskeletal',
    possibleConditions: [
      { condition: 'Muscle Strain', probability: 'High', severity: 'Mild', advice: 'Rest, apply ice/heat. Gentle stretching. Avoid heavy lifting.', seeDoctor: false },
      { condition: 'Herniated Disc', probability: 'Medium', severity: 'Serious', advice: 'See doctor if pain radiates down leg or causes numbness.', seeDoctor: true },
      { condition: 'Kidney Infection', probability: 'Low', severity: 'Serious', advice: 'If accompanied by fever and painful urination, see doctor immediately.', seeDoctor: true },
    ]
  },
  {
    id: 14,
    symptom: 'Vision Problems',
    icon: '👁️',
    category: 'Neurological',
    possibleConditions: [
      { condition: 'Eye Strain', probability: 'High', severity: 'Mild', advice: 'Follow 20-20-20 rule: Every 20 min, look 20 feet away for 20 seconds.', seeDoctor: false },
      { condition: 'Need for Glasses', probability: 'Medium', severity: 'Mild', advice: 'Schedule an eye exam with an optometrist.', seeDoctor: true },
      { condition: 'Migraine with Aura', probability: 'Medium', severity: 'Moderate', advice: 'Rest in dark room. See doctor if frequent.', seeDoctor: true },
    ]
  },
  {
    id: 15,
    symptom: 'Weight Loss (Unexplained)',
    icon: '⚖️',
    category: 'General',
    possibleConditions: [
      { condition: 'Stress/Anxiety', probability: 'High', severity: 'Moderate', advice: 'Practice stress management. Ensure adequate nutrition.', seeDoctor: false },
      { condition: 'Hyperthyroidism', probability: 'Medium', severity: 'Serious', advice: 'See doctor for thyroid testing.', seeDoctor: true },
      { condition: 'Diabetes', probability: 'Medium', severity: 'Serious', advice: 'Get blood sugar tested. See doctor for evaluation.', seeDoctor: true },
      { condition: 'Cancer', probability: 'Low', severity: 'Serious', advice: 'See doctor for comprehensive evaluation if weight loss is significant.', seeDoctor: true },
    ]
  },
];

// Get all available symptoms (for the selection grid)
router.get('/list', protect, async (req, res) => {
  try {
    const symptoms = symptomDatabase.map(s => ({
      id: s.id,
      symptom: s.symptom,
      icon: s.icon,
      category: s.category,
    }));
    
    const categories = [...new Set(symptomDatabase.map(s => s.category))];
    
    res.json({ success: true, data: symptoms, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch symptoms' });
  }
});

// Check selected symptoms and return possible conditions
router.post('/check', protect, async (req, res) => {
  try {
    const { symptomIds } = req.body;
    
    if (!symptomIds || symptomIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select at least one symptom' });
    }

    // Get all conditions for selected symptoms
    const allConditions = [];
    const selectedSymptoms = [];

    symptomIds.forEach(id => {
      const symptom = symptomDatabase.find(s => s.id === Number(id));
      if (symptom) {
        selectedSymptoms.push({ id: symptom.id, symptom: symptom.symptom, icon: symptom.icon });
        symptom.possibleConditions.forEach(condition => {
          allConditions.push({
            ...condition,
            relatedSymptom: symptom.symptom,
          });
        });
      }
    });

    // Group by condition and count occurrences (if condition appears for multiple symptoms, higher relevance)
    const conditionsMap = {};
    allConditions.forEach(c => {
      if (!conditionsMap[c.condition]) {
        conditionsMap[c.condition] = { ...c, matchCount: 1, relatedSymptoms: [c.relatedSymptom] };
      } else {
        conditionsMap[c.condition].matchCount += 1;
        conditionsMap[c.condition].relatedSymptoms.push(c.relatedSymptom);
      }
    });

    // Sort by match count (more matches = more relevant) and severity
   const severityOrder = { 'Emergency': 0, 'Serious': 1, 'Moderate': 2, 'Mild': 3 };

const results = Object.values(conditionsMap).sort((a, b) => {
    if (a.matchCount !== b.matchCount) return b.matchCount - a.matchCount;
    return (severityOrder[a.severity] || 4) - (severityOrder[b.severity] || 4);
  });

    res.json({
      success: true,
      data: {
        selectedSymptoms,
        possibleConditions: results,
        disclaimer: 'This is not a medical diagnosis. Always consult a healthcare professional for proper evaluation.',
      },
    });
  } catch (error) {
    console.error('Symptom check error:', error);
    res.status(500).json({ success: false, message: 'Failed to analyze symptoms' });
  }
});

module.exports = router;