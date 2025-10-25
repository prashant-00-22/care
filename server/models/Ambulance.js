const mongoose = require('mongoose');

const ambulanceSchema = new mongoose.Schema({
  vehicleNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  vehicleType: {
    type: String,
    enum: ['basic', 'advanced', 'critical-care', 'neonatal', 'air'],
    required: true
  },
  equipment: [{
    name: String,
    available: {
      type: Boolean,
      default: true
    },
    lastChecked: Date
  }],
  driver: {
    name: {
      type: String,
      required: true
    },
    id: {
      type: String,
      required: true,
      unique: true
    },
    phone: {
      type: String,
      required: true
    },
    license: String,
    certifications: [String],
    experience: Number // in years
  },
  crew: [{
    name: String,
    role: {
      type: String,
      enum: ['paramedic', 'emt', 'nurse', 'doctor'],
      required: true
    },
    id: String,
    phone: String,
    certifications: [String]
  }],
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere'
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  locationHistory: [{
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    speed: {
      type: Number,
      default: 0
    },
    heading: {
      type: Number,
      default: 0
    },
    deviceInfo: {
      batteryLevel: {
        type: Number,
        min: 0,
        max: 100
      },
      isCharging: {
        type: Boolean
      },
      networkType: {
        type: String,
        enum: ['unknown', '2g', '3g', '4g', '5g', 'wifi']
      }
    }
  }],
  status: {
    type: String,
    enum: ['available', 'dispatched', 'en-route', 'on-scene', 'transporting', 'at-hospital', 'returning', 'maintenance', 'offline'],
    default: 'available'
  },
  currentEmergency: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Emergency'
  },
  assignedHospital: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hospital'
  },
  operatingHours: {
    start: {
      type: String,
      default: '00:00'
    },
    end: {
      type: String,
      default: '23:59'
    }
  },
  serviceArea: {
    type: {
      type: String,
      enum: ['Polygon'],
      default: 'Polygon'
    },
    coordinates: [[[Number]]] // Array of coordinate arrays
  },
  capabilities: [{
    name: String,
    available: {
      type: Boolean,
      default: true
    },
    description: String
  }],
  insurance: {
    provider: String,
    policyNumber: String,
    expiryDate: Date
  },
  maintenance: {
    lastService: Date,
    nextService: Date,
    mileage: Number,
    fuelLevel: {
      type: Number,
      min: 0,
      max: 100,
      default: 100
    }
  },
  performance: {
    totalCalls: {
      type: Number,
      default: 0
    },
    averageResponseTime: Number, // in minutes
    averageTransportTime: Number, // in minutes
    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
      },
      count: {
        type: Number,
        default: 0
      }
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for geospatial queries
ambulanceSchema.index({ location: '2dsphere' });

// Index for status queries
ambulanceSchema.index({ status: 1, isActive: 1 });

// Virtual for full crew info
ambulanceSchema.virtual('fullCrew').get(function() {
  return [this.driver, ...this.crew];
});

// Virtual for isAvailable
ambulanceSchema.virtual('isAvailable').get(function() {
  return this.status === 'available' && this.isActive;
});

// Method to update location
ambulanceSchema.methods.updateLocation = function(coordinates) {
  this.location.coordinates = coordinates;
  this.location.lastUpdated = new Date();
  this.lastUpdated = new Date();
  return this.save();
};

// Method to update status
ambulanceSchema.methods.updateStatus = function(newStatus, emergencyId = null) {
  this.status = newStatus;
  if (emergencyId) {
    this.currentEmergency = emergencyId;
  }
  this.lastUpdated = new Date();
  return this.save();
};

// Method to assign to emergency
ambulanceSchema.methods.assignToEmergency = function(emergencyId, hospitalId) {
  this.currentEmergency = emergencyId;
  this.assignedHospital = hospitalId;
  this.status = 'dispatched';
  this.lastUpdated = new Date();
  return this.save();
};

// Method to complete assignment
ambulanceSchema.methods.completeAssignment = function() {
  this.currentEmergency = null;
  this.assignedHospital = null;
  this.status = 'available';
  this.lastUpdated = new Date();
  return this.save();
};

// Static method to find available ambulances
ambulanceSchema.statics.findAvailable = function() {
  return this.find({ 
    status: 'available', 
    isActive: true 
  }).sort({ 'performance.averageResponseTime': 1 });
};

// Static method to find nearby ambulances
ambulanceSchema.statics.findNearby = function(coordinates, maxDistance = 50000) {
  return this.find({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates
        },
        $maxDistance: maxDistance
      }
    },
    status: 'available',
    isActive: true
  }).sort({ 'location.coordinates': 1 });
};

// Static method to find ambulances by capability
ambulanceSchema.statics.findByCapability = function(capability) {
  return this.find({
    'capabilities.name': capability,
    'capabilities.available': true,
    status: 'available',
    isActive: true
  });
};

// Ensure virtual fields are serialized
ambulanceSchema.set('toJSON', {
  virtuals: true
});

module.exports = mongoose.model('Ambulance', ambulanceSchema);