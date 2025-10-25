// Enhanced test script for SOS emergency response feature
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

async function testEnhancedSOS() {
  console.log('🚑 Testing Enhanced SOS Emergency Response Feature...\n');

  try {
    // Step 1: Register a test user
    console.log('1. Registering test user...');
    const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, testUser);
    console.log('✅ User registered successfully');
    const token = registerResponse.data.token;

    // Step 2: Test enhanced SOS emergency activation
    console.log('\n2. Testing Enhanced SOS emergency activation...');
    const emergencyResponse = await axios.post(`${API_BASE_URL}/emergency/sos`, {
      location: testLocation
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const emergencyData = emergencyResponse.data.emergency;
    console.log('✅ Enhanced SOS emergency activated successfully');
    console.log('   Emergency ID:', emergencyData.id);
    console.log('   Status:', emergencyData.status);
    console.log('   Type:', emergencyData.type);
    console.log('   Severity:', emergencyData.severity);
    
    // Display dispatch information
    console.log('\n📋 Dispatch Information:');
    console.log('   Ambulance Dispatched:', emergencyData.dispatchInfo.ambulanceDispatched);
    console.log('   Hospital Booked:', emergencyData.dispatchInfo.hospitalBooked);
    
    if (emergencyData.dispatchInfo.ambulanceDispatched && emergencyData.assignedAmbulance) {
      const ambulance = emergencyData.assignedAmbulance;
      console.log('\n🚑 Ambulance Details:');
      console.log('   Vehicle Number:', ambulance.vehicleNumber);
      console.log('   Driver Name:', ambulance.driver.name);
      console.log('   Driver Phone:', ambulance.driver.phone);
      console.log('   Status:', ambulance.status);
      console.log('   ETA:', ambulance.estimatedArrival ? new Date(ambulance.estimatedArrival).toLocaleString() : 'Calculating...');
      
      if (ambulance.crew && ambulance.crew.length > 0) {
        console.log('   Crew:');
        ambulance.crew.forEach(member => {
          console.log(`     - ${member.name} (${member.role})`);
        });
      }
    } else {
      console.log('\n❌ No ambulance was dispatched');
    }
    
    if (emergencyData.dispatchInfo.hospitalBooked && emergencyData.assignedHospital) {
      const hospital = emergencyData.assignedHospital;
      console.log('\n🏥 Hospital Details:');
      console.log('   Name:', hospital.name);
      console.log('   Address:', `${hospital.address.street}, ${hospital.address.city}`);
      console.log('   Phone:', hospital.contact.phone);
      console.log('   Emergency Capacity:', `${hospital.emergencyCapacity.availableBeds}/${hospital.emergencyCapacity.totalBeds} beds available`);
      console.log('   ETA:', hospital.estimatedArrival ? new Date(hospital.estimatedArrival).toLocaleString() : 'Calculating...');
      
      if (hospital.specialties && hospital.specialties.length > 0) {
        console.log('   Available Specialties:');
        hospital.specialties.forEach(specialty => {
          console.log(`     - ${specialty.name} (Wait: ${specialty.waitTime} min)`);
        });
      }
    } else {
      console.log('\n❌ No hospital was booked');
    }

    // Step 3: Test getting emergency details
    console.log('\n3. Testing emergency details retrieval...');
    const detailsResponse = await axios.get(`${API_BASE_URL}/emergency/${emergencyData.id}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Emergency details retrieved successfully');
    console.log('   Timeline entries:', detailsResponse.data.timeline?.length || 0);
    console.log('   Emergency contacts notified:', detailsResponse.data.emergencyContacts?.length || 0);

    console.log('\n🎉 Enhanced SOS test completed successfully!');
    console.log('\n📱 Frontend Features:');
    console.log('- SOS button now shows detailed dispatch information');
    console.log('- Ambulance card displays vehicle number, driver, and crew details');
    console.log('- Hospital card shows name, address, and capacity information');
    console.log('- Real-time ETA calculations based on distance');
    console.log('- Enhanced status messages with dispatch confirmations');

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
      console.log('3. Run the seed script: node seedData.js');
      console.log('4. Run this test again');
    }
  }
}

// Run the test
testEnhancedSOS();
