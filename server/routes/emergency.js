const express = require('express');
const Emergency = require('../models/Emergency');
const Hospital = require('../models/Hospital');
const Ambulance = require('../models/Ambulance');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { sendEmergencyNotification } = require('../services/notificationService');

const router = express.Router();

// Create new emergency
router.post('/', auth, async (req, res) => {
  try {
    const {
      type,
      severity,
      description,
      location,
      symptoms,
      vitalSigns,
      medicalHistory
    } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Find nearest hospital
    const nearestHospital = await Hospital.findNearby(location.coordinates, 50000).limit(1);
    
    // Find available ambulance
    const availableAmbulance = await Ambulance.findNearby(location.coordinates, 50000).limit(1);

    // Create emergency
    const emergency = new Emergency({
      userId: req.user.userId,
      type,
      severity,
      description,
      location,
      symptoms: symptoms || [],
      vitalSigns: vitalSigns || {},
      medicalHistory: medicalHistory || {},
      emergencyContacts: user.emergencyContacts,
      assignedHospital: nearestHospital.length > 0 ? nearestHospital[0]._id : null,
      assignedAmbulance: availableAmbulance.length > 0 ? availableAmbulance[0]._id : null
    });

    await emergency.save();

    // Add initial timeline entry
    await emergency.addTimelineEntry(
      'Emergency created',
      `Emergency of type ${type} with ${severity} severity reported`,
      'User'
    );

    // Assign ambulance if available
    if (availableAmbulance.length > 0) {
      const ambulance = availableAmbulance[0];
      await ambulance.assignToEmergency(emergency._id, nearestHospital[0]?._id);
      await emergency.updateStatus('dispatched', 'Ambulance dispatched');
    }

    // Send notifications to emergency contacts
    if (user.emergencyContacts.length > 0) {
      await sendEmergencyNotification(user.emergencyContacts, emergency, user);
    }

    res.status(201).json({
      message: 'Emergency created successfully',
      emergency: {
        id: emergency._id,
        status: emergency.status,
        assignedHospital: nearestHospital[0] || null,
        assignedAmbulance: availableAmbulance[0] || null,
        estimatedArrival: emergency.estimatedArrival
      }
    });
  } catch (error) {
    console.error('Emergency creation error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// SOS emergency (one-tap emergency)
router.post('/sos', auth, async (req, res) => {
  try {
    const { location } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Find nearest hospital
    const nearestHospital = await Hospital.findNearby(location.coordinates, 50000).limit(1);
    
    // Find available ambulance
    const availableAmbulance = await Ambulance.findNearby(location.coordinates, 50000).limit(1);

    // Create emergency with minimal info
    const emergency = new Emergency({
      userId: req.user.userId,
      type: 'other',
      severity: 'high',
      description: 'SOS Emergency - User unable to provide details',
      location,
      emergencyContacts: user.emergencyContacts,
      assignedHospital: nearestHospital.length > 0 ? nearestHospital[0]._id : null,
      assignedAmbulance: availableAmbulance.length > 0 ? availableAmbulance[0]._id : null
    });

    await emergency.save();

    // Add timeline entry
    await emergency.addTimelineEntry(
      'SOS Emergency activated',
      'User activated SOS emergency button',
      'User'
    );

    // Assign ambulance if available
    if (availableAmbulance.length > 0) {
      const ambulance = availableAmbulance[0];
      await ambulance.assignToEmergency(emergency._id, nearestHospital[0]?._id);
      await emergency.updateStatus('dispatched', 'Ambulance dispatched via SOS');
    }

    // Send urgent notifications
    if (user.emergencyContacts.length > 0) {
      await sendEmergencyNotification(user.emergencyContacts, emergency, user, true);
    }

    res.status(201).json({
      message: 'SOS Emergency activated',
      emergency: {
        id: emergency._id,
        status: emergency.status,
        assignedHospital: nearestHospital[0] || null,
        assignedAmbulance: availableAmbulance[0] || null
      }
    });
  } catch (error) {
    console.error('SOS error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get emergency by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id)
      .populate('userId', 'firstName lastName phone bloodType')
      .populate('assignedHospital', 'name address contact')
      .populate('assignedAmbulance', 'vehicleNumber driver crew');

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency or is admin
    if (emergency.userId._id.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(emergency);
  } catch (error) {
    console.error('Get emergency error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's active emergencies
router.get('/user/active', auth, async (req, res) => {
  try {
    const emergencies = await Emergency.find({
      userId: req.user.userId,
      isActive: true
    })
    .populate('assignedHospital', 'name address contact')
    .populate('assignedAmbulance', 'vehicleNumber driver')
    .sort({ createdAt: -1 });

    res.json(emergencies);
  } catch (error) {
    console.error('Get active emergencies error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update emergency status
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status, description } = req.body;

    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await emergency.updateStatus(status, description);

    res.json({
      message: 'Emergency status updated',
      emergency: {
        id: emergency._id,
        status: emergency.status,
        timeline: emergency.timeline
      }
    });
  } catch (error) {
    console.error('Update emergency status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add note to emergency
router.post('/:id/notes', auth, async (req, res) => {
  try {
    const { content } = req.body;

    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const user = await User.findById(req.user.userId);
    emergency.notes.push({
      content,
      author: `${user.firstName} ${user.lastName}`
    });

    await emergency.save();

    res.json({
      message: 'Note added successfully',
      note: emergency.notes[emergency.notes.length - 1]
    });
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel emergency
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await emergency.updateStatus('cancelled', 'Emergency cancelled by user');

    // Release ambulance if assigned
    if (emergency.assignedAmbulance) {
      const ambulance = await Ambulance.findById(emergency.assignedAmbulance);
      if (ambulance) {
        await ambulance.completeAssignment();
      }
    }

    res.json({
      message: 'Emergency cancelled successfully',
      emergency: {
        id: emergency._id,
        status: emergency.status
      }
    });
  } catch (error) {
    console.error('Cancel emergency error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get emergency timeline
router.get('/:id/timeline', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(emergency.timeline);
  } catch (error) {
    console.error('Get timeline error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 