const express = require('express');
const jwt = require('jsonwebtoken');
const Ambulance = require('../models/Ambulance');
const User = require('../models/User');

const router = express.Router();

// Helper to create ambulance-backed user + ambulance doc
router.post('/register', async (req, res) => {
  try {
    const {
      email,
      password,
      driverName,
      driverId,
      phone,
      license,
      experience,
      vehicleNumber,
      vehicleType,
      vehicleModel,
      year,
      equipment,
      capabilities,
      serviceArea,
      operatingHours,
    } = req.body;

    if (!email || !password || !driverName || !driverId || !phone || !license || !vehicleNumber || !vehicleType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    // Create ambulance user doc (re-using User model)
    // Your User schema requires dateOfBirth + bloodType. UI does not collect them,
    // so we set safe defaults to satisfy validation.
    const user = new User({
      email,
      password,
      firstName: 'Ambulance',
      lastName: driverName,
      phone,
      userType: 'ambulance',
      dateOfBirth: req.body.dateOfBirth ? new Date(req.body.dateOfBirth) : new Date('2000-01-01'),
      bloodType: req.body.bloodType || 'O+',
      emergencyContacts: [],
    });

    await user.save();

    // Create ambulance doc
    // Your Ambulance schema requires location.coordinates.
    const ambulance = new Ambulance({
      vehicleNumber,
      vehicleType,
      equipment: (equipment || []).map((name) => ({ name })),
      capabilities: (capabilities || []).map((c) => ({ name: c })),
      driver: {
        name: driverName,
        id: driverId,
        phone,
        license,
        certifications: req.body.certifications || [],
        experience: typeof experience === 'number' ? experience : parseInt(experience) || 0,
      },
      crew: req.body.crew || [],
      location: {
        type: 'Point',
        coordinates: req.body.location?.coordinates || [0, 0],
      },
      serviceArea: req.body.serviceArea || {
        city: serviceArea?.city || '',
        state: serviceArea?.state || '',
        zipCode: serviceArea?.zipCode || '',
      },
      operatingHours: operatingHours || { start: '00:00', end: '23:59' },
    });

    await ambulance.save();

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      message: 'Ambulance registered successfully',
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        userType: 'ambulance',
      },
      ambulance: {
        id: ambulance._id,
        vehicleNumber: ambulance.vehicleNumber,
      }
    });
  } catch (err) {
    console.error('Ambulance register error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

