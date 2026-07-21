const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Hospital = require('../models/Hospital');
const User = require('../models/User');

const router = express.Router();

// Helper to create hospital-backed user + hospital document
router.post('/register', async (req, res) => {
  try {
    const {
      // account
      email,
      password,
      name,
      type,
      phone,
      emergencyPhone,
      website,
      // address
      address,
      // specialties/services
      specialties,
      emergencyServices,
      capacity,
      insurance,
    } = req.body;

    if (!email || !password || !name || !type || !phone || !emergencyPhone) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Duplicate email guard
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    // Create Mongoose user (hospital)
    // user schema requires dateOfBirth and bloodType; provide safe defaults if not supplied
    // since your UI currently does not collect these.
    // NOTE: Backend schema validation will still run; defaults avoid failures.
    const user = new User({
      email,
      password,
      firstName: 'Hospital',
      lastName: name,
      phone,
      userType: 'hospital',
      dateOfBirth: req.body.dateOfBirth ? new Date(req.body.dateOfBirth) : new Date('2000-01-01'),
      bloodType: req.body.bloodType || 'O+',
      emergencyContacts: [],
    });

    await user.save();

    // Create hospital doc
    // Ensure location.coordinates exist if your model expects it.
    // UI does not collect lat/lng. Use (0,0) to satisfy required fields.
    const location = req.body.location || {
      type: 'Point',
      coordinates: [0, 0],
    };

    const hospital = new Hospital({
      name,
      type,
      address: address || {},
      location,
      contact: {
        phone,
        emergencyPhone,
        email,
        website,
      },
      specialties: (specialties || []).map((s) => ({ name: s })),
      emergencyCapacity: capacity || { totalBeds: capacity?.totalBeds || 0, occupiedBeds: capacity?.occupiedBeds || 0 },
      emergencyServices: emergencyServices || {},
      insurance: (insurance || []).map((p) => ({ provider: p, accepted: true })),
      operatingHours: req.body.operatingHours || undefined,
      services: req.body.services || [],
      facilities: req.body.facilities || [],
    });

    await hospital.save();

    // Token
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
      message: 'Hospital registered successfully',
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        userType: 'hospital',
      },
      hospital: {
        id: hospital._id,
        name: hospital.name,
      },
    });
  } catch (err) {
    console.error('Hospital register error:', err);
    // Handle mongoose validation errors
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

