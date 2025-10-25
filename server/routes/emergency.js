const express = require('express');
const Emergency = require('../models/Emergency');
const Hospital = require('../models/Hospital');
const Ambulance = require('../models/Ambulance');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { sendEmergencyNotification, sendEnhancedSOSNotifications, sendEscalationNotifications } = require('../services/notificationService');

const router = express.Router();

// Enhanced ETA calculation function
const calculateETA = (ambulanceLocation, emergencyLocation, emergencyType) => {
  // Calculate distance in kilometers (simplified)
  const R = 6371; // Earth's radius in km
  const dLat = (emergencyLocation.coordinates[1] - ambulanceLocation.coordinates[1]) * Math.PI / 180;
  const dLon = (emergencyLocation.coordinates[0] - ambulanceLocation.coordinates[0]) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(ambulanceLocation.coordinates[1] * Math.PI / 180) * Math.cos(emergencyLocation.coordinates[1] * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;

  // Base speed based on emergency type
  let baseSpeed = 50; // km/h
  switch (emergencyType) {
    case 'cardiac':
    case 'accident':
      baseSpeed = 60; // Faster for critical emergencies
      break;
    case 'respiratory':
      baseSpeed = 55;
      break;
    case 'fever':
    case 'general':
      baseSpeed = 45;
      break;
    default:
      baseSpeed = 50;
  }

  // Calculate ETA in minutes
  const eta = Math.round((distance / baseSpeed) * 60);
  return Math.max(eta, 2); // Minimum 2 minutes
};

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

// Enhanced SOS emergency with multi-channel communication
router.post('/sos-enhanced', auth, async (req, res) => {
  try {
    const { location, settings, timestamp, userAgent, batteryLevel, patientId, emergencyType } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Enhanced ambulance dispatch algorithm
    console.log('🚨 Enhanced SOS Emergency Activated');
    console.log(`📊 Patient ID: ${patientId || user._id}`);
    console.log(`🏥 Emergency Type: ${emergencyType || settings.emergencyType || 'general'}`);
    console.log(`📍 Location: ${location.coordinates[1]}, ${location.coordinates[0]}`);

    // Find nearest hospital with enhanced criteria
    const nearestHospital = await Hospital.findNearby(location.coordinates, 50000).limit(1);
    
    // Enhanced ambulance search algorithm
    console.log('🔍 Searching for nearest available ambulance...');
    const availableAmbulances = await Ambulance.findNearby(location.coordinates, 50000);
    
    // Filter available ambulances and sort by distance
    const availableAmbulance = availableAmbulances
      .filter(amb => amb.status === 'available')
      .sort((a, b) => {
        // Calculate distance for sorting (simplified)
        const distA = Math.sqrt(
          Math.pow(a.location.coordinates[0] - location.coordinates[0], 2) +
          Math.pow(a.location.coordinates[1] - location.coordinates[1], 2)
        );
        const distB = Math.sqrt(
          Math.pow(b.location.coordinates[0] - location.coordinates[0], 2) +
          Math.pow(b.location.coordinates[1] - location.coordinates[1], 2)
        );
        return distA - distB;
      })
      .slice(0, 1);

    // Create emergency with enhanced info
    const emergency = new Emergency({
      userId: req.user.userId,
      type: emergencyType || settings.emergencyType || 'sos',
      severity: 'critical',
      description: `SOS Emergency - ${emergencyType || settings.emergencyType || 'general'} type with enhanced multi-channel activation`,
      location,
      emergencyContacts: user.emergencyContacts,
      assignedHospital: nearestHospital.length > 0 ? nearestHospital[0]._id : null,
      assignedAmbulance: availableAmbulance.length > 0 ? availableAmbulance[0]._id : null,
      metadata: {
        activationMethod: 'enhanced_sos',
        patientId: patientId || user._id,
        emergencyType: emergencyType || settings.emergencyType || 'general',
        settings: settings,
        timestamp: timestamp,
        userAgent: userAgent,
        batteryLevel: batteryLevel,
        channels: {
          sms: settings.enableSMS,
          call: settings.enableAutoCall,
          push: settings.enablePushNotification,
          whatsapp: settings.enableWhatsApp,
          alarm: !settings.silentMode,
          vibration: settings.enableVibration
        },
        aiDetection: settings.enableAIDetection,
        fallbackMode: settings.fallbackMode
      }
    });

    await emergency.save();

    // Add timeline entry
    await emergency.addTimelineEntry(
      'Enhanced SOS Emergency activated',
      `SOS activated with ${Object.values(settings).filter(Boolean).length} communication channels enabled`,
      'User'
    );

    // Enhanced ambulance assignment
    let assignedAmbulance = null;
    if (availableAmbulance.length > 0) {
      const ambulance = availableAmbulance[0];
      console.log(`🚑 Ambulance assigned: ${ambulance.vehicleNumber} (${ambulance.driver.name})`);
      
      await ambulance.assignToEmergency(emergency._id, nearestHospital[0]?._id);
      await emergency.updateStatus('dispatched', 'Ambulance dispatched via Enhanced SOS');
      
      // Calculate ETA based on distance and traffic
      const eta = calculateETA(ambulance.location, location, emergencyType || settings.emergencyType);
      console.log(`⏱️ Estimated arrival time: ${eta} minutes`);
      
      // Update ambulance with ETA
      ambulance.eta = eta;
      await ambulance.save();
      
      assignedAmbulance = ambulance;
      
      // Add timeline entry for ambulance assignment
      await emergency.addTimelineEntry(
        'Ambulance dispatched',
        `Ambulance ${ambulance.vehicleNumber} assigned. Driver: ${ambulance.driver.name}. ETA: ${eta} minutes`,
        'System'
      );
    } else {
      console.log('⚠️ No available ambulances found nearby');
      await emergency.addTimelineEntry(
        'No ambulance available',
        'No available ambulances found within 50km radius. Fallback mode activated.',
        'System'
      );
    }

    // Send multi-channel notifications
    await sendEnhancedSOSNotifications(user.emergencyContacts, emergency, user, settings);

    // Prepare detailed response with ambulance information
    const response = {
      message: 'Enhanced SOS Emergency activated',
      emergency: {
        id: emergency._id,
        status: emergency.status,
        type: emergency.type,
        severity: emergency.severity,
        location: emergency.location,
        assignedHospital: nearestHospital.length > 0 ? {
          id: nearestHospital[0]._id,
          name: nearestHospital[0].name,
          address: nearestHospital[0].address
        } : null,
        assignedAmbulance: assignedAmbulance ? {
          id: assignedAmbulance._id,
          vehicleNumber: assignedAmbulance.vehicleNumber,
          driver: assignedAmbulance.driver,
          eta: assignedAmbulance.eta,
          status: assignedAmbulance.status
        } : null,
        dispatchInfo: {
          ambulanceDispatched: assignedAmbulance !== null,
          hospitalBooked: nearestHospital.length > 0,
          estimatedArrival: assignedAmbulance ? assignedAmbulance.eta : null,
          emergencyType: emergencyType || settings.emergencyType || 'general',
          aiDetection: settings.enableAIDetection,
          fallbackMode: settings.fallbackMode
        },
        communicationChannels: {
          sms: settings.enableSMS,
          call: settings.enableAutoCall,
          push: settings.enablePushNotification,
          whatsapp: settings.enableWhatsApp,
          alarm: !settings.silentMode,
          vibration: settings.enableVibration
        },
        escalationTimeout: settings.escalationTimeout
      },
      ambulance: assignedAmbulance ? {
        id: assignedAmbulance._id,
        vehicleNumber: assignedAmbulance.vehicleNumber,
        driver: {
          name: assignedAmbulance.driver.name,
          phone: assignedAmbulance.driver.phone
        },
        crew: assignedAmbulance.crew,
        status: assignedAmbulance.status,
        location: assignedAmbulance.location,
        eta: assignedAmbulance.eta
      } : null
    };

    // Add ambulance dispatch information
    if (availableAmbulance.length > 0) {
      const ambulance = availableAmbulance[0];
      response.emergency.assignedAmbulance = {
        id: ambulance._id,
        vehicleNumber: ambulance.vehicleNumber,
        driver: {
          name: ambulance.driver.name,
          phone: ambulance.driver.phone
        },
        crew: ambulance.crew,
        status: ambulance.status,
        location: ambulance.location,
        estimatedArrival: emergency.estimatedArrival?.ambulance
      };
      response.emergency.dispatchInfo.ambulanceDispatched = true;
      response.emergency.dispatchInfo.estimatedArrival = emergency.estimatedArrival?.ambulance;
    }

    // Add hospital booking information
    if (nearestHospital.length > 0) {
      const hospital = nearestHospital[0];
      response.emergency.assignedHospital = {
        id: hospital._id,
        name: hospital.name,
        address: hospital.address,
        contact: hospital.contact,
        emergencyCapacity: hospital.emergencyCapacity,
        specialties: hospital.specialties,
        estimatedArrival: emergency.estimatedArrival?.hospital
      };
      response.emergency.dispatchInfo.hospitalBooked = true;
    }

    res.status(201).json(response);
  } catch (error) {
    console.error('Enhanced SOS error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Original SOS emergency (one-tap emergency) - kept for backward compatibility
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
      
      // Calculate ETA
      await emergency.calculateETA(ambulance.location, nearestHospital[0]?.location);
    }

    // Send urgent notifications
    if (user.emergencyContacts.length > 0) {
      await sendEmergencyNotification(user.emergencyContacts, emergency, user, true);
    }

    // Prepare detailed response
    const response = {
      message: 'SOS Emergency activated',
      emergency: {
        id: emergency._id,
        status: emergency.status,
        type: emergency.type,
        severity: emergency.severity,
        location: emergency.location,
        assignedHospital: null,
        assignedAmbulance: null,
        dispatchInfo: {
          ambulanceDispatched: false,
          hospitalBooked: false,
          estimatedArrival: null
        }
      }
    };

    // Add ambulance dispatch information
    if (availableAmbulance.length > 0) {
      const ambulance = availableAmbulance[0];
      response.emergency.assignedAmbulance = {
        id: ambulance._id,
        vehicleNumber: ambulance.vehicleNumber,
        driver: {
          name: ambulance.driver.name,
          phone: ambulance.driver.phone
        },
        crew: ambulance.crew,
        status: ambulance.status,
        location: ambulance.location,
        estimatedArrival: emergency.estimatedArrival?.ambulance
      };
      response.emergency.dispatchInfo.ambulanceDispatched = true;
      response.emergency.dispatchInfo.estimatedArrival = emergency.estimatedArrival?.ambulance;
    }

    // Add hospital booking information
    if (nearestHospital.length > 0) {
      const hospital = nearestHospital[0];
      response.emergency.assignedHospital = {
        id: hospital._id,
        name: hospital.name,
        address: hospital.address,
        contact: hospital.contact,
        emergencyCapacity: hospital.emergencyCapacity,
        specialties: hospital.specialties,
        estimatedArrival: emergency.estimatedArrival?.hospital
      };
      response.emergency.dispatchInfo.hospitalBooked = true;
    }

    res.status(201).json(response);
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

// Escalate emergency to emergency services
router.post('/escalate', auth, async (req, res) => {
  try {
    const { emergencyId, reason } = req.body;

    const emergency = await Emergency.findById(emergencyId)
      .populate('userId', 'firstName lastName phone emergencyContacts')
      .populate('assignedAmbulance', 'vehicleNumber driver')
      .populate('assignedHospital', 'name contact');

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId._id.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Add escalation to timeline
    await emergency.addTimelineEntry(
      'Escalated to Emergency Services',
      `Emergency escalated to Police/108 Ambulance. Reason: ${reason}`,
      'System'
    );

    // Update emergency status
    await emergency.updateStatus('escalated', 'Escalated to emergency services');

    // Send escalation notifications
    await sendEscalationNotifications(emergency, reason);

    res.json({
      message: 'Emergency escalated to emergency services',
      emergency: {
        id: emergency._id,
        status: emergency.status,
        escalatedAt: new Date().toISOString(),
        reason: reason
      }
    });
  } catch (error) {
    console.error('Escalation error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 