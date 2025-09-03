import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Alert,
  CircularProgress,
  Chip,
  Button,
  Paper,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
} from '@mui/lab';
import {
  LocalHospital,
  DirectionsCar,
  LocationOn,
  AccessTime,
  Person,
  Refresh,
  MyLocation,
  Phone,
  Message,
  Speed,
  Navigation,
} from '@mui/icons-material';
import axios from 'axios';

interface TrackingData {
  emergency: {
    id: string;
    type: string;
    severity: string;
    status: string;
    location: {
      coordinates: [number, number];
      address?: {
        street: string;
        city: string;
      };
    };
    description: string;
    createdAt: string;
  };
  hospital?: {
    id: string;
    name: string;
    address: {
      street: string;
      city: string;
    };
    location: {
      coordinates: [number, number];
    };
  };
  ambulance?: {
    id: string;
    vehicleNumber: string;
    driver: {
      name: string;
      phone: string;
    };
    crew: Array<{
      name: string;
      role: string;
    }>;
    location: {
      coordinates: [number, number];
    };
    status: string;
    speed?: number;
    distance?: number;
  };
  timeline: Array<{
    action: string;
    description: string;
    timestamp: string;
    performedBy: string;
  }>;
  estimatedArrival: {
    ambulance?: string;
    hospital?: string;
  };
}

const EmergencyTracking = () => {
  const { emergencyId } = useParams<{ emergencyId: string }>();
  const [trackingData, setTrackingData] = useState<TrackingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [showMap, setShowMap] = useState(true);

  useEffect(() => {
    fetchTrackingData();
    const interval = setInterval(() => {
      fetchTrackingData();
      setLastUpdated(new Date());
    }, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchTrackingData = async () => {
    try {
      // Enhanced mock tracking data with more realistic updates
      const mockTrackingData: TrackingData = {
        emergency: {
          id: emergencyId || 'EMG-' + Date.now(),
          type: 'Medical Emergency',
          severity: 'High',
          status: 'active',
          location: {
            coordinates: [40.7128, -74.0060],
            address: {
              street: '123 Main Street',
              city: 'New York, NY'
            }
          },
          description: 'Patient experiencing chest pain and shortness of breath',
          createdAt: new Date().toISOString()
        },
        hospital: {
          id: 'HOSP-001',
          name: 'City General Hospital',
          address: {
            street: '456 Medical Center Drive',
            city: 'New York, NY'
          },
          location: {
            coordinates: [40.7589, -73.9851]
          }
        },
        ambulance: {
          id: 'AMB-001',
          vehicleNumber: 'AMB-001',
          driver: {
            name: 'John Smith',
            phone: '+1 (555) 123-4567'
          },
          crew: [
            { name: 'Sarah Johnson', role: 'Paramedic' },
            { name: 'Mike Davis', role: 'EMT' }
          ],
          location: {
            coordinates: [40.7505, -73.9934]
          },
          status: 'en-route',
          speed: 45, // mph
          distance: 0.8 // miles
        },
        timeline: [
          {
            action: 'Emergency Reported',
            description: 'Emergency call received and logged',
            timestamp: new Date(Date.now() - 300000).toISOString(),
            performedBy: 'System'
          },
          {
            action: 'Ambulance Dispatched',
            description: 'Ambulance AMB-001 dispatched to location',
            timestamp: new Date(Date.now() - 240000).toISOString(),
            performedBy: 'Dispatch Center'
          },
          {
            action: 'Hospital Notified',
            description: 'City General Hospital emergency room prepared',
            timestamp: new Date(Date.now() - 180000).toISOString(),
            performedBy: 'Dispatch Center'
          },
          {
            action: 'Ambulance En Route',
            description: 'Ambulance is on the way to emergency location',
            timestamp: new Date(Date.now() - 120000).toISOString(),
            performedBy: 'John Smith'
          }
        ],
        estimatedArrival: {
          ambulance: '2 minutes',
          hospital: '8 minutes'
        }
      };
      
      setTrackingData(mockTrackingData);
    } catch (error: any) {
      setError('Failed to fetch tracking data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'error';
      case 'dispatched':
        return 'warning';
      case 'en-route':
        return 'info';
      case 'arrived':
        return 'success';
      default:
        return 'default';
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchTrackingData();
  };

  const handleCallDriver = () => {
    if (trackingData?.ambulance) {
      window.open(`tel:${trackingData.ambulance.driver.phone}`, '_blank');
    }
  };

  const handleMessageDriver = () => {
    if (trackingData?.ambulance) {
      window.open(`sms:${trackingData.ambulance.driver.phone}`, '_blank');
    }
  };

  if (loading && !trackingData) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 4 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  if (!trackingData) {
    return (
      <Container maxWidth="lg">
        <Alert severity="info" sx={{ mt: 4 }}>
          No tracking data available
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 8, mb: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h3" component="h1" gutterBottom>
              Real-Time Ambulance Tracking
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Live tracking of emergency response
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Refresh tracking data">
              <IconButton onClick={handleRefresh} disabled={loading}>
                <Refresh />
              </IconButton>
            </Tooltip>
            <Button
              variant="outlined"
              onClick={() => setShowMap(!showMap)}
              startIcon={<MyLocation />}
            >
              {showMap ? 'Hide Map' : 'Show Map'}
            </Button>
          </Box>
        </Box>

        {/* Live Status Bar */}
        <Paper sx={{ p: 2, mb: 3, backgroundColor: 'primary.main', color: 'white' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6">
                Emergency ID: {trackingData.emergency.id}
              </Typography>
              <Typography variant="body2">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </Typography>
            </Box>
            <Chip
              label={`ETA: ${trackingData.estimatedArrival.ambulance}`}
              color="secondary"
              sx={{ color: 'white' }}
            />
          </Box>
        </Paper>

        <Grid container spacing={3}>
          {/* Live Map Visualization */}
          {showMap && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    <Navigation sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Live Map View
                  </Typography>
                  <Box
                    sx={{
                      height: 300,
                      backgroundColor: '#f5f5f5',
                      borderRadius: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    {/* Mock Map Visualization */}
                    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
                      {/* Emergency Location */}
                      <Box
                        sx={{
                          position: 'absolute',
                          left: '30%',
                          top: '60%',
                          width: 20,
                          height: 20,
                          backgroundColor: 'error.main',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          zIndex: 3,
                        }}
                      >
                        !
                      </Box>
                      
                      {/* Ambulance Location */}
                      <Box
                        sx={{
                          position: 'absolute',
                          left: '25%',
                          top: '50%',
                          width: 30,
                          height: 20,
                          backgroundColor: 'primary.main',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '10px',
                          fontWeight: 'bold',
                          zIndex: 2,
                        }}
                      >
                        🚑
                      </Box>
                      
                      {/* Hospital Location */}
                      <Box
                        sx={{
                          position: 'absolute',
                          right: '20%',
                          top: '30%',
                          width: 25,
                          height: 25,
                          backgroundColor: 'success.main',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          zIndex: 2,
                        }}
                      >
                        🏥
                      </Box>
                      
                      {/* Route Line */}
                      <Box
                        sx={{
                          position: 'absolute',
                          left: '25%',
                          top: '55%',
                          width: '55%',
                          height: 2,
                          backgroundColor: 'primary.main',
                          zIndex: 1,
                        }}
                      />
                      
                      {/* Labels */}
                      <Typography
                        variant="caption"
                        sx={{
                          position: 'absolute',
                          left: '30%',
                          top: '65%',
                          color: 'error.main',
                          fontWeight: 'bold',
                        }}
                      >
                        Emergency
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          position: 'absolute',
                          left: '25%',
                          top: '45%',
                          color: 'primary.main',
                          fontWeight: 'bold',
                        }}
                      >
                        Ambulance
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          position: 'absolute',
                          right: '20%',
                          top: '25%',
                          color: 'success.main',
                          fontWeight: 'bold',
                        }}
                      >
                        Hospital
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Emergency Status */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Emergency Details
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Chip
                    label={trackingData.emergency.status.toUpperCase()}
                    color={getStatusColor(trackingData.emergency.status)}
                    sx={{ mb: 1 }}
                  />
                  <Typography variant="body1" gutterBottom>
                    Type: {trackingData.emergency.type}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    Severity: {trackingData.emergency.severity}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {trackingData.emergency.description}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <LocationOn sx={{ mr: 1 }} />
                  <Typography variant="body2">
                    {trackingData.emergency.location.address?.street}, {trackingData.emergency.location.address?.city}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <AccessTime sx={{ mr: 1 }} />
                  <Typography variant="body2">
                    Reported: {new Date(trackingData.emergency.createdAt).toLocaleString()}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Enhanced Ambulance Info */}
          {trackingData.ambulance && (
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    <DirectionsCar sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Ambulance Details
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    Vehicle: {trackingData.ambulance.vehicleNumber}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Person sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      Driver: {trackingData.ambulance.driver.name}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Phone sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      {trackingData.ambulance.driver.phone}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Speed sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      Speed: {trackingData.ambulance.speed} mph | Distance: {trackingData.ambulance.distance} miles
                    </Typography>
                  </Box>
                  <Chip
                    label={trackingData.ambulance.status.toUpperCase()}
                    color={getStatusColor(trackingData.ambulance.status)}
                    sx={{ mb: 2 }}
                  />
                  {trackingData.estimatedArrival.ambulance && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      ETA: {trackingData.estimatedArrival.ambulance}
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<Phone />}
                      onClick={handleCallDriver}
                    >
                      Call Driver
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<Message />}
                      onClick={handleMessageDriver}
                    >
                      Message
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Hospital Info */}
          {trackingData.hospital && (
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    <LocalHospital sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Destination Hospital
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {trackingData.hospital.name}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <LocationOn sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      {trackingData.hospital.address.street}, {trackingData.hospital.address.city}
                    </Typography>
                  </Box>
                  {trackingData.estimatedArrival.hospital && (
                    <Typography variant="body2" color="text.secondary">
                      ETA: {trackingData.estimatedArrival.hospital}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Timeline */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Response Timeline
                </Typography>
                <Timeline>
                  {trackingData.timeline.map((item, index) => (
                    <TimelineItem key={index}>
                      <TimelineSeparator>
                        <TimelineDot color="primary" />
                        {index < trackingData.timeline.length - 1 && <TimelineConnector />}
                      </TimelineSeparator>
                      <TimelineContent>
                        <Typography variant="body1" component="span">
                          {item.action}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {item.description}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(item.timestamp).toLocaleString()} - {item.performedBy}
                        </Typography>
                      </TimelineContent>
                    </TimelineItem>
                  ))}
                </Timeline>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default EmergencyTracking; 