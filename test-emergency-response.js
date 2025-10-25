// Test script for emergency response feature
const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

// Test data
const testLocation = {
  coordinates: [-122.4194, 37.7749] // San Francisco coordinates [lng, lat]
};

const testUser = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  password: 'password123',
  phone: '+1-555-9999',
  bloodType: 'O+',
  emergencyContacts: [
    {
      name: 'Emergency Contact 1',
      phone: '+1-555-8888',
      relationship: 'Spouse'
    }
  ]
};

async function testEmergencyResponse() {
  console.log('🚑 Testing Emergency Response Feature...\n');

  try {
    // Step 1: Register a test user
    console.log('1. Registering test user...');
    const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, testUser);
    console.log('✅ User registered successfully');
    console.log('   User ID:', registerResponse.data.user.id);
    console.log('   Token:', registerResponse.data.token ? 'Generated' : 'Not generated');

    // Step 2: Login to get authentication token
    console.log('\n2. Logging in...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    const token = loginResponse.data.token;
    console.log('✅ Login successful');
    console.log('   Token:', token ? 'Received' : 'Not received');

    // Step 3: Test SOS emergency activation
    console.log('\n3. Testing SOS emergency activation...');
    const emergencyResponse = await axios.post(`${API_BASE_URL}/emergency/sos`, {
      location: testLocation
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ SOS emergency activated successfully');
    console.log('   Emergency ID:', emergencyResponse.data.emergency.id);
    console.log('   Status:', emergencyResponse.data.emergency.status);
    console.log('   Assigned Hospital:', emergencyResponse.data.emergency.assignedHospital ? 'Yes' : 'No');
    console.log('   Assigned Ambulance:', emergencyResponse.data.emergency.assignedAmbulance ? 'Yes' : 'No');

    // Step 4: Test getting emergency details
    console.log('\n4. Testing emergency details retrieval...');
    const emergencyId = emergencyResponse.data.emergency.id;
    const detailsResponse = await axios.get(`${API_BASE_URL}/emergency/${emergencyId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Emergency details retrieved successfully');
    console.log('   Type:', detailsResponse.data.type);
    console.log('   Severity:', detailsResponse.data.severity);
    console.log('   Description:', detailsResponse.data.description);
    console.log('   Location:', detailsResponse.data.location.coordinates);

    // Step 5: Test getting user's active emergencies
    console.log('\n5. Testing active emergencies retrieval...');
    const activeResponse = await axios.get(`${API_BASE_URL}/emergency/user/active`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Active emergencies retrieved successfully');
    console.log('   Number of active emergencies:', activeResponse.data.length);

    console.log('\n🎉 All tests passed! Emergency response feature is working correctly.');
    console.log('\nNext steps:');
    console.log('- Start the frontend application (npm start)');
    console.log('- Navigate to /emergency page');
    console.log('- Click "Activate Emergency Response" button');
    console.log('- You should be redirected to the tracking page');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    
    if (error.response?.status === 500) {
      console.log('\n💡 This might be due to:');
      console.log('- Database not running (MongoDB)');
      console.log('- Missing environment variables');
      console.log('- Server not started');
      
      console.log('\n🔧 To fix:');
      console.log('1. Make sure MongoDB is running');
      console.log('2. Start the server: cd server && npm start');
      console.log('3. Run this test again');
    }
  }
}

// Run the test
testEmergencyResponse();
