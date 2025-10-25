const express = require('express');
const User = require('../models/User');
const Emergency = require('../models/Emergency');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select('-password')
      .populate('preferences.preferredHospital', 'name address');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      bloodType,
      emergencyContacts,
      medicalConditions,
      allergies,
      insurance,
      preferences
    } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (phone) user.phone = phone;
    if (bloodType) user.bloodType = bloodType;
    if (emergencyContacts) user.emergencyContacts = emergencyContacts;
    if (medicalConditions) user.medicalConditions = medicalConditions;
    if (allergies) user.allergies = allergies;
    if (insurance) user.insurance = insurance;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        bloodType: user.bloodType,
        emergencyContacts: user.emergencyContacts,
        medicalConditions: user.medicalConditions,
        allergies: user.allergies,
        insurance: user.insurance,
        preferences: user.preferences
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add emergency contact
router.post('/emergency-contacts', auth, async (req, res) => {
  try {
    const { name, phone, relationship, isPrimary = false } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // If this is primary contact, unset other primary contacts
    if (isPrimary) {
      user.emergencyContacts.forEach(contact => {
        contact.isPrimary = false;
      });
    }

    user.emergencyContacts.push({
      name,
      phone,
      relationship,
      isPrimary
    });

    await user.save();

    res.json({
      message: 'Emergency contact added successfully',
      contact: user.emergencyContacts[user.emergencyContacts.length - 1]
    });
  } catch (error) {
    console.error('Add emergency contact error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update emergency contact
router.put('/emergency-contacts/:contactId', auth, async (req, res) => {
  try {
    const { name, phone, relationship, isPrimary } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const contact = user.emergencyContacts.id(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ error: 'Emergency contact not found' });
    }

    if (name) contact.name = name;
    if (phone) contact.phone = phone;
    if (relationship) contact.relationship = relationship;
    if (typeof isPrimary === 'boolean') {
      if (isPrimary) {
        user.emergencyContacts.forEach(c => c.isPrimary = false);
      }
      contact.isPrimary = isPrimary;
    }

    await user.save();

    res.json({
      message: 'Emergency contact updated successfully',
      contact
    });
  } catch (error) {
    console.error('Update emergency contact error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete emergency contact
router.delete('/emergency-contacts/:contactId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const contact = user.emergencyContacts.id(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ error: 'Emergency contact not found' });
    }

    contact.remove();
    await user.save();

    res.json({ message: 'Emergency contact deleted successfully' });
  } catch (error) {
    console.error('Delete emergency contact error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's emergency history
router.get('/emergency-history', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const emergencies = await Emergency.find({ userId: req.user.userId })
      .populate('assignedHospital', 'name address')
      .populate('assignedAmbulance', 'vehicleNumber driver')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Emergency.countDocuments({ userId: req.user.userId });

    res.json({
      emergencies,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get emergency history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user preferences
router.put('/preferences', auth, async (req, res) => {
  try {
    const { preferredHospital, language, notifications } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (preferredHospital) user.preferences.preferredHospital = preferredHospital;
    if (language) user.preferences.language = language;
    if (notifications) user.preferences.notifications = { ...user.preferences.notifications, ...notifications };

    await user.save();

    res.json({
      message: 'Preferences updated successfully',
      preferences: user.preferences
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user statistics
router.get('/statistics', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const totalEmergencies = await Emergency.countDocuments({ userId: req.user.userId });
    const activeEmergencies = await Emergency.countDocuments({ 
      userId: req.user.userId, 
      isActive: true 
    });
    const completedEmergencies = await Emergency.countDocuments({ 
      userId: req.user.userId, 
      status: 'completed' 
    });

    const lastEmergency = await Emergency.findOne({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .select('createdAt type severity');

    const statistics = {
      totalEmergencies,
      activeEmergencies,
      completedEmergencies,
      emergencyContacts: user.emergencyContacts.length,
      lastEmergency: lastEmergency ? {
        date: lastEmergency.createdAt,
        type: lastEmergency.type,
        severity: lastEmergency.severity
      } : null,
      memberSince: user.createdAt
    };

    res.json(statistics);
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Deactivate account
router.put('/deactivate', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.isActive = false;
    await user.save();

    res.json({ message: 'Account deactivated successfully' });
  } catch (error) {
    console.error('Deactivate account error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update SOS settings
router.put('/sos-settings', auth, async (req, res) => {
  try {
    const { sosSettings } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user's SOS settings
    if (!user.preferences) {
      user.preferences = {};
    }
    user.preferences.sosSettings = sosSettings;

    await user.save();

    res.json({
      message: 'SOS settings updated successfully',
      sosSettings: user.preferences.sosSettings
    });
  } catch (error) {
    console.error('Update SOS settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 