const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const emergencyContactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  relationship: {
    type: String,
    required: true,
    trim: true
  },
  isPrimary: {
    type: Boolean,
    default: false
  }
});

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  userType: {
    type: String,
    enum: ['patient', 'hospital', 'ambulance', 'admin'],
    default: 'patient'
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  bloodType: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true
  },
  emergencyContacts: [emergencyContactSchema],
  medicalConditions: [{
    condition: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    medications: [String]
  }],
  allergies: [{
    allergen: String,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      default: 'moderate'
    }
  }],
  insurance: {
    provider: String,
    policyNumber: String,
    groupNumber: String
  },
  preferences: {
    preferredHospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital'
    },
    language: {
      type: String,
      default: 'en'
    },
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: true },
      push: { type: Boolean, default: true }
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  },
  securitySettings: {
    encryption: {
      enabled: { type: Boolean, default: false },
      algorithm: { type: String, default: 'AES-256-GCM' },
      keySize: { type: Number, default: 256 },
      key: String,
      lastUpdated: Date
    },
    blockchain: {
      enabled: { type: Boolean, default: false },
      network: { type: String, default: 'Ethereum' },
      consensus: { type: String, default: 'Proof of Authority' },
      lastUpdated: Date
    },
    hipaa: {
      enabled: { type: Boolean, default: false },
      compliance: { type: String, default: '100%' },
      lastAudit: Date
    },
    privacy: {
      enabled: { type: Boolean, default: false },
      anonymization: { type: Boolean, default: false },
      consent: { type: Boolean, default: false },
      lastUpdated: Date
    },
    biometric: {
      enabled: { type: Boolean, default: false },
      type: { type: String, enum: ['fingerprint', 'facial', 'iris', 'voice', 'behavioral'] },
      data: String, // Hashed biometric data
      lastUpdated: Date
    },
    aiThreatDetection: {
      enabled: { type: Boolean, default: false },
      sensitivity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
      autoResponse: { type: Boolean, default: true },
      lastUpdated: Date
    }
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Get full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtual fields are serialized
userSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.password;
    return ret;
  }
});

module.exports = mongoose.model('User', userSchema); 