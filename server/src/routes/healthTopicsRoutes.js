const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const axios = require('axios');

// Curated health topics database (used as primary source)
const healthTopics = [
  { id: 1, title: 'Diabetes', category: 'Endocrine', icon: '🩸', summary: 'Understanding blood sugar, types of diabetes, and management strategies.', url: 'https://medlineplus.gov/diabetes.html', content: 'Diabetes is a chronic condition that affects how your body processes blood sugar. Type 1 diabetes is an autoimmune condition, while Type 2 is often linked to lifestyle factors. Management includes monitoring blood glucose, healthy eating, regular exercise, and medication when prescribed.' },
  { id: 2, title: 'Hypertension (High Blood Pressure)', category: 'Cardiovascular', icon: '💓', summary: 'Causes, prevention, and treatment of high blood pressure.', url: 'https://medlineplus.gov/highbloodpressure.html', content: 'Hypertension is a major risk factor for heart disease and stroke. Normal blood pressure is below 120/80 mmHg. Risk factors include age, family history, obesity, high salt intake, and stress. Management includes medication, reducing sodium, regular exercise, and stress reduction.' },
  { id: 3, title: 'Mental Health', category: 'Mental Health', icon: '🧠', summary: 'Resources for anxiety, depression, and emotional wellness.', url: 'https://medlineplus.gov/mentalhealth.html', content: 'Mental health is as important as physical health. Anxiety disorders affect millions worldwide. Symptoms include excessive worry, restlessness, and difficulty concentrating. Treatment options include therapy (CBT), medication, lifestyle changes, and mindfulness practices.' },
  { id: 4, title: 'Nutrition & Healthy Eating', category: 'Nutrition', icon: '🥗', summary: 'Healthy eating, vitamins, and dietary guidelines.', url: 'https://medlineplus.gov/nutrition.html', content: 'A balanced diet provides the nutrients your body needs. Key components include proteins, carbohydrates, healthy fats, vitamins, and minerals. The Nigerian diet can be very healthy with plenty of vegetables, lean proteins, and whole grains. Limit processed foods and excess salt.' },
  { id: 5, title: 'Exercise & Physical Fitness', category: 'Fitness', icon: '🏃', summary: 'Benefits of physical activity and workout recommendations.', url: 'https://medlineplus.gov/exerciseandphysicalfitness.html', content: 'Regular physical activity reduces risk of chronic diseases. Aim for at least 150 minutes of moderate activity per week. Include both cardio and strength training. Even small amounts of activity are beneficial. Find activities you enjoy to stay consistent.' },
  { id: 6, title: 'Sleep Disorders', category: 'Lifestyle', icon: '😴', summary: 'Insomnia, sleep apnea, and better sleep habits.', url: 'https://medlineplus.gov/sleepdisorders.html', content: 'Quality sleep is crucial for physical and mental health. Adults need 7-9 hours per night. Good sleep hygiene includes consistent schedule, avoiding screens before bed, and limiting caffeine. Common disorders include insomnia and sleep apnea.' },
  { id: 7, title: 'Back Pain', category: 'Musculoskeletal', icon: '🦴', summary: 'Causes, relief, and prevention of back pain.', url: 'https://medlineplus.gov/backpain.html', content: 'Back pain is one of the most common health complaints. Causes include poor posture, sedentary lifestyle, improper lifting, and muscle strain. Most back pain improves with rest, gentle stretching, and over-the-counter pain relief.' },
  { id: 8, title: 'COVID-19', category: 'Infectious Disease', icon: '🦠', summary: 'Latest updates on coronavirus, symptoms, and vaccination.', url: 'https://medlineplus.gov/covid19.html', content: 'COVID-19 is a respiratory illness caused by the SARS-CoV-2 virus. Symptoms include fever, cough, fatigue, and loss of taste or smell. Prevention includes vaccination, mask-wearing in crowded spaces, and good hand hygiene. Most people recover without needing special treatment.' },
  { id: 9, title: 'Pregnancy & Prenatal Care', category: 'Reproductive Health', icon: '🤰', summary: 'Prenatal care, stages of pregnancy, and healthy practices.', url: 'https://medlineplus.gov/pregnancy.html', content: 'Prenatal care is essential for a healthy pregnancy. Regular check-ups, proper nutrition, prenatal vitamins (especially folic acid), and avoiding alcohol and tobacco are crucial. Common symptoms include morning sickness, fatigue, and back pain.' },
  { id: 10, title: 'Asthma', category: 'Respiratory', icon: '🫁', summary: 'Symptoms, triggers, and asthma management.', url: 'https://medlineplus.gov/asthma.html', content: 'Asthma is a condition where airways narrow and swell, producing extra mucus. Common triggers include allergens, exercise, cold air, and stress. Management includes inhalers, avoiding triggers, and having an asthma action plan. See a doctor for proper diagnosis.' },
  { id: 11, title: 'Arthritis', category: 'Musculoskeletal', icon: '🦵', summary: 'Joint pain, types of arthritis, and treatment options.', url: 'https://medlineplus.gov/arthritis.html', content: 'Arthritis is inflammation of one or more joints, causing pain and stiffness. The most common types are osteoarthritis and rheumatoid arthritis. Treatment includes medication, physical therapy, exercise, weight management, and in some cases, surgery.' },
  { id: 12, title: 'Heart Disease', category: 'Cardiovascular', icon: '❤️', summary: 'Prevention, symptoms, and maintaining heart health.', url: 'https://medlineplus.gov/heartdisease.html', content: 'Heart disease is the leading cause of death globally. Risk factors include high blood pressure, high cholesterol, smoking, diabetes, and obesity. Prevention includes healthy diet, regular exercise, not smoking, and managing stress. Know the warning signs of a heart attack.' },
  { id: 13, title: 'Anxiety Disorders', category: 'Mental Health', icon: '😰', summary: 'Types of anxiety, symptoms, and treatment approaches.', url: 'https://medlineplus.gov/anxiety.html', content: 'Anxiety disorders are the most common mental health conditions. Types include generalized anxiety, panic disorder, and social anxiety. Symptoms include excessive worry, restlessness, rapid heartbeat, and difficulty concentrating. Treatment includes therapy, medication, and lifestyle changes.' },
  { id: 14, title: 'Depression', category: 'Mental Health', icon: '😔', summary: 'Understanding depression, symptoms, and seeking help.', url: 'https://medlineplus.gov/depression.html', content: 'Depression is more than just feeling sad. It is a serious mood disorder that affects how you feel, think, and handle daily activities. Symptoms include persistent sadness, loss of interest, fatigue, and changes in sleep or appetite. Treatment is available and effective.' },
  { id: 15, title: 'Obesity & Weight Management', category: 'Lifestyle', icon: '⚖️', summary: 'Healthy approaches to weight loss and maintenance.', url: 'https://medlineplus.gov/obesity.html', content: 'Obesity increases risk for many health conditions. Sustainable weight management involves lifestyle changes, not quick fixes. Focus on balanced nutrition, portion control, regular physical activity, and adequate sleep. Aim for gradual weight loss of 0.5-1 kg per week.' },
  { id: 16, title: 'Malaria', category: 'Infectious Disease', icon: '🦟', summary: 'Symptoms, prevention, and treatment of malaria.', url: 'https://medlineplus.gov/malaria.html', content: 'Malaria is a serious disease transmitted by infected mosquitoes, common in tropical regions including Nigeria. Symptoms include fever, chills, headache, and fatigue. Prevention includes mosquito nets, repellents, and antimalarial medication. Seek immediate treatment if symptoms appear.' },
  { id: 17, title: 'Headaches & Migraines', category: 'Neurological', icon: '🤕', summary: 'Types of headaches, triggers, and relief strategies.', url: 'https://medlineplus.gov/headache.html', content: 'Headaches range from tension headaches to severe migraines. Triggers include stress, dehydration, certain foods, and lack of sleep. Management includes identifying triggers, staying hydrated, regular sleep patterns, and medication when needed. See a doctor for frequent or severe headaches.' },
  { id: 18, title: 'Skin Cancer Prevention', category: 'Cancer', icon: '☀️', summary: 'Protecting your skin and recognizing warning signs.', url: 'https://medlineplus.gov/skincancer.html', content: 'Skin cancer is the most common type of cancer. Protection includes using sunscreen (SPF 30+), avoiding tanning beds, wearing protective clothing, and checking your skin regularly. The ABCDE rule helps identify suspicious moles: Asymmetry, Border, Color, Diameter, Evolving.' },
  { id: 19, title: 'Digestive Health', category: 'Gastrointestinal', icon: '🔬', summary: 'Understanding gut health and common digestive issues.', url: 'https://medlineplus.gov/digestivediseases.html', content: 'Digestive health affects overall well-being. Common issues include indigestion, constipation, IBS, and acid reflux. Improve gut health with fiber-rich foods, probiotics, adequate water, and regular meals. Avoid trigger foods and manage stress.' },
  { id: 20, title: 'Stress Management', category: 'Mental Health', icon: '🧘', summary: 'Techniques for managing stress and building resilience.', url: 'https://medlineplus.gov/stress.html', content: 'Chronic stress affects both mental and physical health. Management techniques include deep breathing, meditation, regular exercise, adequate sleep, and social connection. Identify your stress triggers and develop healthy coping strategies. Professional help is available if stress becomes overwhelming.' },
  { id: 21, title: 'Women\'s Health', category: 'Reproductive Health', icon: '👩', summary: 'Key health topics for women at every life stage.', url: 'https://medlineplus.gov/womenshealth.html', content: 'Women\'s health includes reproductive health, pregnancy care, menopause management, and preventive screenings. Regular check-ups, breast self-exams, and cervical cancer screening are important. A healthy lifestyle supports hormonal balance throughout all life stages.' },
  { id: 22, title: 'Men\'s Health', category: 'General Health', icon: '👨', summary: 'Key health concerns and preventive care for men.', url: 'https://medlineplus.gov/menshealth.html', content: 'Men face specific health challenges including prostate health, heart disease risk, and lower rates of seeking medical care. Regular check-ups, prostate screening after age 50, and maintaining a healthy lifestyle are important. Don\'t ignore symptoms — early detection saves lives.' },
  { id: 23, title: 'Dental Health', category: 'General Health', icon: '🦷', summary: 'Oral hygiene, common dental problems, and prevention.', url: 'https://medlineplus.gov/dentalhealth.html', content: 'Good oral health is linked to overall health. Brush twice daily, floss regularly, and visit the dentist every 6 months. Common problems include cavities, gum disease, and bad breath. Limit sugary foods and drinks for healthier teeth.' },
  { id: 24, title: 'Allergies', category: 'Immunology', icon: '🤧', summary: 'Understanding allergic reactions and management.', url: 'https://medlineplus.gov/allergy.html', content: 'Allergies occur when your immune system reacts to a foreign substance. Common allergens include pollen, dust mites, pet dander, certain foods, and insect stings. Symptoms range from mild (sneezing, itching) to severe (anaphylaxis). Treatment includes antihistamines and avoiding triggers.' },
  { id: 25, title: 'Cancer Overview', category: 'Cancer', icon: '🎗️', summary: 'Understanding cancer types, treatments, and support.', url: 'https://medlineplus.gov/cancer.html', content: 'Cancer is a group of diseases involving abnormal cell growth. Common types include breast, lung, prostate, and colon cancer. Treatment options include surgery, chemotherapy, radiation, and immunotherapy. Early detection through screening significantly improves outcomes.' },
];

// Search health topics
router.get('/search', protect, async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.json({ success: true, data: [], total: 0 });
    }

    const query = q.toLowerCase().trim();
    
    // Search through curated database
    const results = healthTopics.filter(topic =>
      topic.title.toLowerCase().includes(query) ||
      topic.category.toLowerCase().includes(query) ||
      topic.summary.toLowerCase().includes(query) ||
      topic.content.toLowerCase().includes(query)
    );

    res.json({
      success: true,
      data: results,
      total: results.length,
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ success: false, message: 'Search failed' });
  }
});

// Get single topic by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const topic = healthTopics.find(t => t.id === Number(req.params.id));
    if (!topic) return res.status(404).json({ success: false, message: 'Topic not found' });
    res.json({ success: true, data: topic });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch topic' });
  }
});

// Get links for a topic
router.get('/links/:topicId', protect, async (req, res) => {
  try {
    const topic = healthTopics.find(t => t.id === Number(req.params.topicId));
    if (!topic) return res.json({ success: true, data: [] });
    
    // Return curated links
    const links = [
      { title: `Read full article on MedlinePlus`, url: topic.url },
      { title: `Search "${topic.title}" on WHO`, url: `https://www.who.int/search?query=${encodeURIComponent(topic.title)}` },
      { title: `Search "${topic.title}" on NHS`, url: `https://www.nhs.uk/search/?q=${encodeURIComponent(topic.title)}` },
    ];
    
    res.json({ success: true, data: links });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch links' });
  }
});

module.exports = router;