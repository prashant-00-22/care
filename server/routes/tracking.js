const express = require('express');
const Emergency = require('../models/Emergency');
const Ambulance = require('../models/Ambulance');
const auth = require('../middleware/auth');

const router = express.Router();

// Get emergency tracking info
router.get('/emergency/:emergencyId', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.emergencyId)
      .populate('assignedHospital', 'name address location')
      .populate('assignedAmbulance', 'vehicleNumber driver crew location status');

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const trackingInfo = {
      emergency: {
        id: emergency._id,
        type: emergency.type,
        severity: emergency.severity,
        status: emergency.status,
        location: emergency.location,
        description: emergency.description,
        createdAt: emergency.createdAt
      },
      hospital: emergency.assignedHospital ? {
        id: emergency.assignedHospital._id,
        name: emergency.assignedHospital.name,
        address: emergency.assignedHospital.address,
        location: emergency.assignedHospital.location
      } : null,
      ambulance: emergency.assignedAmbulance ? {
        id: emergency.assignedAmbulance._id,
        vehicleNumber: emergency.assignedAmbulance.vehicleNumber,
        driver: emergency.assignedAmbulance.driver,
        crew: emergency.assignedAmbulance.crew,
        location: emergency.assignedAmbulance.location,
        status: emergency.assignedAmbulance.status
      } : null,
      timeline: emergency.timeline,
      estimatedArrival: emergency.estimatedArrival,
      actualArrival: emergency.actualArrival
    };

    res.json(trackingInfo);
  } catch (error) {
    console.error('Get emergency tracking error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update emergency location
router.put('/emergency/:emergencyId/location', auth, async (req, res) => {
  try {
    const { coordinates, address } = req.body;

    const emergency = await Emergency.findById(req.params.emergencyId);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    emergency.location.coordinates = coordinates;
    if (address) {
      emergency.location.address = address;
    }

    await emergency.save();

    res.json({
      message: 'Emergency location updated',
      location: emergency.location
    });
  } catch (error) {
    console.error('Update emergency location error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ambulance tracking
router.get('/ambulance/:ambulanceId', auth, async (req, res) => {
  try {
    const ambulance = await Ambulance.findById(req.params.ambulanceId)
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
        crew: ambulance.crew,
        vehicleType: ambulance.vehicleType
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

// Update ambulance location (for ambulance drivers)
router.put('/ambulance/:ambulanceId/location', auth, async (req, res) => {
  try {
    const { 
      coordinates, 
      speed, 
      heading, 
      timestamp, 
      batteryLevel, 
      isCharging, 
      networkType 
    } = req.body;

    const ambulance = await Ambulance.findById(req.params.ambulanceId);
    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    // Store location history for live trace
    if (!ambulance.locationHistory) {
      ambulance.locationHistory = [];
    }

    // Create location history entry with enhanced data
    const locationEntry = {
      coordinates: coordinates,
      timestamp: timestamp || new Date(),
      speed: speed || 0,
      heading: heading || 0,
      deviceInfo: {}
    };

    // Add device information if available
    if (batteryLevel !== undefined) {
      locationEntry.deviceInfo.batteryLevel = batteryLevel;
    }
    
    if (isCharging !== undefined) {
      locationEntry.deviceInfo.isCharging = isCharging;
    }
    
    if (networkType) {
      locationEntry.deviceInfo.networkType = networkType;
    }

    // Add current location to history
    ambulance.locationHistory.push(locationEntry);

    // Keep only last 100 location points to prevent excessive data
    if (ambulance.locationHistory.length > 100) {
      ambulance.locationHistory = ambulance.locationHistory.slice(-100);
    }

    await ambulance.updateLocation(coordinates);

    // Emit real-time update via socket with enhanced data
    const { io } = require('../server');
    if (io && ambulance.currentEmergency) {
      io.to(`emergency-${ambulance.currentEmergency}`).emit('ambulance-location-update', {
        ambulanceId: ambulance._id,
        location: coordinates,
        speed: speed,
        heading: heading,
        timestamp: timestamp || new Date(),
        deviceInfo: {
          batteryLevel,
          isCharging,
          networkType
        }
      });
    }

    // Also emit to ambulance-specific room for direct tracking
    if (io) {
      io.to(`ambulance-${ambulance._id}`).emit('location-update', {
        ambulanceId: ambulance._id,
        location: coordinates,
        speed: speed,
        heading: heading,
        timestamp: timestamp || new Date(),
        deviceInfo: {
          batteryLevel,
          isCharging,
          networkType
        }
      });
    }

    res.json({
      message: 'Ambulance location updated',
      location: ambulance.location,
      locationHistory: ambulance.locationHistory.slice(-10) // Return last 10 points
    });
  } catch (error) {
    console.error('Update ambulance location error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get real-time status updates
router.get('/status/:emergencyId', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.emergencyId)
      .populate('assignedAmbulance', 'status location driver')
      .populate('assignedHospital', 'name');

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const statusInfo = {
      emergencyStatus: emergency.status,
      ambulanceStatus: emergency.assignedAmbulance?.status || 'Not assigned',
      ambulanceLocation: emergency.assignedAmbulance?.location || null,
      driver: emergency.assignedAmbulance?.driver || null,
      hospital: emergency.assignedHospital?.name || 'Not assigned',
      timeline: emergency.timeline.slice(-5), // Last 5 entries
      lastUpdated: emergency.updatedAt
    };

    res.json(statusInfo);
  } catch (error) {
    console.error('Get status updates error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get estimated arrival times
router.get('/eta/:emergencyId', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.emergencyId)
      .populate('assignedAmbulance', 'location status')
      .populate('assignedHospital', 'location');

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Calculate estimated arrival times
    let ambulanceETA = null;
    let hospitalETA = null;

    if (emergency.assignedAmbulance && emergency.assignedAmbulance.location) {
      // Simple calculation - in real app, use Google Maps API or similar
      const distance = calculateDistance(
        emergency.location.coordinates,
        emergency.assignedAmbulance.location.coordinates
      );
      ambulanceETA = Math.ceil(distance / 1000 * 2); // Rough estimate: 2 min per km
    }

    if (emergency.assignedHospital && emergency.assignedHospital.location) {
      const distance = calculateDistance(
        emergency.location.coordinates,
        emergency.assignedHospital.location.coordinates
      );
      hospitalETA = Math.ceil(distance / 1000 * 3); // Rough estimate: 3 min per km
    }

    res.json({
      ambulanceETA,
      hospitalETA,
      emergencyLocation: emergency.location,
      ambulanceLocation: emergency.assignedAmbulance?.location || null,
      hospitalLocation: emergency.assignedHospital?.location || null
    });
  } catch (error) {
    console.error('Get ETA error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get live tracking data with location history
router.get('/live/:emergencyId', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.emergencyId)
      .populate('assignedAmbulance', 'vehicleNumber driver location locationHistory status')
      .populate('assignedHospital', 'name address location');

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const liveTrackingData = {
      emergency: {
        id: emergency._id,
        status: emergency.status,
        location: emergency.location,
        type: emergency.type,
        severity: emergency.severity
      },
      ambulance: emergency.assignedAmbulance ? {
        id: emergency.assignedAmbulance._id,
        vehicleNumber: emergency.assignedAmbulance.vehicleNumber,
        driver: emergency.assignedAmbulance.driver,
        currentLocation: emergency.assignedAmbulance.location,
        status: emergency.assignedAmbulance.status,
        locationHistory: emergency.assignedAmbulance.locationHistory || []
      } : null,
      hospital: emergency.assignedHospital ? {
        id: emergency.assignedHospital._id,
        name: emergency.assignedHospital.name,
        location: emergency.assignedHospital.location
      } : null,
      lastUpdated: new Date()
    };

    res.json(liveTrackingData);
  } catch (error) {
    console.error('Get live tracking error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ambulance trace (movement history)
router.get('/trace/:ambulanceId', auth, async (req, res) => {
  try {
    const { startTime, endTime, limit = 50 } = req.query;
    
    const ambulance = await Ambulance.findById(req.params.ambulanceId);
    if (!ambulance) {
      return res.status(404).json({ error: 'Ambulance not found' });
    }

    let locationHistory = ambulance.locationHistory || [];
    
    // Filter by time range if provided
    if (startTime || endTime) {
      locationHistory = locationHistory.filter(point => {
        const pointTime = new Date(point.timestamp);
        if (startTime && pointTime < new Date(startTime)) return false;
        if (endTime && pointTime > new Date(endTime)) return false;
        return true;
      });
    }

    // Limit results
    locationHistory = locationHistory.slice(-limit);

    res.json({
      ambulanceId: ambulance._id,
      vehicleNumber: ambulance.vehicleNumber,
      trace: locationHistory,
      totalPoints: locationHistory.length,
      timeRange: {
        start: startTime,
        end: endTime
      }
    });
  } catch (error) {
    console.error('Get ambulance trace error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Start live tracking session
router.post('/live/start/:emergencyId', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.emergencyId);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Add timeline entry for live tracking start
    await emergency.addTimelineEntry(
      'Live tracking started',
      'Real-time location tracking activated',
      'System'
    );

    res.json({
      message: 'Live tracking started',
      emergencyId: emergency._id,
      trackingActive: true,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Start live tracking error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Stop live tracking session
router.post('/live/stop/:emergencyId', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.emergencyId);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }

    // Check if user owns this emergency
    if (emergency.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Add timeline entry for live tracking stop
    await emergency.addTimelineEntry(
      'Live tracking stopped',
      'Real-time location tracking deactivated',
      'System'
    );

    res.json({
      message: 'Live tracking stopped',
      emergencyId: emergency._id,
      trackingActive: false,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Stop live tracking error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Helper function to calculate distance between two points
function calculateDistance(coord1, coord2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (coord2[1] - coord1[1]) * Math.PI / 180;
  const dLon = (coord2[0] - coord1[0]) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(coord1[1] * Math.PI / 180) * Math.cos(coord2[1] * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

module.exports = router;