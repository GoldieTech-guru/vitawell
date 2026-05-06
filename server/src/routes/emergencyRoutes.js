const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Nigerian emergency numbers
const emergencyNumbers = [
  { name: 'National Emergency', number: '112', icon: '🚨' },
  { name: 'Police', number: '199', icon: '👮' },
  { name: 'Ambulance (LASAMBUS)', number: '01-2700270', icon: '🚑' },
  { name: 'FRSC (Road Safety)', number: '122', icon: '🛣️' },
  { name: 'Fire Service', number: '01-4700333', icon: '🧯' },
  { name: 'NCDC (Disease Control)', number: '080097000010', icon: '🏥' },
];

// Hospital database (Lagos-focused, expandable)
const hospitals = [
  { id: 1, name: 'Lagos University Teaching Hospital (LUTH)', address: 'Ishaga Rd, Idi-Araba, Lagos', lat: 6.5171, lng: 3.3558, phone: '01-585557', type: 'Teaching Hospital', emergency: true, icon: '🏥' },
  { id: 2, name: 'General Hospital Lagos', address: '1 Broad St, Lagos Island, Lagos', lat: 6.4531, lng: 3.3958, phone: '01-2635932', type: 'General Hospital', emergency: true, icon: '🏥' },
  { id: 3, name: 'Reddington Hospital', address: '12 Idowu Martins, Victoria Island, Lagos', lat: 6.4281, lng: 3.4219, phone: '01-2715260', type: 'Private Hospital', emergency: true, icon: '🏥' },
  { id: 4, name: 'First Consultant Medical Centre', address: '16 Abba Johnson, Opebi, Ikeja, Lagos', lat: 6.5980, lng: 3.3560, phone: '01-4964000', type: 'Private Hospital', emergency: true, icon: '🏥' },
  { id: 5, name: 'Lagos State Emergency Centre (LASEMS)', address: 'LASEMA HQ, Alausa, Ikeja, Lagos', lat: 6.6059, lng: 3.3489, phone: '112', type: 'Emergency Centre', emergency: true, icon: '🚨' },
  { id: 6, name: 'National Orthopaedic Hospital', address: 'Igbobi, Lagos', lat: 6.5234, lng: 3.3721, phone: '01-5451368', type: 'Specialist Hospital', emergency: true, icon: '🦴' },
  { id: 7, name: 'Federal Medical Centre Ebute Metta', address: 'Ebute Metta, Lagos', lat: 6.4823, lng: 3.3790, phone: '01-4706189', type: 'Federal Medical Centre', emergency: true, icon: '🏥' },
  { id: 8, name: 'St. Nicholas Hospital', address: '57 Campbell St, Lagos Island, Lagos', lat: 6.4538, lng: 3.3906, phone: '01-2636807', type: 'Private Hospital', emergency: true, icon: '🏥' },
  { id: 9, name: 'Eko Hospital', address: '31 Redemption Way, Ikeja, Lagos', lat: 6.5963, lng: 3.3429, phone: '01-4972222', type: 'Private Hospital', emergency: true, icon: '🏥' },
  { id: 10, name: 'Gbagada General Hospital', address: 'Gbagada, Lagos', lat: 6.5530, lng: 3.3882, phone: '01-7941000', type: 'General Hospital', emergency: true, icon: '🏥' },
  { id: 11, name: 'Military Hospital Yaba', address: 'Yaba, Lagos', lat: 6.5104, lng: 3.3743, phone: '01-5452950', type: 'Military Hospital', emergency: true, icon: '🏥' },
  { id: 12, name: 'Ave Maria Hospital', address: '13 Alhaji Masha, Surulere, Lagos', lat: 6.5010, lng: 3.3524, phone: '01-5837091', type: 'Private Hospital', emergency: true, icon: '🏥' },
];

// Haversine formula for distance calculation
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

// Get emergency numbers
router.get('/numbers', protect, async (req, res) => {
  res.json({ success: true, data: emergencyNumbers });
});

// Find nearby hospitals
router.get('/hospitals', protect, async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: 'Location required' });
    }

    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);

    // Calculate distance for each hospital and sort
    const hospitalsWithDistance = hospitals.map(h => ({
      ...h,
      distance: calculateDistance(userLat, userLng, h.lat, h.lng),
    }));

    // Sort by distance
    hospitalsWithDistance.sort((a, b) => a.distance - b.distance);

    // Categorize by distance
    const nearby = hospitalsWithDistance.filter(h => h.distance <= 5);
    const medium = hospitalsWithDistance.filter(h => h.distance > 5 && h.distance <= 15);
    const far = hospitalsWithDistance.filter(h => h.distance > 15);

    res.json({
      success: true,
      data: {
        userLocation: { lat: userLat, lng: userLng },
        nearby,
        medium,
        far,
        total: hospitalsWithDistance.length,
        closest: hospitalsWithDistance[0] || null,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to find hospitals' });
  }
});

module.exports = router;