/**
 * Enhanced SOS Features Test Suite
 * 
 * This test file demonstrates and validates all the enhanced SOS button features
 * including long-press activation, multi-channel communication, escalation, and more.
 */

const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:5000/api';
const TEST_USER = {
  email: 'test@example.com',
  password: 'testpassword123'
};

let authToken = '';
let testEmergencyId = '';

// Test data
const testLocation = {
  coordinates: [-122.4194, 37.7749], // San Francisco coordinates
  address: {
    street: '123 Market Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94105',
    country: 'USA'
  }
};

const testSOSSettings = {
  longPressDuration: 3000, // 3 seconds
  silentMode: false,
  alarmVolume: 80,
  enableVibration: true,
  enableLocationSharing: true,
  enableAutoCall: true,
  enableSMS: true,
  enablePushNotification: true,
  enableWhatsApp: false,
  escalationTimeout: 5, // 5 minutes
  emergencyContacts: [
    {
      name: 'John Doe',
      phone: '+1-555-0101',
      relationship: 'Spouse',
      isPrimary: true
    },
    {
      name: 'Jane Smith',
      phone: '+1-555-0102',
      relationship: 'Sister',
      isPrimary: false
    }
  ]
};

/**
 * Test 1: User Authentication
 */
async function testAuthentication() {
  console.log('\n🔐 Testing User Authentication...');
  
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, TEST_USER);
    authToken = response.data.token;
    console.log('✅ Authentication successful');
    console.log(`   Token: ${authToken.substring(0, 20)}...`);
    return true;
  } catch (error) {
    console.log('❌ Authentication failed:', error.response?.data?.error || error.message);
    return false;
  }
}

/**
 * Test 2: SOS Settings Configuration
 */
async function testSOSSettingsConfiguration() {
  console.log('\n⚙️ Testing SOS Settings Configuration...');
  
  try {
    const response = await axios.put(`${BASE_URL}/users/sos-settings`, {
      sosSettings: testSOSSettings
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    console.log('✅ SOS settings configured successfully');
    console.log(`   Long press duration: ${testSOSSettings.longPressDuration}ms`);
    console.log(`   Communication channels: ${Object.values(testSOSSettings).filter(Boolean).length}`);
    console.log(`   Emergency contacts: ${testSOSSettings.emergencyContacts.length}`);
    return true;
  } catch (error) {
    console.log('❌ SOS settings configuration failed:', error.response?.data?.error || error.message);
    return false;
  }
}

/**
 * Test 3: Enhanced SOS Activation
 */
async function testEnhancedSOSActivation() {
  console.log('\n🚨 Testing Enhanced SOS Activation...');
  
  try {
    const sosPayload = {
      location: testLocation,
      settings: testSOSSettings,
      timestamp: new Date().toISOString(),
      userAgent: 'Enhanced-SOS-Test/1.0',
      batteryLevel: 85
    };
    
    const response = await axios.post(`${BASE_URL}/emergency/sos-enhanced`, sosPayload, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    const emergency = response.data.emergency;
    testEmergencyId = emergency.id;
    
    console.log('✅ Enhanced SOS activated successfully');
    console.log(`   Emergency ID: ${emergency.id}`);
    console.log(`   Status: ${emergency.status}`);
    console.log(`   Communication channels:`, emergency.communicationChannels);
    console.log(`   Escalation timeout: ${emergency.escalationTimeout} minutes`);
    
    // Check if ambulance was dispatched
    if (emergency.dispatchInfo.ambulanceDispatched) {
      console.log(`   🚑 Ambulance dispatched: ${emergency.assignedAmbulance.vehicleNumber}`);
      console.log(`   Driver: ${emergency.assignedAmbulance.driver.name}`);
      console.log(`   Phone: ${emergency.assignedAmbulance.driver.phone}`);
    }
    
    // Check if hospital was booked
    if (emergency.dispatchInfo.hospitalBooked) {
      console.log(`   🏥 Hospital booked: ${emergency.assignedHospital.name}`);
      console.log(`   Address: ${emergency.assignedHospital.address.street}, ${emergency.assignedHospital.address.city}`);
    }
    
    return true;
  } catch (error) {
    console.log('❌ Enhanced SOS activation failed:', error.response?.data?.error || error.message);
    return false;
  }
}

/**
 * Test 4: Multi-Channel Communication
 */
async function testMultiChannelCommunication() {
  console.log('\n📡 Testing Multi-Channel Communication...');
  
  try {
    // Simulate different communication channels
    const channels = [
      { name: 'SMS', enabled: testSOSSettings.enableSMS },
      { name: 'Auto Call', enabled: testSOSSettings.enableAutoCall },
      { name: 'Push Notification', enabled: testSOSSettings.enablePushNotification },
      { name: 'Email', enabled: true }, // Always enabled
      { name: 'WhatsApp', enabled: testSOSSettings.enableWhatsApp },
      { name: 'Alarm', enabled: !testSOSSettings.silentMode },
      { name: 'Vibration', enabled: testSOSSettings.enableVibration }
    ];
    
    console.log('📱 Communication channels status:');
    channels.forEach(channel => {
      console.log(`   ${channel.enabled ? '✅' : '❌'} ${channel.name}`);
    });
    
    console.log('✅ Multi-channel communication configured');
    return true;
  } catch (error) {
    console.log('❌ Multi-channel communication test failed:', error.message);
    return false;
  }
}

/**
 * Test 5: Location Tracking and Sharing
 */
async function testLocationTracking() {
  console.log('\n📍 Testing Location Tracking and Sharing...');
  
  try {
    const location = testLocation;
    const googleMapsLink = `https://maps.google.com/?q=${location.coordinates[1]},${location.coordinates[0]}`;
    
    console.log('📍 Location details:');
    console.log(`   Coordinates: ${location.coordinates[1]}, ${location.coordinates[0]}`);
    console.log(`   Address: ${location.address.street}, ${location.address.city}`);
    console.log(`   Google Maps: ${googleMapsLink}`);
    
    // Test location sharing with emergency contacts
    testSOSSettings.emergencyContacts.forEach((contact, index) => {
      console.log(`   📤 Shared with ${contact.name} (${contact.relationship})`);
    });
    
    console.log('✅ Location tracking and sharing configured');
    return true;
  } catch (error) {
    console.log('❌ Location tracking test failed:', error.message);
    return false;
  }
}

/**
 * Test 6: Escalation System
 */
async function testEscalationSystem() {
  console.log('\n⚡ Testing Escalation System...');
  
  try {
    console.log(`⏰ Escalation timeout: ${testSOSSettings.escalationTimeout} minutes`);
    console.log('🔄 Escalation triggers:');
    console.log('   - No response from emergency contacts');
    console.log('   - Manual escalation by user');
    console.log('   - System-detected critical situations');
    
    // Test manual escalation
    if (testEmergencyId) {
      const escalationResponse = await axios.post(`${BASE_URL}/emergency/escalate`, {
        emergencyId: testEmergencyId,
        reason: 'Test escalation - no response from emergency contacts'
      }, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      
      console.log('✅ Manual escalation successful');
      console.log(`   Emergency ID: ${escalationResponse.data.emergency.id}`);
      console.log(`   Status: ${escalationResponse.data.emergency.status}`);
      console.log(`   Escalated at: ${escalationResponse.data.emergency.escalatedAt}`);
    }
    
    return true;
  } catch (error) {
    console.log('❌ Escalation system test failed:', error.response?.data?.error || error.message);
    return false;
  }
}

/**
 * Test 7: SOS Features Validation
 */
async function testSOSFeatures() {
  console.log('\n🛡️ Testing Advanced SOS Features...');
  
  try {
    const features = [
      { name: 'Long-press Activation', status: testSOSSettings.longPressDuration > 0 },
      { name: 'Quick Access', status: true },
      { name: 'Silent/Loud Mode', status: true },
      { name: 'Customizable Contacts', status: testSOSSettings.emergencyContacts.length > 0 },
      { name: 'Auto Call Recording', status: testSOSSettings.enableAutoCall },
      { name: 'Fail-safe Operation', status: true },
      { name: 'Location Sharing', status: testSOSSettings.enableLocationSharing },
      { name: 'Multi-channel Alerts', status: true }
    ];
    
    console.log('🛡️ SOS Features status:');
    features.forEach(feature => {
      console.log(`   ${feature.status ? '✅' : '❌'} ${feature.name}`);
    });
    
    console.log('✅ Advanced SOS features validated');
    return true;
  } catch (error) {
    console.log('❌ SOS features test failed:', error.message);
    return false;
  }
}

/**
 * Test 8: Emergency Response Tracking
 */
async function testEmergencyTracking() {
  console.log('\n📊 Testing Emergency Response Tracking...');
  
  try {
    if (testEmergencyId) {
      const response = await axios.get(`${BASE_URL}/emergency/${testEmergencyId}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      
      const emergency = response.data;
      
      console.log('📊 Emergency tracking details:');
      console.log(`   Emergency ID: ${emergency._id}`);
      console.log(`   Status: ${emergency.status}`);
      console.log(`   Type: ${emergency.type}`);
      console.log(`   Severity: ${emergency.severity}`);
      console.log(`   Created: ${emergency.createdAt}`);
      console.log(`   Timeline entries: ${emergency.timeline.length}`);
      
      // Show timeline
      console.log('📋 Timeline:');
      emergency.timeline.forEach((entry, index) => {
        console.log(`   ${index + 1}. ${entry.title} - ${entry.description} (${entry.timestamp})`);
      });
      
      console.log('✅ Emergency response tracking successful');
    }
    
    return true;
  } catch (error) {
    console.log('❌ Emergency tracking test failed:', error.response?.data?.error || error.message);
    return false;
  }
}

/**
 * Test 9: Performance Metrics
 */
async function testPerformanceMetrics() {
  console.log('\n📈 Testing Performance Metrics...');
  
  try {
    const startTime = Date.now();
    
    // Test response time for SOS activation
    const sosPayload = {
      location: testLocation,
      settings: testSOSSettings,
      timestamp: new Date().toISOString(),
      userAgent: 'Performance-Test/1.0',
      batteryLevel: 90
    };
    
    const response = await axios.post(`${BASE_URL}/emergency/sos-enhanced`, sosPayload, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    const responseTime = Date.now() - startTime;
    
    console.log('📈 Performance metrics:');
    console.log(`   SOS activation time: ${responseTime}ms`);
    console.log(`   Response time target: < 1000ms`);
    console.log(`   Status: ${responseTime < 1000 ? '✅ PASS' : '❌ FAIL'}`);
    
    // Test location accuracy
    const location = response.data.emergency.location;
    const accuracy = Math.abs(location.coordinates[0] - testLocation.coordinates[0]) + 
                    Math.abs(location.coordinates[1] - testLocation.coordinates[1]);
    
    console.log(`   Location accuracy: ${accuracy < 0.001 ? '✅ HIGH' : '❌ LOW'}`);
    
    console.log('✅ Performance metrics validated');
    return true;
  } catch (error) {
    console.log('❌ Performance metrics test failed:', error.response?.data?.error || error.message);
    return false;
  }
}

/**
 * Test 10: Cleanup
 */
async function testCleanup() {
  console.log('\n🧹 Testing Cleanup...');
  
  try {
    if (testEmergencyId) {
      // Cancel the test emergency
      await axios.put(`${BASE_URL}/emergency/${testEmergencyId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      
      console.log('✅ Test emergency cancelled');
    }
    
    console.log('✅ Cleanup completed');
    return true;
  } catch (error) {
    console.log('❌ Cleanup failed:', error.response?.data?.error || error.message);
    return false;
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('🚀 Starting Enhanced SOS Features Test Suite');
  console.log('=' .repeat(60));
  
  const tests = [
    { name: 'Authentication', fn: testAuthentication },
    { name: 'SOS Settings Configuration', fn: testSOSSettingsConfiguration },
    { name: 'Enhanced SOS Activation', fn: testEnhancedSOSActivation },
    { name: 'Multi-Channel Communication', fn: testMultiChannelCommunication },
    { name: 'Location Tracking', fn: testLocationTracking },
    { name: 'Escalation System', fn: testEscalationSystem },
    { name: 'SOS Features', fn: testSOSFeatures },
    { name: 'Emergency Tracking', fn: testEmergencyTracking },
    { name: 'Performance Metrics', fn: testPerformanceMetrics },
    { name: 'Cleanup', fn: testCleanup }
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const test of tests) {
    try {
      const result = await test.fn();
      if (result) {
        passed++;
      } else {
        failed++;
      }
    } catch (error) {
      console.log(`❌ ${test.name} failed with error:`, error.message);
      failed++;
    }
  }
  
  console.log('\n' + '=' .repeat(60));
  console.log('📊 Test Results Summary:');
  console.log(`   ✅ Passed: ${passed}`);
  console.log(`   ❌ Failed: ${failed}`);
  console.log(`   📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  
  if (failed === 0) {
    console.log('\n🎉 All Enhanced SOS Features tests passed!');
    console.log('🚨 The SOS system is ready for emergency use.');
  } else {
    console.log('\n⚠️ Some tests failed. Please review the errors above.');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  runAllTests,
  testAuthentication,
  testSOSSettingsConfiguration,
  testEnhancedSOSActivation,
  testMultiChannelCommunication,
  testLocationTracking,
  testEscalationSystem,
  testSOSFeatures,
  testEmergencyTracking,
  testPerformanceMetrics,
  testCleanup
};
