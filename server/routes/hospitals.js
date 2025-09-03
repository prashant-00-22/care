const express = require('express');
const Hospital = require('../models/Hospital');
const auth = require('../middleware/auth');

const router = express.Router();

// Get nearby hospitals
router.get('/nearby', auth, async (req, res) => {
  try {
    const { latitude, longitude, maxDistance = 50000 } = req.query;
    
    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Location coordinates are required' });
    }

    const coordinates = [parseFloat(longitude), parseFloat(latitude)];
    const hospitals = await Hospital.findNearby(coordinates, parseInt(maxDistance));

    res.json(hospitals);
  } catch (error) {
    console.error('Get nearby hospitals error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all hospitals
router.get('/', async (req, res) => {
  try {
    const { 
      city, 
      state, 
      specialty, 
      type,
      hasEmergency = true,
      page = 1,
      limit = 20
    } = req.query;

    let query = { isActive: true };

    if (city) query['address.city'] = new RegExp(city, 'i');
    if (state) query['address.state'] = new RegExp(state, 'i');
    if (type) query.type = type;
    if (hasEmergency === 'true') query['emergencyCapacity.totalBeds'] = { $gt: 0 };

    if (specialty) {
      query['specialties.name'] = new RegExp(specialty, 'i');
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const hospitals = await Hospital.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ name: 1 });

    const total = await Hospital.countDocuments(query);

    res.json({
      hospitals,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get hospitals error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get hospital by ID
router.get('/:id', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    
    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    res.json(hospital);
  } catch (error) {
    console.error('Get hospital error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Search hospitals
router.get('/search', async (req, res) => {
  try {
    const { q, city, state, specialty } = req.query;

    let query = { isActive: true };

    if (q) {
      query.$or = [
        { name: new RegExp(q, 'i') },
        { 'address.street': new RegExp(q, 'i') },
        { 'address.city': new RegExp(q, 'i') }
      ];
    }

    if (city) query['address.city'] = new RegExp(city, 'i');
    if (state) query['address.state'] = new RegExp(state, 'i');
    if (specialty) query['specialties.name'] = new RegExp(specialty, 'i');

    const hospitals = await Hospital.find(query)
      .limit(20)
      .sort({ name: 1 });

    res.json(hospitals);
  } catch (error) {
    console.error('Search hospitals error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get hospital specialties
router.get('/:id/specialties', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id).select('specialties');
    
    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    res.json(hospital.specialties);
  } catch (error) {
    console.error('Get hospital specialties error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get hospital emergency capacity
router.get('/:id/capacity', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id).select('emergencyCapacity');
    
    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    res.json(hospital.emergencyCapacity);
  } catch (error) {
    console.error('Get hospital capacity error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update hospital capacity (admin only)
router.put('/:id/capacity', auth, async (req, res) => {
  try {
    const { occupiedBeds } = req.body;

    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    await hospital.updateCapacity(occupiedBeds);

    res.json({
      message: 'Hospital capacity updated',
      capacity: hospital.emergencyCapacity
    });
  } catch (error) {
    console.error('Update hospital capacity error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get hospitals by emergency service
router.get('/service/:service', async (req, res) => {
  try {
    const { service } = req.params;
    const validServices = ['traumaCenter', 'strokeCenter', 'cardiacCenter', 'burnUnit', 'pediatricEmergency'];

    if (!validServices.includes(service)) {
      return res.status(400).json({ error: 'Invalid emergency service' });
    }

    const query = {
      isActive: true,
      [`emergencyServices.${service}`]: true
    };

    const hospitals = await Hospital.find(query).sort({ name: 1 });

    res.json(hospitals);
  } catch (error) {
    console.error('Get hospitals by service error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get hospital operating hours
router.get('/:id/hours', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id).select('operatingHours');
    
    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    res.json(hospital.operatingHours);
  } catch (error) {
    console.error('Get hospital hours error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Check if hospital is open
router.get('/:id/open', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id).select('operatingHours');
    
    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    const now = new Date();
    const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'lowercase' });
    const currentTime = now.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    const todayHours = hospital.operatingHours[dayOfWeek];
    const isOpen = todayHours && 
                   currentTime >= todayHours.open && 
                   currentTime <= todayHours.close;

    res.json({
      isOpen,
      todayHours: todayHours || { open: '00:00', close: '00:00' },
      currentTime
    });
  } catch (error) {
    console.error('Check hospital open error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 