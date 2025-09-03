const mongoose = require('mongoose');

const specialtySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  available: {
    type: Boolean,
    default: true
  },
  waitTime: {
    type: Number, // in minutes
    default: 0
  }
});

const emergencyCapacitySchema = new mongoose.Schema({
  totalBeds: {
    type: Number,
    required: true
  },
  occupiedBeds: {
    type: Number,
    default: 0
  },
  availableBeds: {
    type: Number,
    default: function() {
      return this.totalBeds - this.occupiedBeds;
    }
  },
  waitTime: {
    type: Number, // in minutes
    default: 0
  }
});

const hospitalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['public', 'private', 'specialized', 'trauma-center'],
    required: true
  },
  address: {
    street: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    zipCode: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true,
      default: 'USA'
    }
  },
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
    }
  },
  contact: {
    phone: {
      type: String,
      required: true
    },
    emergencyPhone: {
      type: String,
      required: true
    },
    email: String,
    website: String
  },
  specialties: [specialtySchema],
  emergencyCapacity: emergencyCapacitySchema,
  services: [{
    name: String,
    available: {
      type: Boolean,
      default: true
    },
    description: String
  }],
  facilities: [{
    name: String,
    available: {
      type: Boolean,
      default: true
    },
    description: String
  }],
  operatingHours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  emergencyServices: {
    traumaCenter: {
      type: Boolean,
      default: false
    },
    strokeCenter: {
      type: Boolean,
      default: false
    },
    cardiacCenter: {
      type: Boolean,
      default: false
    },
    burnUnit: {
      type: Boolean,
      default: false
    },
    pediatricEmergency: {
      type: Boolean,
      default: false
    }
  },
  insurance: [{
    provider: String,
    accepted: {
      type: Boolean,
      default: true
    }
  }],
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
hospitalSchema.index({ location: '2dsphere' });

// Virtual for full address
hospitalSchema.virtual('fullAddress').get(function() {
  const addr = this.address;
  return `${addr.street}, ${addr.city}, ${addr.state} ${addr.zipCode}`;
});

// Virtual for capacity percentage
hospitalSchema.virtual('capacityPercentage').get(function() {
  if (!this.emergencyCapacity.totalBeds) return 0;
  return Math.round((this.emergencyCapacity.occupiedBeds / this.emergencyCapacity.totalBeds) * 100);
});

// Method to update capacity
hospitalSchema.methods.updateCapacity = function(occupiedBeds) {
  this.emergencyCapacity.occupiedBeds = occupiedBeds;
  this.emergencyCapacity.availableBeds = this.emergencyCapacity.totalBeds - occupiedBeds;
  this.lastUpdated = new Date();
  return this.save();
};

// Static method to find nearby hospitals
hospitalSchema.statics.findNearby = function(coordinates, maxDistance = 50000) {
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
    isActive: true
  }).sort({ 'location.coordinates': 1 });
};

// Ensure virtual fields are serialized
hospitalSchema.set('toJSON', {
  virtuals: true
});

module.exports = mongoose.model('Hospital', hospitalSchema); 