const mongoose = require('mongoose');
const Ambulance = require('./models/Ambulance');
const Hospital = require('./models/Hospital');
const User = require('./models/User');
require('dotenv').config();

const connectDB = require('./config/database');

const sampleAmbulances = [
  {
    vehicleNumber: 'AMB001',
    vehicleType: 'advanced',
    driver: {
      name: 'John Smith',
      id: 'DRV001',
      phone: '+1-555-0101',
      license: 'EMT-12345',
      certifications: ['EMT-B', 'CPR', 'First Aid'],
      experience: 5
    },
    crew: [
      {
        name: 'Sarah Johnson',
        role: 'paramedic',
        id: 'PAR001',
        phone: '+1-555-0102',
        certifications: ['Paramedic', 'ACLS', 'PALS']
      },
      {
        name: 'Mike Davis',
        role: 'emt',
        id: 'EMT001',
        phone: '+1-555-0103',
        certifications: ['EMT-B', 'CPR']
      }
    ],
    location: {
      type: 'Point',
      coordinates: [-122.4194, 37.7749] // San Francisco
    },
    status: 'available',
    equipment: [
      { name: 'Defibrillator', available: true },
      { name: 'Oxygen Tank', available: true },
      { name: 'Stretcher', available: true },
      { name: 'First Aid Kit', available: true }
    ],
    capabilities: [
      { name: 'Cardiac Care', available: true, description: 'Advanced cardiac life support' },
      { name: 'Trauma Care', available: true, description: 'Trauma response capabilities' },
      { name: 'Pediatric Care', available: true, description: 'Pediatric emergency care' }
    ],
    performance: {
      totalCalls: 150,
      averageResponseTime: 8,
      averageTransportTime: 25,
      rating: { average: 4.8, count: 45 }
    }
  },
  {
    vehicleNumber: 'AMB002',
    vehicleType: 'basic',
    driver: {
      name: 'Lisa Wilson',
      id: 'DRV002',
      phone: '+1-555-0201',
      license: 'EMT-67890',
      certifications: ['EMT-B', 'CPR'],
      experience: 3
    },
    crew: [
      {
        name: 'Tom Brown',
        role: 'emt',
        id: 'EMT002',
        phone: '+1-555-0202',
        certifications: ['EMT-B', 'CPR', 'First Aid']
      }
    ],
    location: {
      type: 'Point',
      coordinates: [-122.431, 37.765] // Near San Francisco
    },
    status: 'available',
    equipment: [
      { name: 'Defibrillator', available: true },
      { name: 'Oxygen Tank', available: true },
      { name: 'Stretcher', available: true },
      { name: 'First Aid Kit', available: true }
    ],
    capabilities: [
      { name: 'Basic Life Support', available: true, description: 'Basic emergency medical care' },
      { name: 'Transport', available: true, description: 'Patient transport services' }
    ],
    performance: {
      totalCalls: 89,
      averageResponseTime: 12,
      averageTransportTime: 30,
      rating: { average: 4.5, count: 32 }
    }
  }
];

const sampleHospitals = [
  {
    name: 'San Francisco General Hospital',
    type: 'public',
    address: {
      street: '1001 Potrero Ave',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94110',
      country: 'USA'
    },
    location: {
      type: 'Point',
      coordinates: [-122.4048, 37.7575] // San Francisco
    },
    contact: {
      phone: '+1-415-206-8000',
      emergencyPhone: '+1-415-206-8001',
      email: 'info@sfgh.org',
      website: 'https://www.sfgh.org'
    },
    specialties: [
      { name: 'Emergency Medicine', available: true, waitTime: 15 },
      { name: 'Trauma Surgery', available: true, waitTime: 5 },
      { name: 'Cardiology', available: true, waitTime: 30 },
      { name: 'Neurology', available: true, waitTime: 45 }
    ],
    emergencyCapacity: {
      totalBeds: 50,
      occupiedBeds: 32,
      availableBeds: 18,
      waitTime: 20
    },
    services: [
      { name: 'Emergency Room', available: true, description: '24/7 emergency services' },
      { name: 'Trauma Center', available: true, description: 'Level 1 trauma center' },
      { name: 'ICU', available: true, description: 'Intensive care unit' },
      { name: 'Surgery', available: true, description: 'Emergency surgery' }
    ],
    facilities: [
      { name: 'Helipad', available: true, description: 'Air ambulance landing pad' },
      { name: 'CT Scanner', available: true, description: '24/7 CT scanning' },
      { name: 'MRI', available: true, description: 'Magnetic resonance imaging' },
      { name: 'Laboratory', available: true, description: '24/7 lab services' }
    ],
    emergencyServices: {
      traumaCenter: true,
      strokeCenter: true,
      cardiacCenter: true,
      burnUnit: false,
      pediatricEmergency: true
    },
    rating: { average: 4.2, count: 156 }
  },
  {
    name: 'UCSF Medical Center',
    type: 'private',
    address: {
      street: '1600 Divisadero St',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94115',
      country: 'USA'
    },
    location: {
      type: 'Point',
      coordinates: [-122.4376, 37.7849] // San Francisco
    },
    contact: {
      phone: '+1-415-353-6000',
      emergencyPhone: '+1-415-353-6001',
      email: 'info@ucsf.edu',
      website: 'https://www.ucsf.edu'
    },
    specialties: [
      { name: 'Emergency Medicine', available: true, waitTime: 10 },
      { name: 'Cardiology', available: true, waitTime: 20 },
      { name: 'Neurology', available: true, waitTime: 25 },
      { name: 'Oncology', available: true, waitTime: 60 }
    ],
    emergencyCapacity: {
      totalBeds: 30,
      occupiedBeds: 18,
      availableBeds: 12,
      waitTime: 15
    },
    services: [
      { name: 'Emergency Room', available: true, description: '24/7 emergency services' },
      { name: 'Cardiac Care', available: true, description: 'Advanced cardiac care' },
      { name: 'Neurology', available: true, description: 'Neurological emergency care' },
      { name: 'ICU', available: true, description: 'Intensive care unit' }
    ],
    facilities: [
      { name: 'Helipad', available: true, description: 'Air ambulance landing pad' },
      { name: 'CT Scanner', available: true, description: '24/7 CT scanning' },
      { name: 'MRI', available: true, description: 'Magnetic resonance imaging' },
      { name: 'Cath Lab', available: true, description: 'Cardiac catheterization lab' }
    ],
    emergencyServices: {
      traumaCenter: false,
      strokeCenter: true,
      cardiacCenter: true,
      burnUnit: false,
      pediatricEmergency: true
    },
    rating: { average: 4.6, count: 203 }
  }
];

const sampleUser = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  phone: '+1-555-9999',
  password: 'password123',
  bloodType: 'O+',
  emergencyContacts: [
    {
      name: 'Emergency Contact 1',
      phone: '+1-555-8888',
      relationship: 'Spouse',
      notified: false
    },
    {
      name: 'Emergency Contact 2',
      phone: '+1-555-7777',
      relationship: 'Parent',
      notified: false
    }
  ]
};

async function seedDatabase() {
  try {
    await connectDB();
    console.log('Connected to database');

    // Clear existing data
    await Ambulance.deleteMany({});
    await Hospital.deleteMany({});
    console.log('Cleared existing data');

    // Insert sample ambulances
    const ambulances = await Ambulance.insertMany(sampleAmbulances);
    console.log(`Inserted ${ambulances.length} ambulances`);

    // Insert sample hospitals
    const hospitals = await Hospital.insertMany(sampleHospitals);
    console.log(`Inserted ${hospitals.length} hospitals`);

    // Check if test user exists, if not create one
    let user = await User.findOne({ email: sampleUser.email });
    if (!user) {
      user = new User(sampleUser);
      await user.save();
      console.log('Created test user');
    } else {
      console.log('Test user already exists');
    }

    console.log('Database seeded successfully!');
    console.log('\nSample data created:');
    console.log('- 2 Ambulances (AMB001, AMB002)');
    console.log('- 2 Hospitals (SF General, UCSF)');
    console.log('- 1 Test User (test@example.com)');
    console.log('\nYou can now test the emergency response feature!');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run the seed function
seedDatabase();
