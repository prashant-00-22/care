/**
 * Live Tracking Test Script
 * 
 * This script tests the live ambulance tracking functionality
 * Run this script to verify that the tracking features work correctly
 */

import io from 'socket.io-client';

const testLiveTracking = async () => {
  console.log('Starting Live Tracking Test...');
  
  // Test variables
  const ambulanceId = '60d21b4667d0d8992e610c85'; // Replace with actual ambulance ID
  const emergencyId = '60d21b4667d0d8992e610c86'; // Replace with actual emergency ID
  
  // Mock location data
  const mockLocations = [
    { lat: 37.7749, lng: -122.4194, speed: 0, heading: 0 },   // San Francisco
    { lat: 37.7755, lng: -122.4130, speed: 15, heading: 90 }, // Moving east
    { lat: 37.7761, lng: -122.4080, speed: 20, heading: 90 }, // Moving east faster
    { lat: 37.7768, lng: -122.4030, speed: 25, heading: 45 }, // Moving northeast
    { lat: 37.7775, lng: -122.3980, speed: 30, heading: 45 }, // Moving northeast faster
  ];
  
  // Test socket connection
  console.log('Testing socket connection...');
  try {
    const socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000');
    
    socket.on('connect', () => {
      console.log('Socket connected successfully');
      
      // Join ambulance room
      socket.emit('join-ambulance-room', { ambulanceId });
      console.log(`Joined ambulance room: ${ambulanceId}`);
      
      // Join emergency room
      if (emergencyId) {
        socket.emit('join-emergency-room', { emergencyId });
        console.log(`Joined emergency room: ${emergencyId}`);
      }
    });
    
    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });
    
    // Test location updates
    console.log('Testing location updates...');
    let locationIndex = 0;
    
    const sendNextLocation = () => {
      if (locationIndex >= mockLocations.length) {
        console.log('All test locations sent successfully');
        socket.disconnect();
        return;
      }
      
      const location = mockLocations[locationIndex];
      console.log(`Sending location update ${locationIndex + 1}/${mockLocations.length}:`, location);
      
      // Prepare location data
      const locationData = {
        ambulanceId,
        emergencyId,
        coordinates: [location.lng, location.lat],
        speed: location.speed,
        heading: location.heading,
        timestamp: new Date().toISOString(),
        batteryLevel: 85 - (locationIndex * 5), // Simulate battery drain
        isCharging: false,
        networkType: locationIndex === 3 ? '3g' : '4g' // Simulate network change
      };
      
      // Send via socket
      socket.emit('ambulance-location-update', locationData);
      
      // Send via HTTP API
      fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/tracking/ambulance/${ambulanceId}/location`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(locationData)
      })
      .then(response => response.json())
      .then(data => console.log('HTTP API response:', data))
      .catch(error => console.error('HTTP API error:', error));
      
      locationIndex++;
      setTimeout(sendNextLocation, 5000); // Send next location after 5 seconds
    };
    
    // Start sending location updates after 2 seconds
    setTimeout(sendNextLocation, 2000);
    
  } catch (error) {
    console.error('Test failed:', error);
  }
};

// Test ambulance selection
const testAmbulanceSelection = async () => {
  console.log('Testing ambulance selection...');
  
  try {
    // Fetch available ambulances
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/ambulance/available`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    const ambulances = await response.json();
    console.log('Available ambulances:', ambulances);
    
    if (ambulances.length > 0) {
      console.log('Ambulance selection test passed');
    } else {
      console.warn('No ambulances available for selection');
    }
    
  } catch (error) {
    console.error('Ambulance selection test failed:', error);
  }
};

// Test offline fallback
const testOfflineFallback = () => {
  console.log('Testing offline fallback...');
  
  // Store a pending location update in localStorage
  const pendingUpdate = {
    ambulanceId: '60d21b4667d0d8992e610c85',
    emergencyId: '60d21b4667d0d8992e610c86',
    coordinates: [-122.4194, 37.7749],
    speed: 0,
    heading: 0,
    timestamp: new Date().toISOString(),
    batteryLevel: 75,
    isCharging: false,
    networkType: 'offline'
  };
  
  const pendingUpdates = [pendingUpdate];
  localStorage.setItem('pendingLocationUpdates', JSON.stringify(pendingUpdates));
  console.log('Stored pending update in localStorage');
  
  // Simulate coming back online
  console.log('Simulating coming back online...');
  window.dispatchEvent(new Event('online'));
  
  // Check if pending updates were cleared
  setTimeout(() => {
    const remainingUpdates = JSON.parse(localStorage.getItem('pendingLocationUpdates') || '[]');
    if (remainingUpdates.length === 0) {
      console.log('Offline fallback test passed - pending updates were sent');
    } else {
      console.warn('Offline fallback test failed - pending updates were not sent');
    }
  }, 3000);
};

// Run all tests
const runAllTests = async () => {
  console.log('=== LIVE TRACKING TEST SUITE ===');
  await testAmbulanceSelection();
  await testLiveTracking();
  setTimeout(testOfflineFallback, 20000); // Run offline test after tracking test
};

// Export test functions
export { testLiveTracking, testAmbulanceSelection, testOfflineFallback, runAllTests };