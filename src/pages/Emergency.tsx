import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Alert,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import LocationOnIcon from '@mui/icons-material/LocationOn';

const Emergency = () => {
  const navigate = useNavigate();
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emergencyId, setEmergencyId] = useState<string>('');
  const [responseStatus, setResponseStatus] = useState('');

  const handleEmergency = () => {
    setLoading(true);
    setIsEmergencyActive(true);
    setResponseStatus('Dispatching emergency services...');
    
    // Generate emergency ID
    const newEmergencyId = 'EMG-' + Date.now();
    setEmergencyId(newEmergencyId);
    
    // Simulate emergency response sequence
    setTimeout(() => {
      setResponseStatus('Ambulance dispatched - ETA 3 minutes');
    }, 1000);
    
    setTimeout(() => {
      setResponseStatus('Hospital notified - Emergency room prepared');
    }, 2000);
    
    setTimeout(() => {
      setResponseStatus('Emergency contacts notified');
    }, 3000);
    
    setTimeout(() => {
      setLoading(false);
      setResponseStatus('Emergency response active - Help is on the way!');
    }, 4000);
  };

  const emergencyServices = [
    {
      icon: <LocalHospitalIcon sx={{ fontSize: 40 }} />,
      title: 'Nearest Hospital',
      status: '2.5 km away',
      eta: '5 minutes',
    },
    {
      icon: <DirectionsCarIcon sx={{ fontSize: 40 }} />,
      title: 'Ambulance',
      status: 'Dispatched',
      eta: '3 minutes',
    },
    {
      icon: <NotificationsActiveIcon sx={{ fontSize: 40 }} />,
      title: 'Emergency Contacts',
      status: 'Notified',
      eta: 'Immediate',
    },
  ];

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, mb: 6, textAlign: 'center' }}>
        <Typography variant="h3" component="h1" gutterBottom color="error">
          Emergency Response
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Help is on the way. Stay calm and follow instructions.
        </Typography>
        
        {emergencyId && (
          <Typography variant="h5" color="primary" sx={{ mb: 2 }}>
            Emergency ID: {emergencyId}
          </Typography>
        )}
        
        {responseStatus && (
          <Typography variant="h6" color="error" sx={{ mb: 2 }}>
            {responseStatus}
          </Typography>
        )}

        {isEmergencyActive && !loading && (
          <Alert 
            severity="info" 
            sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}
            action={
              <Button
                color="inherit"
                size="small"
                startIcon={<LocationOnIcon />}
                onClick={() => navigate('/tracking')}
              >
                Track Response
              </Button>
            }
          >
            Emergency response is active. Click "Track Response" to monitor the ambulance in real-time.
          </Alert>
        )}

        <Button
          variant="contained"
          color="error"
          size="large"
          startIcon={<WarningAmberIcon />}
          onClick={handleEmergency}
          disabled={isEmergencyActive || loading}
          sx={{
            mt: 4,
            py: 3,
            px: 6,
            fontSize: '1.2rem',
            backgroundColor: isEmergencyActive ? '#4caf50' : '#f44336',
            '&:hover': {
              backgroundColor: isEmergencyActive ? '#388e3c' : '#d32f2f',
            },
          }}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : isEmergencyActive ? (
            'Emergency Response Active'
          ) : (
            'Activate Emergency Response'
          )}
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mt: 4 }}>
        {emergencyServices.map((service, index) => (
          <Grid item xs={12} md={4} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ textAlign: 'center', mb: 2 }}>
                  {service.icon}
                </Box>
                <Typography variant="h6" gutterBottom>
                  {service.title}
                </Typography>
                <Typography color="text.secondary">
                  Status: {service.status}
                </Typography>
                <Typography color="text.secondary">
                  ETA: {service.eta}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 6, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          Your location is being shared with emergency services.
          Stay on this page for updates.
        </Typography>
      </Box>
    </Container>
  );
};

export default Emergency; 