import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  WarningAmber as WarningIcon,
  CheckCircle as CheckCircleIcon,
  DirectionsCar as AmbulanceIcon,
  LocalHospital as HospitalIcon,
  Phone as PhoneIcon,
  Sms as SmsIcon,
  LocationOn as LocationIcon,
  ExpandMore as ExpandMoreIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
} from '@mui/icons-material';
import SOSPrototype from '../components/SOSPrototype';

const SOSPrototypeDemo: React.FC = () => {
  const [emergencyId, setEmergencyId] = useState<string>('');
  const [isDemoActive, setIsDemoActive] = useState(false);

  const handleSOSActivated = (id: string) => {
    setEmergencyId(id);
    setIsDemoActive(true);
  };

  const resetDemo = () => {
    setEmergencyId('');
    setIsDemoActive(false);
  };

  const features = [
    {
      icon: <WarningIcon />,
      title: 'One-Tap Activation',
      description: 'Simple tap to activate emergency response - no long press required'
    },
    {
      icon: <LocationIcon />,
      title: 'Real-time GPS',
      description: 'Automatic location detection and sharing with emergency services'
    },
    {
      icon: <AmbulanceIcon />,
      title: 'Smart Dispatch',
      description: 'AI-powered ambulance assignment with nearest available search'
    },
    {
      icon: <PhoneIcon />,
      title: 'Multi-channel Alerts',
      description: 'SMS, Call, Push notifications, and WhatsApp integration'
    },
    {
      icon: <HospitalIcon />,
      title: 'Hospital Coordination',
      description: 'Automatic hospital notification and preparation'
    },
    {
      icon: <CheckCircleIcon />,
      title: 'Live Tracking',
      description: 'Real-time ambulance tracking with ETA updates'
    }
  ];

  const emergencyTypes = [
    { type: 'General', description: 'General emergency situations' },
    { type: 'Cardiac', description: 'Heart-related emergencies' },
    { type: 'Accident', description: 'Traffic accidents and falls' },
    { type: 'Respiratory', description: 'Breathing difficulties' },
    { type: 'Fever', description: 'High temperature emergencies' },
    { type: 'Unconscious', description: 'Loss of consciousness' }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          🚨 SOS Emergency Response Prototype
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
          Advanced emergency response system with AI-powered ambulance dispatch
        </Typography>
        
        {isDemoActive && (
          <Alert severity="success" sx={{ mb: 3, textAlign: 'left' }}>
            <Typography variant="h6" gutterBottom>
              🎉 Demo Active - Emergency ID: {emergencyId}
            </Typography>
            <Typography variant="body2">
              The SOS prototype is now running. Try the different features and settings to see how the system works.
            </Typography>
            <Button 
              variant="outlined" 
              onClick={resetDemo} 
              startIcon={<StopIcon />}
              sx={{ mt: 2 }}
            >
              Reset Demo
            </Button>
          </Alert>
        )}
      </Box>

      <Grid container spacing={4}>
        {/* Main SOS Prototype */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PlayIcon sx={{ mr: 1 }} />
              Live Prototype
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Click the SOS button to test the emergency response system
            </Typography>
            
            <SOSPrototype 
              onSOSActivated={handleSOSActivated}
              onLocationUpdate={(location) => {
                console.log('Location updated:', location);
              }}
            />
          </Paper>
        </Grid>

        {/* Features Overview */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              🚀 Key Features
            </Typography>
            <Grid container spacing={2}>
              {features.map((feature, index) => (
                <Grid item xs={12} sm={6} key={index}>
                  <Card sx={{ height: '100%', textAlign: 'center' }}>
                    <CardContent>
                      <Box sx={{ color: 'primary.main', mb: 1 }}>
                        {feature.icon}
                      </Box>
                      <Typography variant="h6" gutterBottom>
                        {feature.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {feature.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Emergency Types */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              🏥 Emergency Types
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              AI-powered detection or manual selection
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {emergencyTypes.map((emergency, index) => (
                <Chip
                  key={index}
                  label={emergency.type}
                  variant="outlined"
                  color="primary"
                />
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Communication Channels */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              📱 Communication Channels
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon>
                  <SmsIcon color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="SMS Alerts" 
                  secondary="Text messages to emergency contacts"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <PhoneIcon color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Auto Calls" 
                  secondary="Automatic calls to emergency contacts"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <WarningIcon color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Push Notifications" 
                  secondary="Real-time app notifications"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <PhoneIcon color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="WhatsApp Integration" 
                  secondary="WhatsApp messages to contacts"
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* How It Works */}
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              ⚙️ How It Works
            </Typography>
            
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">1. Emergency Activation</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" paragraph>
                  User taps the SOS button to activate emergency response. The system immediately:
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText primary="• Collects user location data" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Detects emergency type using AI" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Searches for nearest available ambulance" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Assigns ambulance and calculates ETA" />
                  </ListItem>
                </List>
              </AccordionDetails>
            </Accordion>

            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">2. Ambulance Dispatch</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" paragraph>
                  The system uses advanced algorithms to:
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText primary="• Search within 50km radius for available ambulances" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Filter by availability status (free/busy)" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Calculate distance using Haversine formula" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Assign nearest available ambulance" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Calculate ETA based on distance and emergency type" />
                  </ListItem>
                </List>
              </AccordionDetails>
            </Accordion>

            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">3. Live Tracking & Communication</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" paragraph>
                  Once ambulance is assigned:
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText primary="• Real-time location tracking with Socket.IO" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• ETA updates based on traffic and progress" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Direct communication with driver (call/SMS)" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Hospital coordination and preparation" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Family and friends can track progress" />
                  </ListItem>
                </List>
              </AccordionDetails>
            </Accordion>

            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">4. Fallback & Safety</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" paragraph>
                  Multiple safety mechanisms ensure help is always available:
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText primary="• Automatic 108 helpline dialing if no ambulance available" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• System failure fallback to emergency services" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Escalation to police/emergency services after timeout" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Offline mode with cached location data" />
                  </ListItem>
                </List>
              </AccordionDetails>
            </Accordion>
          </Paper>
        </Grid>

        {/* Technical Details */}
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              🔧 Technical Implementation
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Frontend (React + TypeScript)
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText primary="• Material-UI components" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Real-time animations" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Responsive design" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Web Audio API for alarms" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Vibration API support" />
                  </ListItem>
                </List>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Backend (Node.js + Express)
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText primary="• RESTful API endpoints" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Geospatial ambulance search" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• ETA calculation algorithms" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Multi-channel notifications" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Socket.IO for real-time updates" />
                  </ListItem>
                </List>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Database (MongoDB)
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText primary="• Geospatial indexing" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Emergency records" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• User preferences" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Timeline tracking" />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="• Ambulance status management" />
                  </ListItem>
                </List>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default SOSPrototypeDemo;
