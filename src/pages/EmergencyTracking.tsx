import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Button,
  Paper,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Card,
  CardContent,
  Grid,
  Chip,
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
  Phone,
  Message,
  Speed,
  Navigation,
  Timeline as TimelineIcon,
} from '@mui/icons-material';
import axios from 'axios';
import LiveAmbulanceTracking from '../components/LiveAmbulanceTracking';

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
  const navigate = useNavigate();
  const [trackingData, setTrackingData] = useState<TrackingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [userLocation, setUserLocation] = useState<{ coordinates: [number, number] } | null>(null);

  const fetchTrackingData = async () => {
    try {
      if (!emergencyId) return;
      
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/emergency/${emergencyId}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      
      setTrackingData(response.data as TrackingData);
    } catch (error: any) {
      setError(error?.response?.data?.error || error?.message || 'Failed to fetch tracking data');
    } finally {
      setLoading(false);
    }
  };

  // If no emergencyId in URL, try to fetch user's latest active emergency and redirect
  useEffect(() => {
    const boot = async () => {
      if (!emergencyId) {
        try {
          const response = await axios.get(
            `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/emergency/user/active`,
            {
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              }
            }
          );
          
          if (Array.isArray(response.data) && response.data.length > 0) {
            const first = response.data[0];
            navigate(`/tracking/${first._id || first.id}`);
            return;
          }
          setError('No active emergencies found for your account.');
        } catch (e: any) {
          setError(e?.response?.data?.error || e?.message || 'Unable to load your active emergencies');
        } finally {
          setLoading(false);
        }
      }
    };
    boot();
  }, [emergencyId, navigate]);

  // Get user location from sessionStorage
  useEffect(() => {
    const storedLocation = sessionStorage.getItem('userLocation');
    if (storedLocation) {
      try {
        const parsedLocation = JSON.parse(storedLocation);
        setUserLocation(parsedLocation);
      } catch (error) {
        console.error('Error parsing stored location:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (!emergencyId) return;
    fetchTrackingData();
    const interval = setInterval(() => {
      fetchTrackingData();
    }, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, [emergencyId]);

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
              Real-Time Emergency Tracking
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Live tracking of emergency response
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Tooltip title="Refresh tracking data">
              <IconButton onClick={handleRefresh} disabled={loading}>
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Emergency Status Bar */}
        <Paper sx={{ p: 2, mb: 3, backgroundColor: 'primary.main', color: 'white' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6">
                Emergency ID: {trackingData.emergency.id}
              </Typography>
              <Typography variant="body2">
                Last updated: {new Date().toLocaleTimeString()}
              </Typography>
            </Box>
            <Chip
              label={trackingData.estimatedArrival.ambulance ? `ETA: ${trackingData.estimatedArrival.ambulance}` : 'Tracking active'}
              color="secondary"
              sx={{ color: 'white' }}
            />
          </Box>
        </Paper>

        {/* Tabs for different views */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab icon={<Navigation />} label="Live Tracking" />
            <Tab icon={<TimelineIcon />} label="Timeline" />
            <Tab icon={<DirectionsCar />} label="Ambulance Details" />
          </Tabs>
                        </Box>

        {/* Live Tracking Tab */}
          {activeTab === 0 && emergencyId && (
            <LiveAmbulanceTracking 
              emergencyId={emergencyId} 
              userLocation={userLocation}
              onClose={() => setActiveTab(1)}
            />
          )}

        {/* Timeline Tab */}
        {activeTab === 1 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                <TimelineIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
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
        )}

        {/* Ambulance Details Tab */}
        {activeTab === 2 && (
          <Grid container spacing={3}>
            {/* Ambulance Info */}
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
                        Speed: {trackingData.ambulance.speed || 0} mph | Distance: {trackingData.ambulance.distance || 0} miles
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

            {/* Emergency Details */}
            <Grid item xs={12}>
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
            </Grid>
          )}
      </Box>
    </Container>
  );
};

export default EmergencyTracking;