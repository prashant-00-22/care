const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['medical', 'trauma', 'cardiac', 'stroke', 'respiratory', 'pediatric', 'other'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    }
  },
  status: {
    type: String,
    enum: ['active', 'dispatched', 'en-route', 'arrived', 'completed', 'cancelled'],
    default: 'active'
  },
  assignedHospital: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hospital'
  },
  assignedAmbulance: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ambulance'
  },
  estimatedArrival: {
    ambulance: Date,
    hospital: Date
  },
  actualArrival: {
    ambulance: Date,
    hospital: Date
  },
  symptoms: [{
    symptom: String,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      default: 'moderate'
    }
  }],
  vitalSigns: {
    bloodPressure: String,
    heartRate: Number,
    temperature: Number,
    oxygenSaturation: Number,
    respiratoryRate: Number
  },
  medicalHistory: {
    conditions: [String],
    medications: [String],
    allergies: [String],
    lastMeal: Date
  },
  emergencyContacts: [{
    name: String,
    phone: String,
    relationship: String,
    notified: {
      type: Boolean,
      default: false
    },
    notifiedAt: Date
  }],
  responders: [{
    type: {
      type: String,
      enum: ['paramedic', 'firefighter', 'police', 'doctor', 'nurse'],
      required: true
    },
    name: String,
    id: String,
    assignedAt: Date,
    arrivedAt: Date
  }],
  timeline: [{
    action: {
      type: String,
      required: true
    },
    description: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    performedBy: {
      type: String,
      required: true
    }
  }],
  notes: [{
    content: String,
    author: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  outcome: {
    disposition: {
      type: String,
      enum: ['discharged', 'admitted', 'transferred', 'deceased', 'other'],
      default: 'discharged'
    },
    diagnosis: String,
    treatment: String,
    followUp: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  resolvedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for geospatial queries
emergencySchema.index({ location: '2dsphere' });

// Index for status queries
emergencySchema.index({ status: 1, isActive: 1 });

// Virtual for duration
emergencySchema.virtual('duration').get(function() {
  if (!this.resolvedAt) return null;
  return this.resolvedAt - this.createdAt;
});

// Virtual for isResolved
emergencySchema.virtual('isResolved').get(function() {
  return this.status === 'completed' || this.status === 'cancelled';
});

// Method to add timeline entry
emergencySchema.methods.addTimelineEntry = function(action, description, performedBy) {
  this.timeline.push({
    action,
    description,
    performedBy,
    timestamp: new Date()
  });
  this.updatedAt = new Date();
  return this.save();
};

// Method to update status
emergencySchema.methods.updateStatus = function(newStatus, description = '') {
  this.status = newStatus;
  this.addTimelineEntry(`Status changed to ${newStatus}`, description, 'System');
  
  if (newStatus === 'completed' || newStatus === 'cancelled') {
    this.resolvedAt = new Date();
    this.isActive = false;
  }
  
  return this.save();
};

// Method to calculate estimated arrival times
emergencySchema.methods.calculateETA = function(ambulanceLocation, hospitalLocation) {
  const now = new Date();
  
  // Simple ETA calculation based on distance (rough estimate)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  if (ambulanceLocation && this.location.coordinates) {
    const distance = calculateDistance(
      ambulanceLocation.coordinates[1], // lat
      ambulanceLocation.coordinates[0], // lng
      this.location.coordinates[1],     // lat
      this.location.coordinates[0]      // lng
    );
    
    // Assume average speed of 60 km/h for ambulance
    const etaMinutes = Math.round((distance / 60) * 60);
    this.estimatedArrival.ambulance = new Date(now.getTime() + etaMinutes * 60000);
  }

  if (hospitalLocation && this.location.coordinates) {
    const distance = calculateDistance(
      this.location.coordinates[1],     // lat
      this.location.coordinates[0],     // lng
      hospitalLocation.coordinates[1],  // lat
      hospitalLocation.coordinates[0]   // lng
    );
    
    // Assume average speed of 50 km/h for transport to hospital
    const etaMinutes = Math.round((distance / 50) * 60);
    this.estimatedArrival.hospital = new Date(now.getTime() + etaMinutes * 60000);
  }

  return this.save();
};

// Method to assign responders
emergencySchema.methods.assignResponder = function(type, name, id) {
  this.responders.push({
    type,
    name,
    id,
    assignedAt: new Date()
  });
  this.addTimelineEntry(`Assigned ${type}`, `${name} (${id}) assigned`, 'System');
  return this.save();
};

// Static method to find active emergencies
emergencySchema.statics.findActive = function() {
  return this.find({ isActive: true, status: { $ne: 'completed' } })
    .populate('userId', 'firstName lastName phone')
    .populate('assignedHospital', 'name address contact')
    .populate('assignedAmbulance', 'vehicleNumber driverName')
    .sort({ createdAt: -1 });
};

// Static method to find nearby emergencies
emergencySchema.statics.findNearby = function(coordinates, maxDistance = 50000) {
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
  }).sort({ createdAt: -1 });
};

// Ensure virtual fields are serialized
emergencySchema.set('toJSON', {
  virtuals: true
});

module.exports = mongoose.model('Emergency', emergencySchema); 