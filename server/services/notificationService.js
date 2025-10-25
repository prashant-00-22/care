const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Demo mode - set to true to prevent real notifications from being sent
const DEMO_MODE = process.env.DEMO_MODE === 'true' || !process.env.TWILIO_ACCOUNT_SID;

// Initialize Twilio client (for SMS) - only if credentials are provided
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && 
    process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

// Initialize email transporter
const emailTransporter = nodemailer.createTransport({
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
    if (DEMO_MODE) {
      console.log(`[DEMO MODE] SMS would be sent to ${to}: ${message}`);
      return;
    }

    if (!twilioClient) {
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
    if (DEMO_MODE) {
      console.log(`[DEMO MODE] Email would be sent to ${to}: ${subject}`);
      return;
    }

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

// Enhanced SOS notifications with multi-channel support
const sendEnhancedSOSNotifications = async (contacts, emergency, user, settings) => {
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
      },
      emergencyId: emergency._id,
      timestamp: new Date().toISOString()
    };

    const promises = [];

    // Send SMS notifications
    if (settings.enableSMS) {
      contacts.forEach(contact => {
        if (contact.phone) {
          const smsMessage = generateSOSMessage(emergencyInfo, contact);
          promises.push(sendSMS(contact.phone, smsMessage));
        }
      });
    }

    // Send email notifications
    contacts.forEach(contact => {
      if (contact.email) {
        const emailMessage = generateSOSEmailMessage(emergencyInfo, contact);
        promises.push(sendEmail(contact.email, '🚨 URGENT SOS Emergency Alert', emailMessage));
      }
    });

    // Send push notifications (if service worker is available)
    if (settings.enablePushNotification) {
      promises.push(sendPushNotification(emergencyInfo, contacts));
    }

    // Send WhatsApp notifications (if configured)
    if (settings.enableWhatsApp) {
      contacts.forEach(contact => {
        if (contact.phone) {
          const whatsappMessage = generateWhatsAppMessage(emergencyInfo, contact);
          promises.push(sendWhatsAppMessage(contact.phone, whatsappMessage));
        }
      });
    }

    // Auto-call primary emergency contact
    if (settings.enableAutoCall) {
      const primaryContact = contacts.find(contact => contact.isPrimary);
      if (primaryContact && primaryContact.phone) {
        promises.push(initiateEmergencyCall(primaryContact.phone, emergencyInfo));
      }
    }

    await Promise.allSettled(promises);
    
    console.log(`Enhanced SOS notifications sent through ${Object.values(settings).filter(Boolean).length} channels to ${contacts.length} contacts`);
  } catch (error) {
    console.error('Send enhanced SOS notification error:', error);
  }
};

// Generate SOS-specific message
const generateSOSMessage = (emergencyInfo, contact) => {
  const location = emergencyInfo.location.address ? 
    `${emergencyInfo.location.address.street}, ${emergencyInfo.location.address.city}` : 
    `https://maps.google.com/?q=${emergencyInfo.location.coordinates[1]},${emergencyInfo.location.coordinates[0]}`;

  return `🚨 URGENT SOS ALERT 🚨

${emergencyInfo.user.name} has activated SOS emergency!

📍 Location: ${location}
📱 Phone: ${emergencyInfo.user.phone}
🩸 Blood Type: ${emergencyInfo.user.bloodType}
⏰ Time: ${new Date(emergencyInfo.timestamp).toLocaleString()}
🆔 Emergency ID: ${emergencyInfo.emergencyId}

This is an automated SOS alert. Please respond immediately and contact emergency services if needed.

Reply STOP to opt out of emergency alerts.`;
};

// Generate SOS email message
const generateSOSEmailMessage = (emergencyInfo, contact) => {
  const location = emergencyInfo.location.address ? 
    `${emergencyInfo.location.address.street}, ${emergencyInfo.location.address.city}` : 
    `https://maps.google.com/?q=${emergencyInfo.location.coordinates[1]},${emergencyInfo.location.coordinates[0]}`;

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa;">
      <div style="background-color: #dc3545; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 24px;">🚨 URGENT SOS EMERGENCY ALERT 🚨</h1>
      </div>
      
      <div style="background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #dc3545; margin-top: 0;">Emergency Details</h2>
        
        <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="margin: 0; font-weight: bold; color: #856404;">
            ${emergencyInfo.user.name} has activated an SOS emergency and needs immediate assistance.
          </p>
        </div>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; width: 30%;">Patient Name:</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${emergencyInfo.user.name}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Phone Number:</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">
              <a href="tel:${emergencyInfo.user.phone}" style="color: #007bff; text-decoration: none;">
                ${emergencyInfo.user.phone}
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Blood Type:</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${emergencyInfo.user.bloodType}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Location:</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">
              <a href="${location}" target="_blank" style="color: #007bff; text-decoration: none;">
                ${location}
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Emergency ID:</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-family: monospace;">${emergencyInfo.emergencyId}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold;">Time:</td>
            <td style="padding: 10px;">${new Date(emergencyInfo.timestamp).toLocaleString()}</td>
          </tr>
        </table>
        
        <div style="background-color: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #0c5460; margin-top: 0;">What to do:</h3>
          <ul style="color: #0c5460; margin: 0; padding-left: 20px;">
            <li>Call the patient immediately at ${emergencyInfo.user.phone}</li>
            <li>If no response, contact emergency services (Police/108 Ambulance)</li>
            <li>Share the location with emergency responders</li>
            <li>Keep this email for reference</li>
          </ul>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
          <p style="color: #6c757d; font-size: 12px; margin: 0;">
            This is an automated emergency alert from Care Circle Emergency Response System.
            <br>
            If you believe this is an error, please contact support immediately.
          </p>
        </div>
      </div>
    </div>
  `;
};

// Generate WhatsApp message
const generateWhatsAppMessage = (emergencyInfo, contact) => {
  const location = emergencyInfo.location.address ? 
    `${emergencyInfo.location.address.street}, ${emergencyInfo.location.address.city}` : 
    `https://maps.google.com/?q=${emergencyInfo.location.coordinates[1]},${emergencyInfo.location.coordinates[0]}`;

  return `🚨 *URGENT SOS ALERT* 🚨

*${emergencyInfo.user.name}* has activated SOS emergency!

📍 *Location:* ${location}
📱 *Phone:* ${emergencyInfo.user.phone}
🩸 *Blood Type:* ${emergencyInfo.user.bloodType}
⏰ *Time:* ${new Date(emergencyInfo.timestamp).toLocaleString()}
🆔 *Emergency ID:* ${emergencyInfo.emergencyId}

This is an automated SOS alert. Please respond immediately and contact emergency services if needed.`;
};

// Send push notification
const sendPushNotification = async (emergencyInfo, contacts) => {
  try {
    // This would integrate with a push notification service like Firebase Cloud Messaging
    // For now, we'll log the notification
    console.log('Push notification would be sent:', {
      title: '🚨 URGENT SOS Emergency',
      body: `${emergencyInfo.user.name} has activated SOS emergency`,
      data: {
        emergencyId: emergencyInfo.emergencyId,
        location: emergencyInfo.location,
        user: emergencyInfo.user
      },
      recipients: contacts.length
    });
    
    // In a real implementation, you would:
    // 1. Get user's push tokens from database
    // 2. Send notification via FCM/APNS
    // 3. Handle delivery receipts
    
  } catch (error) {
    console.error('Send push notification error:', error);
  }
};

// Send WhatsApp message (requires WhatsApp Business API)
const sendWhatsAppMessage = async (to, message) => {
  try {
    // This would integrate with WhatsApp Business API
    // For now, we'll log the message
    console.log('WhatsApp message would be sent:', {
      to: to,
      message: message
    });
    
    // In a real implementation, you would:
    // 1. Use WhatsApp Business API
    // 2. Send message with proper formatting
    // 3. Handle delivery status
    
  } catch (error) {
    console.error('Send WhatsApp message error:', error);
  }
};

// Initiate emergency call
const initiateEmergencyCall = async (phoneNumber, emergencyInfo) => {
  try {
    // This would integrate with a telephony service like Twilio Voice
    // For now, we'll log the call initiation
    console.log('Emergency call would be initiated:', {
      to: phoneNumber,
      emergencyInfo: emergencyInfo
    });
    
    // In a real implementation, you would:
    // 1. Use Twilio Voice API
    // 2. Create a call with pre-recorded emergency message
    // 3. Include location and patient details
    // 4. Record the call for emergency purposes
    
  } catch (error) {
    console.error('Initiate emergency call error:', error);
  }
};

// Send escalation notifications
const sendEscalationNotifications = async (emergency, reason) => {
  try {
    const user = emergency.userId;
    const location = emergency.location.address ? 
      `${emergency.location.address.street}, ${emergency.location.address.city}` : 
      `https://maps.google.com/?q=${emergency.location.coordinates[1]},${emergency.location.coordinates[0]}`;

    const escalationMessage = `🚨 EMERGENCY ESCALATED 🚨

Emergency for ${user.firstName} ${user.lastName} has been escalated to emergency services.

📍 Location: ${location}
📱 Patient Phone: ${user.phone}
🆔 Emergency ID: ${emergency._id}
⏰ Escalated: ${new Date().toLocaleString()}
📋 Reason: ${reason}

Emergency services (Police/108 Ambulance) have been notified. Please coordinate with them if contacted.`;

    // Send to emergency contacts
    const promises = user.emergencyContacts.map(contact => {
      if (contact.phone) {
        return sendSMS(contact.phone, escalationMessage);
      }
    });

    await Promise.allSettled(promises);
    
    console.log(`Escalation notifications sent to ${user.emergencyContacts.length} contacts`);
  } catch (error) {
    console.error('Send escalation notification error:', error);
  }
};

module.exports = {
  sendEmergencyNotification,
  sendHospitalNotification,
  sendAmbulanceNotification,
  sendStatusUpdate,
  sendEnhancedSOSNotifications,
  sendEscalationNotifications
}; 