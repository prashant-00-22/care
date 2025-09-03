import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Chip,
} from '@mui/material';
import { LocationOn, Phone, DirectionsCar } from '@mui/icons-material';
import axios from 'axios';

interface Ambulance {
  id: string;
  vehicleNumber: string;
  vehicleType: string;
  driver: {
    name: string;
    phone: string;
  };
  crew: Array<{
    name: string;
    role: string;
  }>;
  capabilities: Array<{
    name: string;
    available: boolean;
  }>;
  location: {
    coordinates: [number, number];
  };
  estimatedArrival: number;
}

const AmbulanceBooking = () => {
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedAmbulance, setSelectedAmbulance] = useState<string>('');
  const [location, setLocation] = useState({
    latitude: '',
    longitude: ''
  });

  useEffect(() => {
    getCurrentLocation();
    fetchAmbulances();
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          setError('Unable to get your location. Please enter coordinates manually.');
        }
      );
    }
  };

  const fetchAmbulances = async () => {
    setLoading(true);
    try {
      // Mock ambulance data - for demo purposes
      const mockAmbulances: Ambulance[] = [
        {
          id: '1',
          vehicleNumber: 'AMB-001',
          vehicleType: 'Advanced Life Support',
          driver: {
            name: 'John Smith',
            phone: '+1 (555) 123-4567'
          },
          crew: [
            { name: 'Sarah Johnson', role: 'Paramedic' },
            { name: 'Mike Davis', role: 'EMT' }
          ],
          capabilities: [
            { name: 'Cardiac Care', available: true },
            { name: 'Ventilation', available: true },
            { name: 'Trauma Care', available: true }
          ],
          location: {
            coordinates: [40.7128, -74.0060]
          },
          estimatedArrival: 8
        },
        {
          id: '2',
          vehicleNumber: 'AMB-002',
          vehicleType: 'Basic Life Support',
          driver: {
            name: 'Lisa Chen',
            phone: '+1 (555) 234-5678'
          },
          crew: [
            { name: 'David Wilson', role: 'EMT' },
            { name: 'Emma Brown', role: 'EMT' }
          ],
          capabilities: [
            { name: 'Basic Care', available: true },
            { name: 'Transport', available: true },
            { name: 'First Aid', available: true }
          ],
          location: {
            coordinates: [40.7589, -73.9851]
          },
          estimatedArrival: 12
        },
        {
          id: '3',
          vehicleNumber: 'AMB-003',
          vehicleType: 'Neonatal Transport',
          driver: {
            name: 'Robert Taylor',
            phone: '+1 (555) 345-6789'
          },
          crew: [
            { name: 'Jennifer Lee', role: 'Neonatal Specialist' },
            { name: 'Tom Anderson', role: 'EMT' }
          ],
          capabilities: [
            { name: 'Neonatal Care', available: true },
            { name: 'Incubator', available: true },
            { name: 'Pediatric Care', available: true }
          ],
          location: {
            coordinates: [40.7505, -73.9934]
          },
          estimatedArrival: 15
        }
      ];
      
      setAmbulances(mockAmbulances);
    } catch (error: any) {
      setError('Failed to fetch ambulances');
    } finally {
      setLoading(false);
    }
  };

  const handleBookAmbulance = async () => {
    if (!selectedAmbulance) {
      setError('Please select an ambulance');
      return;
    }

    setLoading(true);
    try {
      // Mock booking - for demo purposes
      // In a real app, this would be a server call
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
      
      const selectedAmbulanceData = ambulances.find(amb => amb.id === selectedAmbulance);
      setSuccess(`Ambulance ${selectedAmbulanceData?.vehicleNumber} booked successfully! Driver ${selectedAmbulanceData?.driver.name} will arrive in ${selectedAmbulanceData?.estimatedArrival} minutes.`);
      setSelectedAmbulance('');
      setAmbulances(prev => prev.filter(amb => amb.id !== selectedAmbulance)); // Remove booked ambulance
    } catch (error: any) {
      setError('Failed to book ambulance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 8, mb: 6 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Book Ambulance
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Find and book the nearest available ambulance
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Your Location
                </Typography>
                <TextField
                  fullWidth
                  label="Latitude"
                  value={location.latitude}
                  onChange={(e) => setLocation(prev => ({ ...prev, latitude: e.target.value }))}
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label="Longitude"
                  value={location.longitude}
                  onChange={(e) => setLocation(prev => ({ ...prev, longitude: e.target.value }))}
                  sx={{ mb: 2 }}
                />
                <Button
                  variant="outlined"
                  onClick={getCurrentLocation}
                  fullWidth
                >
                  Use Current Location
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Available Ambulances
              </Typography>
              <Button
                variant="contained"
                onClick={fetchAmbulances}
                disabled={loading}
              >
                Refresh
              </Button>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Grid container spacing={2}>
                {ambulances.map((ambulance) => (
                  <Grid item xs={12} key={ambulance.id}>
                    <Card 
                      sx={{ 
                        cursor: 'pointer',
                        border: selectedAmbulance === ambulance.id ? '2px solid #1976d2' : '1px solid #e0e0e0'
                      }}
                      onClick={() => setSelectedAmbulance(ambulance.id)}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Box>
                            <Typography variant="h6" gutterBottom>
                              {ambulance.vehicleNumber}
                            </Typography>
                            <Typography color="text.secondary" gutterBottom>
                              Type: {ambulance.vehicleType}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <DirectionsCar sx={{ mr: 1 }} />
                              <Typography variant="body2">
                                Driver: {ambulance.driver.name}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Phone sx={{ mr: 1 }} />
                              <Typography variant="body2">
                                {ambulance.driver.phone}
                              </Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                              ETA: {ambulance.estimatedArrival} minutes
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" gutterBottom>
                              Capabilities:
                            </Typography>
                            {ambulance.capabilities.map((cap, index) => (
                              <Chip
                                key={index}
                                label={cap.name}
                                size="small"
                                color={cap.available ? "success" : "default"}
                                sx={{ mr: 0.5, mb: 0.5 }}
                              />
                            ))}
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}

            {ambulances.length === 0 && !loading && (
              <Alert severity="info">
                No ambulances available in your area at the moment.
              </Alert>
            )}
          </Grid>
        </Grid>

        {selectedAmbulance && (
          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={handleBookAmbulance}
              disabled={loading}
            >
              {loading ? 'Booking...' : 'Book Selected Ambulance'}
            </Button>
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default AmbulanceBooking; 