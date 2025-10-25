import React, { useState, useEffect } from 'react';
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
  Chip,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonIcon from '@mui/icons-material/Person';
import PeopleIcon from '@mui/icons-material/People';
import PhoneIcon from '@mui/icons-material/Phone';
import HotelIcon from '@mui/icons-material/Hotel';
import InfoIcon from '@mui/icons-material/Info';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import EnhancedSOSButton from '../components/EnhancedSOSButton';

const Emergency = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emergencyId, setEmergencyId] = useState<string>('');
  const [responseStatus, setResponseStatus] = useState('');
  const [location, setLocation] = useState<{ coordinates: [number, number] } | null>(null);
  const [locationError, setLocationError] = useState('');
  const [dispatchInfo, setDispatchInfo] = useState<any>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            coordinates: [position.coords.longitude, position.coords.latitude]
          });
        },
        (error) => {
          setLocationError('Unable to get your location. Please enable location services.');
        }
      );
    } else {
      setLocationError('Geolocation is not supported by this browser.');
    }
  }, []);

  const handleEmergency = async () => {
    if (!isAuthenticated) {
      setResponseStatus('You must be logged in to activate emergency response.');
      return;
    }
    if (!location) {
      setResponseStatus('Unable to get your location. Please allow location access.');
      return;
    }
    setLoading(true);
    setResponseStatus('Dispatching emergency services...');
    try {
      const response = await axios.post('/api/emergency/sos', { location });
      const emergencyData = response.data.emergency;
      const newEmergencyId = emergencyData.id;
      
      setEmergencyId(newEmergencyId);
      setDispatchInfo(emergencyData);
      setIsEmergencyActive(true);
      
      // Create detailed status message
      let statusMessage = '🚨 Emergency Response Activated!\n\n';
      
      if (emergencyData.dispatchInfo.ambulanceDispatched && emergencyData.assignedAmbulance) {
        statusMessage += `🚑 Ambulance Dispatched:\n`;
        statusMessage += `   Vehicle: ${emergencyData.assignedAmbulance.vehicleNumber}\n`;
        statusMessage += `   Driver: ${emergencyData.assignedAmbulance.driver.name}\n`;
        statusMessage += `   Phone: ${emergencyData.assignedAmbulance.driver.phone}\n`;
        if (emergencyData.assignedAmbulance.estimatedArrival) {
          const eta = new Date(emergencyData.assignedAmbulance.estimatedArrival);
          statusMessage += `   ETA: ${eta.toLocaleTimeString()}\n`;
        }
        statusMessage += '\n';
      }
      
      if (emergencyData.dispatchInfo.hospitalBooked && emergencyData.assignedHospital) {
        statusMessage += `🏥 Hospital Booked:\n`;
        statusMessage += `   Name: ${emergencyData.assignedHospital.name}\n`;
        statusMessage += `   Address: ${emergencyData.assignedHospital.address.street}, ${emergencyData.assignedHospital.address.city}\n`;
        statusMessage += `   Phone: ${emergencyData.assignedHospital.contact.phone}\n`;
        if (emergencyData.assignedHospital.estimatedArrival) {
          const eta = new Date(emergencyData.assignedHospital.estimatedArrival);
          statusMessage += `   ETA: ${eta.toLocaleTimeString()}\n`;
        }
        statusMessage += '\n';
      }
      
      statusMessage += 'Help is on the way! Stay calm and follow instructions.';
      setResponseStatus(statusMessage);
      
      // No longer auto-navigating to tracking page per user request
      // User can use the tracking button if they want to see the ambulance location
    } catch (error: any) {
      setResponseStatus(error?.response?.data?.error || 'Failed to activate emergency');
    } finally {
      setLoading(false);
    }
  };

  const getEmergencyServices = () => {
    if (!dispatchInfo) {
      return [
        {
          icon: <LocalHospitalIcon sx={{ fontSize: 40 }} />,
          title: 'Nearest Hospital',
          status: 'Searching...',
          eta: 'Calculating...',
        },
        {
          icon: <DirectionsCarIcon sx={{ fontSize: 40 }} />,
          title: 'Ambulance',
          status: 'Searching...',
          eta: 'Calculating...',
        },
        {
          icon: <NotificationsActiveIcon sx={{ fontSize: 40 }} />,
          title: 'Emergency Contacts',
          status: 'Preparing...',
          eta: 'Immediate',
        },
      ];
    }

    const services = [];

    // Ambulance service
    if (dispatchInfo.dispatchInfo.ambulanceDispatched && dispatchInfo.assignedAmbulance) {
      const ambulance = dispatchInfo.assignedAmbulance;
      services.push({
        icon: <DirectionsCarIcon sx={{ fontSize: 40 }} />,
        title: 'Ambulance',
        status: `Dispatched - ${ambulance.vehicleNumber}`,
        eta: ambulance.estimatedArrival ? 
          new Date(ambulance.estimatedArrival).toLocaleTimeString() : 'Calculating...',
        details: {
          driver: ambulance.driver.name,
          phone: ambulance.driver.phone,
          crew: ambulance.crew?.map((member: any) => member.name).join(', ') || 'N/A'
        }
      });
    } else {
      services.push({
        icon: <DirectionsCarIcon sx={{ fontSize: 40 }} />,
        title: 'Ambulance',
        status: 'No available ambulances',
        eta: 'N/A',
      });
    }

    // Hospital service
    if (dispatchInfo.dispatchInfo.hospitalBooked && dispatchInfo.assignedHospital) {
      const hospital = dispatchInfo.assignedHospital;
      services.push({
        icon: <LocalHospitalIcon sx={{ fontSize: 40 }} />,
        title: 'Hospital',
        status: `Booked - ${hospital.name}`,
        eta: hospital.estimatedArrival ? 
          new Date(hospital.estimatedArrival).toLocaleTimeString() : 'Calculating...',
        details: {
          address: `${hospital.address.street}, ${hospital.address.city}`,
          phone: hospital.contact.phone,
          capacity: `${hospital.emergencyCapacity.availableBeds}/${hospital.emergencyCapacity.totalBeds} beds available`
        }
      });
    } else {
      services.push({
        icon: <LocalHospitalIcon sx={{ fontSize: 40 }} />,
        title: 'Hospital',
        status: 'No available hospitals',
        eta: 'N/A',
      });
    }

    // Emergency contacts
    services.push({
      icon: <NotificationsActiveIcon sx={{ fontSize: 40 }} />,
      title: 'Emergency Contacts',
      status: 'Notified',
      eta: 'Immediate',
    });

    return services;
  };

  return (
    <Container maxWidth="md" sx={{ 
      py: { xs: 4, sm: 5, md: 6 },
      px: { xs: 2, sm: 3, md: 4 }
    }}>
      <Box sx={{ 
        textAlign: 'center', 
        mb: { xs: 3, sm: 4, md: 5 },
        p: { xs: 2, sm: 3, md: 4 },
        borderRadius: { xs: 2, sm: 3, md: 4 },
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
      }}>
        <Typography 
          variant="h2" 
          gutterBottom 
          sx={{ 
            fontWeight: 700, 
            color: '#d32f2f',
            textShadow: '0 2px 4px rgba(0,0,0,0.1)',
            mb: 2,
            fontSize: { xs: '2.5rem', sm: '3rem', md: '3.75rem' }
          }}
        >
          Emergency SOS
        </Typography>
        <Typography 
          variant="h6" 
          color="text.secondary" 
          paragraph 
          sx={{ 
            maxWidth: '600px', 
            mx: 'auto',
            fontSize: { xs: '1rem', sm: '1.1rem', md: '1.2rem' },
            lineHeight: 1.6
          }}
        >
          Help is on the way. Stay calm and follow instructions.
        </Typography>
        
        {emergencyId && (
          <Box sx={{ 
            mb: 3, 
            p: 2, 
            borderRadius: 2, 
            backgroundColor: 'rgba(25, 118, 210, 0.08)',
            border: '1px solid rgba(25, 118, 210, 0.2)',
            display: 'inline-flex',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
          }}>
            <NotificationsActiveIcon color="primary" sx={{ mr: 1.5, fontSize: 28 }} />
            <Typography variant="h5" color="primary" fontWeight={600}>
              Emergency ID: <span style={{ fontFamily: 'monospace', letterSpacing: '0.5px' }}>{emergencyId}</span>
            </Typography>
          </Box>
        )}
        
        {responseStatus && (
          <Alert 
            severity={isEmergencyActive ? "success" : "error"} 
            variant="filled"
            icon={isEmergencyActive ? <CheckCircleIcon fontSize="large" /> : <WarningAmberIcon fontSize="large" />}
            sx={{ 
              mb: 3, 
              textAlign: 'left', 
              maxWidth: 600, 
              mx: 'auto',
              borderRadius: 2,
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              animation: 'fadeIn 0.5s ease-in-out',
              '@keyframes fadeIn': {
                '0%': { opacity: 0, transform: 'translateY(10px)' },
                '100%': { opacity: 1, transform: 'translateY(0)' }
              }
            }}
          >
            <Typography variant="body1" component="pre" sx={{ 
              whiteSpace: 'pre-wrap', 
              fontFamily: 'monospace',
              fontWeight: 500,
              fontSize: '1.05rem'
            }}>
              {responseStatus}
            </Typography>
          </Alert>
        )}

        {locationError && (
          <Alert 
            severity="warning" 
            variant="filled"
            sx={{ 
              mb: 3, 
              maxWidth: 600, 
              mx: 'auto',
              borderRadius: 2,
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
            }}
          >
            <Typography variant="body1" fontWeight={500}>
              {locationError}
            </Typography>
          </Alert>
        )}

        {isEmergencyActive && !loading && (
          <Alert 
            severity="info" 
            variant="filled"
            icon={<InfoIcon fontSize="large" />}
            sx={{ 
              mb: 4, 
              maxWidth: 600, 
              mx: 'auto',
              borderRadius: 2,
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              animation: 'slideIn 0.5s ease-out',
              '@keyframes slideIn': {
                '0%': { opacity: 0, transform: 'translateY(-10px)' },
                '100%': { opacity: 1, transform: 'translateY(0)' }
              }
            }}
            action={
              <Button
                color="inherit"
                size="small"
                variant="outlined"
                startIcon={<LocationOnIcon />}
                onClick={() => navigate('/track-response')}
                sx={{ 
                  borderColor: 'rgba(255, 255, 255, 0.5)', 
                  '&:hover': { borderColor: 'rgba(255, 255, 255, 0.8)', backgroundColor: 'rgba(255, 255, 255, 0.1)' } 
                }}
              >
                Track Response
              </Button>
            }
          >
            <Typography variant="body1" fontWeight={500}>
              Emergency response is active. Click "Track Response" to monitor the ambulance in real-time.
            </Typography>
          </Alert>
        )}

        {/* Emergency SOS Button */}
        <EnhancedSOSButton
          onSOSActivated={(emergencyId) => {
            setEmergencyId(emergencyId);
            setIsEmergencyActive(true);
            setResponseStatus('🚨 Emergency activated! Ambulance dispatched.');
            // No longer auto-navigating to tracking page per user request
          }}
          onLocationUpdate={(location) => {
            setLocation(location);
            // If emergency is active, update the dispatch info with the new location
            if (isEmergencyActive && dispatchInfo) {
              const updatedDispatchInfo = { ...dispatchInfo };
              if (updatedDispatchInfo.location) {
                updatedDispatchInfo.location.coordinates = location.coordinates;
              }
              setDispatchInfo(updatedDispatchInfo);
            }
          }}
        />
        
        {/* Add spacing with Box instead of using sx prop */}
        <Box sx={{ mb: 5 }}></Box>

        {/* Live Tracking Button */}
        {isEmergencyActive && emergencyId && (
          <Box sx={{ 
            mt: 3, 
            mb: 4,
            textAlign: 'center',
            animation: 'fadeInUp 0.6s ease-out',
            '@keyframes fadeInUp': {
              '0%': { opacity: 0, transform: 'translateY(20px)' },
              '100%': { opacity: 1, transform: 'translateY(0)' }
            }
          }}>
            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={<DirectionsCarIcon sx={{ fontSize: 24 }} />}
              endIcon={<LocationOnIcon sx={{ fontSize: 24 }} />}
              onClick={() => navigate('/track-response')}
              sx={{
                py: 2,
                px: 4,
                borderRadius: 4,
                fontSize: '1.1rem',
                fontWeight: 'bold',
                textTransform: 'none',
                boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
                background: 'linear-gradient(45deg, #1976d2 30%, #2196f3 90%)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: '0 6px 15px rgba(25, 118, 210, 0.4)',
                  transform: 'translateY(-2px)',
                  background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)'
                },
                '&:active': {
                  boxShadow: '0 2px 8px rgba(25, 118, 210, 0.3)',
                  transform: 'translateY(1px)'
                }
              }}
            >
              🚑 Track Ambulance Live
            </Button>
            <Typography 
              variant="body1" 
              color="text.secondary" 
              sx={{ 
                mt: 2,
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1
              }}
            >
              <InfoIcon fontSize="small" color="primary" />
              Monitor ambulance location and ETA in real-time
            </Typography>
          </Box>
        )}
      </Box>

      <Grid container spacing={{ xs: 2, sm: 3, md: 4 }} sx={{ mt: { xs: 3, sm: 4, md: 5 } }}>
        {getEmergencyServices().map((service, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card sx={{ 
              height: '100%',
              border: dispatchInfo && service.details ? '3px solid #4caf50' : '1px solid #e0e0e0',
              backgroundColor: dispatchInfo && service.details ? 'rgba(236, 255, 236, 0.9)' : 'rgba(255, 255, 255, 0.9)',
              borderRadius: { xs: 2, sm: 3 },
              boxShadow: dispatchInfo && service.details 
                ? '0 10px 30px rgba(76, 175, 80, 0.2)' 
                : '0 8px 24px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: { xs: 'translateY(-3px)', sm: 'translateY(-5px)' },
                boxShadow: dispatchInfo && service.details 
                  ? '0 15px 35px rgba(76, 175, 80, 0.3)' 
                  : '0 12px 28px rgba(0, 0, 0, 0.15)',
              }
            }}>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Box sx={{ 
                  textAlign: 'center', 
                  mb: 2,
                  p: 2,
                  backgroundColor: service.title === 'Ambulance' ? 'rgba(244, 67, 54, 0.1)' : 
                                  service.title === 'Hospital' ? 'rgba(33, 150, 243, 0.1)' : 
                                  'rgba(255, 152, 0, 0.1)',
                  borderRadius: 2
                }}>
                  {React.cloneElement(service.icon, { 
                    sx: { 
                      fontSize: 50,
                      color: service.title === 'Ambulance' ? '#d32f2f' : 
                             service.title === 'Hospital' ? '#1976d2' : 
                             '#ed6c02'
                    } 
                  })}
                </Box>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, textAlign: 'center' }}>
                  {service.title}
                </Typography>
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  mb: 1,
                  p: 1,
                  borderRadius: 1,
                  backgroundColor: 'rgba(0, 0, 0, 0.03)'
                }}>
                  <Typography variant="body1" fontWeight={500}>
                    Status:
                  </Typography>
                  <Chip 
                    label={service.status} 
                    size="small" 
                    color={service.status === 'Available' ? 'success' : 
                           service.status === 'En Route' ? 'primary' : 
                           'warning'}
                    sx={{ fontWeight: 'bold' }}
                  />
                </Box>
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  mb: 2,
                  p: 1,
                  borderRadius: 1,
                  backgroundColor: 'rgba(0, 0, 0, 0.03)'
                }}>
                  <Typography variant="body1" fontWeight={500}>
                    ETA:
                  </Typography>
                  <Typography color="primary.main" fontWeight="bold">
                    {service.eta}
                  </Typography>
                </Box>
                
                {/* Show additional details if available */}
                {service.details && (
                  <Box sx={{ 
                    mt: 2, 
                    p: 2, 
                    backgroundColor: 'rgba(76, 175, 80, 0.08)', 
                    borderRadius: 2,
                    border: '1px dashed rgba(76, 175, 80, 0.5)',
                    boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.05)'
                  }}>
                    <Typography variant="subtitle2" sx={{ 
                      mb: 1.5, 
                      color: '#2e7d32', 
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 1
                    }}>
                      <InfoIcon fontSize="small" />
                      DETAILED INFORMATION
                    </Typography>
                    
                    {service.title === 'Ambulance' && (
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            p: 1, 
                            borderRadius: 1,
                            backgroundColor: 'rgba(255, 255, 255, 0.7)'
                          }}>
                            <PersonIcon sx={{ mr: 1, color: '#d32f2f' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              Driver: <span style={{ fontWeight: 'bold' }}>{service.details.driver}</span>
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            p: 1, 
                            borderRadius: 1,
                            backgroundColor: 'rgba(255, 255, 255, 0.7)'
                          }}>
                            <PhoneIcon sx={{ mr: 1, color: '#1976d2' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              Phone: <span style={{ fontWeight: 'bold' }}>{service.details.phone}</span>
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            p: 1, 
                            borderRadius: 1,
                            backgroundColor: 'rgba(255, 255, 255, 0.7)'
                          }}>
                            <PeopleIcon sx={{ mr: 1, color: '#ed6c02' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              Crew: <span style={{ fontWeight: 'bold' }}>{service.details.crew}</span>
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    )}
                    
                    {service.title === 'Hospital' && (
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            p: 1, 
                            borderRadius: 1,
                            backgroundColor: 'rgba(255, 255, 255, 0.7)'
                          }}>
                            <LocationOnIcon sx={{ mr: 1, color: '#d32f2f' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              Address: <span style={{ fontWeight: 'bold' }}>{service.details.address}</span>
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            p: 1, 
                            borderRadius: 1,
                            backgroundColor: 'rgba(255, 255, 255, 0.7)'
                          }}>
                            <PhoneIcon sx={{ mr: 1, color: '#1976d2' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              Phone: <span style={{ fontWeight: 'bold' }}>{service.details.phone}</span>
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            p: 1, 
                            borderRadius: 1,
                            backgroundColor: 'rgba(255, 255, 255, 0.7)'
                          }}>
                            <HotelIcon sx={{ mr: 1, color: '#ed6c02' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              Capacity: <span style={{ fontWeight: 'bold' }}>{service.details.capacity}</span>
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ 
        mt: { xs: 4, sm: 5, md: 6 }, 
        mb: { xs: 3, sm: 4 },
        textAlign: 'center',
        p: { xs: 2, sm: 3 },
        borderRadius: { xs: 2, sm: 3 },
        backgroundColor: 'rgba(0, 0, 0, 0.03)',
        boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.05)',
        border: '1px dashed rgba(0, 0, 0, 0.1)'
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <LocationOnIcon color="error" sx={{ fontSize: 28, mr: 1 }} />
          <NotificationsActiveIcon color="primary" sx={{ fontSize: 28, mr: 1 }} />
          <LocalHospitalIcon color="success" sx={{ fontSize: 28 }} />
        </Box>
        <Typography variant="h6" color="text.primary" gutterBottom fontWeight={600}>
          Emergency Services Active
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto', lineHeight: 1.6 }}>
          Your location is being shared with emergency services.
          Stay on this page for updates and further instructions.
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Chip 
            icon={<LocationOnIcon />} 
            label="Location Sharing Active" 
            color="primary" 
            variant="outlined" 
            sx={{ m: 0.5 }} 
          />
          <Chip 
            icon={<PhoneIcon />} 
            label="Emergency Contact" 
            color="error" 
            variant="outlined" 
            sx={{ m: 0.5 }} 
          />
        </Box>
      </Box>
    </Container>
  );
};

export default Emergency;