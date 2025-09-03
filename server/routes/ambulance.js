const express = require('express');
const Ambulance = require('../models/Ambulance');
const Emergency = require('../models/Emergency');
const auth = require('../middleware/auth');

const router = express.Router();

// Get available ambulances
router.get('/available', auth, async (req, res) => {
  try {
    const { latitude, longitude, maxDistance = 50000, capability } = req.query;
    
    let ambulances;
    
    if (latitude && longitude) {
      const coordinates = [parseFloat(longitude), parseFloat(latitude)];
      ambulances = await Ambulance.findNearby(coordinates, parseInt(maxDistance));
    } else {
      ambulances = await Ambulance.findAvailable();
    }

    if (capability) {
      ambulances = ambulances.filter(ambulance => 
        ambulance.capabilities.some(cap => 
          cap.name.toLowerCase().includes(capability.toLowerCase()) && cap.available
        )
      );
    }

    res.json(ambulances);
  } catch (error) {
    console.error('Get available ambulances error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Book ambulance
router.post('/book', auth, async (req, res) => {
  try {
    const {
      emergencyId,
      location,
      hospitalId,
      priority = 'normal'
    } = req.body;

    // Find nearest available ambulance
    const coordinates = [location.coordinates[0], location.coordinates[1]];
    const availableAmbulances = await Ambulance.findNearby(coordinates, 50000);

    if (availableAmbulances.length === 0) {
      return res.status(404).json({ error: 'No available ambulances in your area' });
    }

    // Select best ambulance based on priority and capabilities
    let selectedAmbulance = availableAmbulances[0];
    
    if (priority === 'critical') {
      // Prefer advanced or critical care ambulances for critical cases
      const criticalAmbulance = availableAmbulances.find(amb => 
        amb.vehicleType === 'advanced' || amb.vehicleType === 'critical-care'
      );
      if (criticalAmbulance) {
        selectedAmbulance = criticalAmbulance;
      }
    }

    // Assign ambulance to emergency
    await selectedAmbulance.assignToEmergency(emergencyId, hospitalId);

    // Update emergency status
    const emergency = await Emergency.findById(emergencyId);
    if (emergency) {
      await emergency.updateStatus('dispatched', 'Ambulance booked and dispatched');
    }

    res.json({
      message: 'Ambulance booked successfully',
      ambulance: {
        id: selectedAmbulance._id,
        vehicleNumber: selectedAmbulance.vehicleNumber,
        driver: selectedAmbulance.driver,
        crew: selectedAmbulance.crew,
        estimatedArrival: selectedAmbulance.estimatedArrival
      }
    });
  } catch (error) {
    console.error('Book ambulance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ambulance by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const ambulance = await Ambulance.findById(req.params.id)
      .populate('currentEmergency', 'type severity description')
      .populate('assignedHospital', 'name address');

    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    res.json(ambulance);
  } catch (error) {
    console.error('Get ambulance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update ambulance location
router.put('/:id/location', auth, async (req, res) => {
  try {
    const { coordinates } = req.body;

    const ambulance = await Ambulance.findById(req.params.id);
    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    await ambulance.updateLocation(coordinates);

    res.json({
      message: 'Ambulance location updated',
      location: ambulance.location
    });
  } catch (error) {
    console.error('Update ambulance location error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update ambulance status
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;

    const ambulance = await Ambulance.findById(req.params.id);
    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    await ambulance.updateStatus(status);

    res.json({
      message: 'Ambulance status updated',
      status: ambulance.status
    });
  } catch (error) {
    console.error('Update ambulance status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ambulance tracking info
router.get('/:id/tracking', auth, async (req, res) => {
  try {
    const ambulance = await Ambulance.findById(req.params.id)
      .populate('currentEmergency', 'location description')
      .populate('assignedHospital', 'name address location');

    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    const trackingInfo = {
      ambulance: {
        id: ambulance._id,
        vehicleNumber: ambulance.vehicleNumber,
        status: ambulance.status,
        location: ambulance.location,
        driver: ambulance.driver,
        crew: ambulance.crew
      },
      emergency: ambulance.currentEmergency ? {
        id: ambulance.currentEmergency._id,
        location: ambulance.currentEmergency.location,
        description: ambulance.currentEmergency.description
      } : null,
      hospital: ambulance.assignedHospital ? {
        id: ambulance.assignedHospital._id,
        name: ambulance.assignedHospital.name,
        location: ambulance.assignedHospital.location
      } : null,
      estimatedArrival: ambulance.estimatedArrival
    };

    res.json(trackingInfo);
  } catch (error) {
    console.error('Get ambulance tracking error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ambulance capabilities
router.get('/:id/capabilities', auth, async (req, res) => {
  try {
    const ambulance = await Ambulance.findById(req.params.id).select('capabilities');
    
    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    res.json(ambulance.capabilities);
  } catch (error) {
    console.error('Get ambulance capabilities error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ambulance performance
router.get('/:id/performance', auth, async (req, res) => {
  try {
    const ambulance = await Ambulance.findById(req.params.id).select('performance');
    
    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    res.json(ambulance.performance);
  } catch (error) {
    console.error('Get ambulance performance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Rate ambulance service
router.post('/:id/rate', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const ambulance = await Ambulance.findById(req.params.id);
    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    // Update rating
    const currentRating = ambulance.performance.rating;
    const newCount = currentRating.count + 1;
    const newAverage = ((currentRating.average * currentRating.count) + rating) / newCount;

    ambulance.performance.rating = {
      average: newAverage,
      count: newCount
    };

    await ambulance.save();

    res.json({
      message: 'Rating submitted successfully',
      newRating: ambulance.performance.rating
    });
  } catch (error) {
    console.error('Rate ambulance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ambulances by capability
router.get('/capability/:capability', auth, async (req, res) => {
  try {
    const { capability } = req.params;

    const ambulances = await Ambulance.findByCapability(capability);

    res.json(ambulances);
  } catch (error) {
    console.error('Get ambulances by capability error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 