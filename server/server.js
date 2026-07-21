const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const rateLimit = require('express-rate-limit');
const http = require('http');
const socketIo = require('socket.io');
const connectDB = require('./config/database');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));


// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));


// Compression middleware
app.use(compression());

// Logging middleware
app.use(morgan('combined'));

// Static files
app.use(express.static('public'));

// Import routes
const authRoutes = require('./routes/auth');
const emergencyRoutes = require('./routes/emergency');
const hospitalRoutes = require('./routes/hospitals');
const ambulanceRoutes = require('./routes/ambulance');
const userRoutes = require('./routes/users');
const trackingRoutes = require('./routes/tracking');
const aiRoutes = require('./routes/ai');
const securityRoutes = require('./routes/security');
const hospitalRegisterRoutes = require('./routes/hospitalRegister');
const ambulanceRegisterRoutes = require('./routes/ambulanceRegister');


// API routes
app.use('/api/auth', authRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/ambulance', ambulanceRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/hospitals', hospitalRegisterRoutes);
app.use('/api/ambulance', ambulanceRegisterRoutes);


// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Care Circle API'
  });
});

// Real-time emergency tracking
const activeEmergencies = new Map();
const liveTrackingSessions = new Map();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Join emergency room
  socket.on('join-emergency', (emergencyId) => {
    socket.join(`emergency-${emergencyId}`);
    console.log(`Client ${socket.id} joined emergency ${emergencyId}`);
    
    // Send current tracking data if available
    const trackingData = activeEmergencies.get(emergencyId);
    if (trackingData) {
      socket.emit('tracking-data', trackingData);
    }
  });

  // Start live tracking session
  socket.on('start-live-tracking', (data) => {
    const { emergencyId, userId } = data;
    liveTrackingSessions.set(emergencyId, {
      userId,
      socketId: socket.id,
      startTime: new Date(),
      active: true
    });
    
    socket.join(`live-tracking-${emergencyId}`);
    console.log(`Live tracking started for emergency ${emergencyId}`);
    
    socket.emit('live-tracking-started', {
      emergencyId,
      timestamp: new Date()
    });
  });

  // Stop live tracking session
  socket.on('stop-live-tracking', (data) => {
    const { emergencyId } = data;
    liveTrackingSessions.delete(emergencyId);
    socket.leave(`live-tracking-${emergencyId}`);
    
    console.log(`Live tracking stopped for emergency ${emergencyId}`);
    socket.emit('live-tracking-stopped', {
      emergencyId,
      timestamp: new Date()
    });
  });

  // Update emergency location
  socket.on('update-location', (data) => {
    const { emergencyId, location } = data;
    activeEmergencies.set(emergencyId, {
      ...activeEmergencies.get(emergencyId),
      location,
      lastUpdated: new Date()
    });
    
    io.to(`emergency-${emergencyId}`).emit('location-updated', {
      emergencyId,
      location,
      timestamp: new Date()
    });
  });

  // Ambulance location update (from ambulance driver)
  socket.on('ambulance-location-update', (data) => {
    const { emergencyId, ambulanceId, location, speed, heading } = data;
    
    // Update active emergency data
    const emergencyData = activeEmergencies.get(emergencyId) || {};
    emergencyData.ambulanceLocation = {
      coordinates: location,
      speed,
      heading,
      timestamp: new Date()
    };
    activeEmergencies.set(emergencyId, emergencyData);
    
    // Broadcast to all clients tracking this emergency
    io.to(`emergency-${emergencyId}`).emit('ambulance-location-update', {
      emergencyId,
      ambulanceId,
      location,
      speed,
      heading,
      timestamp: new Date()
    });
  });

  // Emergency status updates
  socket.on('emergency-status', (data) => {
    const { emergencyId, status, eta } = data;
    io.to(`emergency-${emergencyId}`).emit('status-updated', {
      emergencyId,
      status,
      eta,
      timestamp: new Date()
    });
  });

  // Request live tracking data
  socket.on('request-live-data', (data) => {
    const { emergencyId } = data;
    const trackingData = activeEmergencies.get(emergencyId);
    
    if (trackingData) {
      socket.emit('live-tracking-data', {
        emergencyId,
        data: trackingData,
        timestamp: new Date()
      });
    }
  });

  // Disconnect handling
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    
    // Clean up live tracking sessions
    for (const [emergencyId, session] of liveTrackingSessions.entries()) {
      if (session.socketId === socket.id) {
        liveTrackingSessions.delete(emergencyId);
        console.log(`Cleaned up live tracking session for emergency ${emergencyId}`);
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`🚑 Care Circle API Server running on port ${PORT}`);
    console.log(`📡 Real-time features enabled`);
    console.log(`🔒 Security middleware active`);
    console.log(`📊 Database connected`);
  });
});

module.exports = { app, io, activeEmergencies }; 