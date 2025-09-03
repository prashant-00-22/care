const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Initialize Twilio client (for SMS)
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Initialize email transporter
const emailTransporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send emergency notification
const sendEmergencyNotification = async (contacts, emergency, user, isUrgent = false) => {
  try {
    const emergencyInfo = {
      type: emergency.type,
      severity: emergency.severity,
      location: emergency.location,
      description: emergency.description,
      user: {
        name: `${user.firstName} ${user.lastName}`,
        phone: user.phone,
        bloodType: user.bloodType
      }
    };

    const promises = contacts.map(contact => {
      const message = generateEmergencyMessage(emergencyInfo, contact, isUrgent);
      
      // Send SMS
      if (contact.phone) {
        sendSMS(contact.phone, message.sms);
      }
      
      // Send email if available
      if (contact.email) {
        sendEmail(contact.email, 'Emergency Alert - Care Circle', message.email);
      }
    });

    await Promise.all(promises);
    
    console.log(`Emergency notifications sent to ${contacts.length} contacts`);
  } catch (error) {
    console.error('Send emergency notification error:', error);
  }
};

// Generate emergency message
const generateEmergencyMessage = (emergencyInfo, contact, isUrgent) => {
  const urgency = isUrgent ? 'URGENT ' : '';
  const location = emergencyInfo.location.address ? 
    `${emergencyInfo.location.address.street}, ${emergencyInfo.location.address.city}` : 
    'Location shared in app';

  const sms = `${urgency}EMERGENCY ALERT: ${emergencyInfo.user.name} has activated an emergency. Type: ${emergencyInfo.type}, Severity: ${emergencyInfo.severity}. Location: ${location}. Please respond immediately.`;

  const email = `
    <h2>${urgency}Emergency Alert - Care Circle</h2>
    <p><strong>Patient:</strong> ${emergencyInfo.user.name}</p>
    <p><strong>Phone:</strong> ${emergencyInfo.user.phone}</p>
    <p><strong>Blood Type:</strong> ${emergencyInfo.user.bloodType}</p>
    <p><strong>Emergency Type:</strong> ${emergencyInfo.type}</p>
    <p><strong>Severity:</strong> ${emergencyInfo.severity}</p>
    <p><strong>Description:</strong> ${emergencyInfo.description}</p>
    <p><strong>Location:</strong> ${location}</p>
    <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
    <p>Please respond immediately and contact emergency services if needed.</p>
  `;

  return { sms, email };
};

// Send SMS
const sendSMS = async (to, message) => {
  try {
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      console.log('Twilio not configured, SMS not sent');
      return;
    }

    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });

    console.log(`SMS sent to ${to}`);
  } catch (error) {
    console.error('Send SMS error:', error);
  }
};

// Send email
const sendEmail = async (to, subject, html) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('Email not configured, email not sent');
      return;
    }

    await emailTransporter.sendMail({
      from: process.env.EMAIL_USER,
      to: to,
      subject: subject,
      html: html
    });

    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Send email error:', error);
  }
};

// Send hospital notification
const sendHospitalNotification = async (hospital, emergency, user) => {
  try {
    const message = `
      <h2>New Emergency Alert</h2>
      <p><strong>Patient:</strong> ${user.firstName} ${user.lastName}</p>
      <p><strong>Phone:</strong> ${user.phone}</p>
      <p><strong>Blood Type:</strong> ${user.bloodType}</p>
      <p><strong>Emergency Type:</strong> ${emergency.type}</p>
      <p><strong>Severity:</strong> ${emergency.severity}</p>
      <p><strong>Description:</strong> ${emergency.description}</p>
      <p><strong>Location:</strong> ${emergency.location.address?.street}, ${emergency.location.address?.city}</p>
      <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
    `;

    if (hospital.contact.email) {
      await sendEmail(hospital.contact.email, 'New Emergency Alert', message);
    }
  } catch (error) {
    console.error('Send hospital notification error:', error);
  }
};

// Send ambulance notification
const sendAmbulanceNotification = async (ambulance, emergency, user) => {
  try {
    const message = `
      <h2>New Emergency Assignment</h2>
      <p><strong>Patient:</strong> ${user.firstName} ${user.lastName}</p>
      <p><strong>Phone:</strong> ${user.phone}</p>
      <p><strong>Emergency Type:</strong> ${emergency.type}</p>
      <p><strong>Severity:</strong> ${emergency.severity}</p>
      <p><strong>Location:</strong> ${emergency.location.address?.street}, ${emergency.location.address?.city}</p>
      <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
    `;

    // Send SMS to driver
    if (ambulance.driver.phone) {
      await sendSMS(ambulance.driver.phone, `New emergency assignment. Patient: ${user.firstName} ${user.lastName}. Location: ${emergency.location.address?.street}, ${emergency.location.address?.city}`);
    }
  } catch (error) {
    console.error('Send ambulance notification error:', error);
  }
};

// Send status update notification
const sendStatusUpdate = async (contacts, emergency, status, eta) => {
  try {
    const message = `Emergency status update: ${status}. ETA: ${eta || 'Unknown'}. Patient: ${emergency.userId.firstName} ${emergency.userId.lastName}`;

    const promises = contacts.map(contact => {
      if (contact.phone) {
        return sendSMS(contact.phone, message);
      }
    });

    await Promise.all(promises);
  } catch (error) {
    console.error('Send status update error:', error);
  }
};

module.exports = {
  sendEmergencyNotification,
  sendHospitalNotification,
  sendAmbulanceNotification,
  sendStatusUpdate
}; 