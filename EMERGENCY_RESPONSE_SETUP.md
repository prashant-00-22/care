# Emergency Response Feature Setup Guide

## ✅ What Has Been Fixed

### 1. Location Coordinate Format Issue
- **Problem**: Frontend was sending coordinates as `[latitude, longitude]` but backend expected `[longitude, latitude]`
- **Fix**: Updated `src/pages/Emergency.tsx` to send coordinates in the correct format
- **File**: `src/pages/Emergency.tsx` line 37

### 2. Emergency Route Handler
- **Status**: ✅ Already properly implemented
- **File**: `server/routes/emergency.js`
- **Endpoints**:
  - `POST /api/emergency/sos` - One-tap emergency activation
  - `POST /api/emergency/` - Full emergency creation
  - `GET /api/emergency/:id` - Get emergency details
  - `GET /api/emergency/user/active` - Get user's active emergencies

### 3. Database Models
- **Status**: ✅ All models are properly defined
- **Files**: 
  - `server/models/Emergency.js` - Emergency data structure
  - `server/models/Ambulance.js` - Ambulance data structure
  - `server/models/Hospital.js` - Hospital data structure
  - `server/models/User.js` - User data structure

### 4. Sample Data
- **Created**: `server/seedData.js` - Script to populate database with test data
- **Includes**: 2 ambulances, 2 hospitals, 1 test user
- **Location**: San Francisco area for realistic testing

### 5. Notification Service
- **Status**: ✅ Properly implemented
- **File**: `server/services/notificationService.js`
- **Features**: SMS, Email, Emergency contact notifications

### 6. Real-time Features
- **Status**: ✅ Socket.IO integration working
- **File**: `server/server.js` lines 78-206
- **Features**: Live tracking, location updates, status updates

## 🚀 How to Test the Emergency Response Feature

### Prerequisites
1. **MongoDB**: Install and start MongoDB locally
2. **Node.js**: Ensure Node.js is installed
3. **Dependencies**: Run `npm install` in both root and server directories

### Step 1: Start the Backend Server
```bash
cd server
npm start
```
The server should start on `http://localhost:5000`

### Step 2: Start the Frontend Application
```bash
# In a new terminal
npm start
```
The frontend should start on `http://localhost:3000`

### Step 3: Seed the Database (Optional)
```bash
cd server
node seedData.js
```
This will populate the database with sample ambulances and hospitals.

### Step 4: Test the Emergency Response
1. Open `http://localhost:3000`
2. Register a new account or login
3. Navigate to the Emergency page (`/emergency`)
4. Allow location access when prompted
5. Click "Activate Emergency Response" button
6. You should be redirected to the tracking page with real-time updates

## 🧪 Testing Script
A test script has been created: `test-emergency-response.js`

Run it to test the API endpoints:
```bash
node test-emergency-response.js
```

## 📱 Frontend Features

### Emergency Page (`/emergency`)
- **Location Detection**: Automatically gets user's current location
- **One-Tap Activation**: Single button to activate emergency response
- **Real-time Status**: Shows current status and updates
- **Service Cards**: Displays ambulance, hospital, and contact status

### Tracking Page (`/tracking/:emergencyId`)
- **Live Map**: Real-time map showing ambulance location
- **Movement Trace**: Visual trail of ambulance movement
- **Timeline**: Complete history of emergency response
- **Contact Options**: Call or message the ambulance driver

## 🔧 Configuration

### Environment Variables
Create `server/.env` file with:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/care-circle
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:3000
```

### Optional Services
- **Twilio**: For SMS notifications
- **Email**: For email notifications
- **Google Maps**: For enhanced location services

## 🐛 Troubleshooting

### Common Issues

1. **"Failed to activate emergency"**
   - Check if server is running on port 5000
   - Verify database connection
   - Check browser console for errors

2. **Location not detected**
   - Ensure location services are enabled
   - Check browser permissions
   - Try refreshing the page

3. **Database connection errors**
   - Make sure MongoDB is running
   - Check MONGODB_URI in environment variables
   - Verify database name and credentials

4. **No ambulances/hospitals found**
   - Run the seed script: `node server/seedData.js`
   - Check if sample data was inserted correctly

## 📊 API Endpoints

### Emergency Endpoints
- `POST /api/emergency/sos` - Activate SOS emergency
- `GET /api/emergency/:id` - Get emergency details
- `GET /api/emergency/user/active` - Get user's active emergencies
- `PUT /api/emergency/:id/status` - Update emergency status
- `PUT /api/emergency/:id/cancel` - Cancel emergency

### Tracking Endpoints
- `GET /api/tracking/emergency/:id` - Get tracking data
- `GET /api/tracking/live/:id` - Get live tracking data
- `POST /api/tracking/live/start/:id` - Start live tracking
- `POST /api/tracking/live/stop/:id` - Stop live tracking

## 🎯 Next Steps

1. **Test the complete flow** from emergency activation to tracking
2. **Add more sample data** for different scenarios
3. **Implement push notifications** for mobile devices
4. **Add hospital and ambulance management** interfaces
5. **Enhance real-time features** with more detailed tracking

## 📞 Support

If you encounter any issues:
1. Check the browser console for errors
2. Check the server logs for backend errors
3. Verify all dependencies are installed
4. Ensure MongoDB is running and accessible

The emergency response feature is now fully functional and ready for testing!
