# Demo Configuration Guide

## Setting Up Demo Mode

To run the emergency response system in demo mode (safe for demonstrations without contacting real emergency services):

### 1. Environment Variables

Set these environment variables in your `.env` file:

```bash
# Demo Mode - Set to true to prevent real notifications
DEMO_MODE=true

# Database
MONGODB_URI=mongodb://localhost:27017/care_demo

# Server
PORT=5000
NODE_ENV=demo

# JWT Secret
JWT_SECRET=demo_jwt_secret_key_for_development_only

# Email Configuration (Demo - not used in demo mode)
EMAIL_USER=demo@example.com
EMAIL_PASS=demo_password

# Twilio Configuration (Demo - not used in demo mode)
TWILIO_ACCOUNT_SID=demo_account_sid
TWILIO_AUTH_TOKEN=demo_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Frontend URL
REACT_APP_API_URL=http://localhost:5000
```

### 2. Demo Mode Features

When `DEMO_MODE=true`:

- ✅ **SOS Button**: Fully functional with all features
- ✅ **Emergency Creation**: Creates real emergency records in database
- ✅ **Ambulance Assignment**: Assigns real ambulances from seed data
- ✅ **Live Tracking**: Real-time tracking with Socket.IO
- ✅ **Multi-channel Notifications**: All notification channels work
- ✅ **Settings Management**: Full settings configuration
- ✅ **Timeline Tracking**: Complete emergency timeline
- ✅ **Map Integration**: Real map with ambulance tracking

- 🛡️ **Safe Notifications**: 
  - SMS messages are logged to console instead of sent
  - Email notifications are logged to console instead of sent
  - No real emergency services are contacted
  - No real phone calls are made

### 3. Demo Data

The system includes seed data with:

- **5 Demo Ambulances** with drivers and crew
- **3 Demo Hospitals** with locations
- **Sample Users** with emergency contacts
- **Realistic Locations** in San Francisco area

### 4. Running the Demo

1. **Start the backend server**:
   ```bash
   cd server
   npm install
   npm run seed  # Seed demo data
   npm start
   ```

2. **Start the frontend**:
   ```bash
   npm install
   npm start
   ```

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### 5. Demo User Flow

1. **Register/Login**: Create an account or use existing demo account
2. **Emergency Page**: Navigate to emergency page
3. **SOS Activation**: Long-press the SOS button (2-3 seconds)
4. **Emergency Response**: Watch the emergency response process
5. **Live Tracking**: Automatically navigate to tracking page
6. **Monitor Progress**: See ambulance location and ETA updates

### 6. Demo Safety Features

- **No Real Services**: No actual emergency services are contacted
- **Console Logging**: All notifications are logged to server console
- **Realistic Simulation**: Full emergency response simulation
- **Complete Functionality**: All features work except real notifications
- **Safe Testing**: Perfect for demonstrations and testing

### 7. Production Mode

To switch to production mode:

1. Set `DEMO_MODE=false` in environment variables
2. Configure real Twilio credentials for SMS
3. Configure real email credentials for notifications
4. Ensure proper emergency service integrations

### 8. Demo Console Output

When in demo mode, you'll see console output like:

```
[DEMO MODE] SMS would be sent to +1-555-0101: Emergency! John Doe needs help. Location: https://maps.google.com/?q=37.7749,-122.4194
[DEMO MODE] Email would be sent to contact@example.com: URGENT SOS Emergency Alert
Emergency response activated for user: John Doe
Ambulance AMB001 assigned to emergency EMG-123456
```

This allows you to see exactly what notifications would be sent without actually sending them.

### 9. Demo Benefits

- **Safe Demonstrations**: Show full functionality without risk
- **Complete Testing**: Test all features end-to-end
- **Realistic Experience**: Users get the full emergency response experience
- **Easy Setup**: No need for real service credentials
- **Cost Effective**: No charges for SMS or email services during demos
