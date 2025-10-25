import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  LinearProgress,
  Alert,
  Grid,
  IconButton,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  DirectionsCar as AmbulanceIcon,
  Speed as SpeedIcon,
  Navigation as NavigationIcon,
  Refresh as RefreshIcon,
  Phone as PhoneIcon,
  Sms as SmsIcon,
  AccessTime as TimeIcon,
  Route as RouteIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';

interface AmbulanceLocation {
  coordinates: [number, number];
  speed: number;
  heading: number;
  timestamp: string;
}

interface EmergencyData {
  id: string;
  location: {
    coordinates: [number, number];
  };
  hospital: {
    id: string;
    name: string;
    location: {
      coordinates: [number, number];
    };
  };
  ambulance: {
    id: string;
    driverName: string;
    driverPhone: string;
    vehicleNumber: string;
    eta: number;
    status: string;
    location: {
      coordinates: [number, number];
    };
  };
  status: string;
  createdAt: string;
}

interface PrototypeLiveTrackingProps {
  emergencyId: string;
}

const PrototypeLiveTracking: React.FC<PrototypeLiveTrackingProps> = ({ emergencyId }) => {
  const [emergencyData, setEmergencyData] = useState<EmergencyData | null>(null);
  const [ambulanceLocation, setAmbulanceLocation] = useState<AmbulanceLocation | null>(null);
  const [route, setRoute] = useState<[number, number][]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [eta, setEta] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(0);
  const [status, setStatus] = useState<string>('en_route');
  const [ambulanceToPatientETA, setAmbulanceToPatientETA] = useState<number>(0);
  const [ambulanceToPatientDistance, setAmbulanceToPatientDistance] = useState<number>(0);
  const [patientToHospitalETA, setPatientToHospitalETA] = useState<number>(0);
  const [patientToHospitalDistance, setPatientToHospitalDistance] = useState<number>(0);
  const [totalETA, setTotalETA] = useState<number>(0);
  const [ambulanceRoute, setAmbulanceRoute] = useState<[number, number][]>([]);
  const [patientToHospitalRoute, setPatientToHospitalRoute] = useState<[number, number][]>([]);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate distance between two coordinates using Haversine formula
  const calculateDistance = (coord1: [number, number], coord2: [number, number]): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (coord2[1] - coord1[1]) * Math.PI / 180;
    const dLon = (coord2[0] - coord1[0]) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(coord1[1] * Math.PI / 180) * Math.cos(coord2[1] * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Calculate ETA based on distance and speed
  const calculateETA = (distance: number, speed: number): number => {
    if (speed === 0) return 0;
    return Math.round((distance / speed) * 60); // Convert to minutes
  };

  // Update all ETA and distance calculations
  const updateCalculations = () => {
    if (!emergencyData) return;

    const patientCoords = emergencyData.location.coordinates;
    const hospitalCoords = emergencyData.hospital.location.coordinates;
    const ambulanceCoords = ambulanceLocation?.coordinates || emergencyData.ambulance.location.coordinates;
    const currentSpeed = ambulanceLocation?.speed || 30;

    // Ambulance to Patient
    const ambToPatientDist = calculateDistance(ambulanceCoords, patientCoords);
    const ambToPatientETA = calculateETA(ambToPatientDist, currentSpeed);
    
    // Patient to Hospital
    const patientToHospitalDist = calculateDistance(patientCoords, hospitalCoords);
    const patientToHospitalETA = calculateETA(patientToHospitalDist, 50); // Assume 50 km/h for patient transport

    // Total ETA
    const totalETA = ambToPatientETA + patientToHospitalETA;

    setAmbulanceToPatientDistance(ambToPatientDist);
    setAmbulanceToPatientETA(ambToPatientETA);
    setPatientToHospitalDistance(patientToHospitalDist);
    setPatientToHospitalETA(patientToHospitalETA);
    setTotalETA(totalETA);
    setDistance(ambToPatientDist);
    setEta(ambToPatientETA);
    setSpeed(currentSpeed);
  };

  // Generate prototype emergency data
  const generatePrototypeData = (): EmergencyData => {
    const baseLocation = [-74.006, 40.7128]; // New York City
    const ambulanceLocation = [
      baseLocation[0] + (Math.random() - 0.5) * 0.01,
      baseLocation[1] + (Math.random() - 0.5) * 0.01
    ];
    
    // Generate hospital location (different from patient location)
    const hospitalLocation = [
      baseLocation[0] + (Math.random() - 0.5) * 0.02,
      baseLocation[1] + (Math.random() - 0.5) * 0.02
    ];

    return {
      id: emergencyId,
      location: {
        coordinates: baseLocation as [number, number]
      },
      hospital: {
        id: `HOSP${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        name: ['City General Hospital', 'Metro Medical Center', 'Emergency Care Hospital', 'LifeCare Medical', 'HealthPlus Hospital'][Math.floor(Math.random() * 5)],
        location: {
          coordinates: hospitalLocation as [number, number]
        }
      },
      ambulance: {
        id: `AMB${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        driverName: ['Rajesh Kumar', 'Amit Singh', 'Priya Sharma', 'Vikram Patel', 'Sneha Gupta'][Math.floor(Math.random() * 5)],
        driverPhone: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`,
        vehicleNumber: ['AMB-001', 'AMB-002', 'AMB-003', 'AMB-004', 'AMB-005'][Math.floor(Math.random() * 5)],
        eta: Math.floor(Math.random() * 15) + 5,
        status: 'en_route',
        location: {
          coordinates: ambulanceLocation as [number, number]
        }
      },
      status: 'active',
      createdAt: new Date().toISOString()
    };
  };

  // Enhanced ambulance movement simulation
  const simulateAmbulanceMovement = () => {
    if (!emergencyData) return;

    const emergencyCoords = emergencyData.location.coordinates;
    const currentCoords = ambulanceLocation?.coordinates || emergencyData.ambulance.location.coordinates;
    
    // Calculate direction towards emergency location
    const dx = emergencyCoords[0] - currentCoords[0];
    const dy = emergencyCoords[1] - currentCoords[1];
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // More realistic movement speed based on distance
    const baseMoveSpeed = 0.00005; // Base movement speed
    const urgencyFactor = Math.min(distance * 1000, 2); // Increase speed when far
    const moveSpeed = baseMoveSpeed * (1 + urgencyFactor);
    
    // Move ambulance towards emergency location
    const newX = currentCoords[0] + (dx / distance) * moveSpeed;
    const newY = currentCoords[1] + (dy / distance) * moveSpeed;
    
    // Check if ambulance has arrived at patient
    if (distance < 0.0005) {
      setStatus('arrived');
      setEta(0);
      setSpeed(0);
      setAmbulanceToPatientETA(0);
      setAmbulanceToPatientDistance(0);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }
    
    // More realistic speed calculation
    const baseSpeed = 45; // Base speed in km/h
    const speedVariation = Math.sin(Date.now() / 10000) * 10; // Natural speed variation
    const distanceFactor = Math.max(0.5, 1 - (distance * 100)); // Slow down when close
    const currentSpeed = Math.max(20, baseSpeed + speedVariation) * distanceFactor;
    
    const newLocation: AmbulanceLocation = {
      coordinates: [newX, newY],
      speed: currentSpeed,
      heading: Math.atan2(dy, dx) * 180 / Math.PI,
      timestamp: new Date().toISOString()
    };
    
    setAmbulanceLocation(newLocation);
    setRoute(prev => [...prev, [newX, newY]]);
    setAmbulanceRoute(prev => [...prev, [newX, newY]]);
    
    // Update all calculations
    updateCalculations();
    
    // Update status based on progress
    const progress = 1 - (distance / 0.01); // Progress percentage
    if (progress > 0.8) {
      setStatus('en_route');
    } else if (progress > 0.5) {
      setStatus('en_route');
    } else {
      setStatus('en_route');
    }
  };

  // Load emergency data with enhanced reliability
  useEffect(() => {
    const loadEmergencyData = () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Generate prototype data directly (no API calls)
        const data = generatePrototypeData();
        setEmergencyData(data);
        
        // Initialize ambulance location with realistic starting data
        const initialAmbulanceLocation: AmbulanceLocation = {
          coordinates: data.ambulance.location.coordinates,
          speed: 45, // Start with realistic speed
          heading: 0,
          timestamp: new Date().toISOString()
        };
        setAmbulanceLocation(initialAmbulanceLocation);
        
        // Initialize patient-to-hospital route
        setPatientToHospitalRoute([data.location.coordinates, data.hospital.location.coordinates]);
        
        // Initialize ambulance route with starting point
        setAmbulanceRoute([data.ambulance.location.coordinates]);
        
        // Initial calculations with delay to ensure state is set
        setTimeout(() => {
          updateCalculations();
        }, 200);
        
        // Start simulation with 5-second updates for more responsive tracking
        intervalRef.current = setInterval(simulateAmbulanceMovement, 5000);
        
        // Set initial status
        setStatus('en_route');
        
      } catch (err) {
        setError('Failed to initialize tracking data. Please refresh the page.');
        console.error('Error loading emergency data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    // Add a small delay to ensure component is fully mounted
    const timeoutId = setTimeout(loadEmergencyData, 100);

    return () => {
      clearTimeout(timeoutId);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [emergencyId]);

  const handleRefresh = () => {
    if (emergencyData && ambulanceLocation) {
      // Force update calculations
      updateCalculations();
      
      // Trigger movement simulation
      simulateAmbulanceMovement();
      
      // Update last refresh time
      console.log('Tracking data refreshed at:', new Date().toLocaleTimeString());
    }
  };

  // Auto-refresh every 30 seconds to keep data current
  useEffect(() => {
    const autoRefreshInterval = setInterval(() => {
      if (emergencyData && !isLoading) {
        updateCalculations();
      }
    }, 30000); // 30 seconds

    return () => clearInterval(autoRefreshInterval);
  }, [emergencyData, isLoading]);

  const handleCallDriver = () => {
    if (emergencyData?.ambulance.driverPhone) {
      window.open(`tel:${emergencyData.ambulance.driverPhone}`, '_blank');
    }
  };

  const handleSMSDriver = () => {
    if (emergencyData?.ambulance.driverPhone) {
      window.open(`sms:${emergencyData.ambulance.driverPhone}`, '_blank');
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <LinearProgress sx={{ mb: 2 }} />
        <Typography variant="h6">Loading live tracking...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </Box>
    );
  }

  if (!emergencyData) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress sx={{ mb: 2 }} />
        <Typography variant="h6">Loading emergency data...</Typography>
      </Box>
    );
  }

  const emergencyCoords = emergencyData.location.coordinates;
  const ambulanceCoords = ambulanceLocation?.coordinates || emergencyData.ambulance.location.coordinates;

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Card sx={{ m: 2, mb: 1 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center' }}>
                <AmbulanceIcon sx={{ mr: 1, color: 'primary.main' }} />
                Live Ambulance Tracking
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, flexWrap: 'wrap', gap: 1 }}>
                <Chip
                  label={`Status: ${status.toUpperCase()}`}
                  color={status === 'arrived' ? "success" : "primary"}
                  size="small"
                />
                <Typography variant="caption" color="text.secondary">
                  Emergency ID: {emergencyData.id}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Last Update: {new Date().toLocaleTimeString()}
                </Typography>
              </Box>
            </Box>
            <Box>
              <Tooltip title="Refresh">
                <IconButton onClick={handleRefresh} color="primary">
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Enhanced Status and Info */}
          <Grid container spacing={2}>
            {/* Ambulance to Patient */}
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center', p: 2, backgroundColor: '#e3f2fd', borderRadius: 2, border: '2px solid #2196f3' }}>
                <Typography variant="h6" color="primary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                  🚑 Ambulance to Patient
                </Typography>
                <Typography variant="h5" color="primary" fontWeight="bold">
                  {ambulanceToPatientETA} min
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {ambulanceToPatientDistance.toFixed(1)} km
                </Typography>
              </Box>
            </Grid>
            
            {/* Patient to Hospital */}
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center', p: 2, backgroundColor: '#ffebee', borderRadius: 2, border: '2px solid #f44336' }}>
                <Typography variant="h6" color="error" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                  🧑‍🦽 Patient to Hospital
                </Typography>
                <Typography variant="h5" color="error" fontWeight="bold">
                  {patientToHospitalETA} min
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {patientToHospitalDistance.toFixed(1)} km
                </Typography>
              </Box>
            </Grid>
            
            {/* Total ETA */}
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center', p: 2, backgroundColor: '#f3e5f5', borderRadius: 2, border: '2px solid #9c27b0' }}>
                <Typography variant="h6" color="secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                  ⏱️ Total Journey
                </Typography>
                <Typography variant="h5" color="secondary" fontWeight="bold">
                  {totalETA} min
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Ambulance to Hospital
                </Typography>
              </Box>
            </Grid>
            
            {/* Current Status */}
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center', p: 2, backgroundColor: '#e8f5e8', borderRadius: 2, border: '2px solid #4caf50' }}>
                <Typography variant="h6" color="success.main" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                  📍 Current Status
                </Typography>
                <Chip
                  label={status.toUpperCase()}
                  color={status === 'arrived' ? 'success' : 'primary'}
                  icon={status === 'arrived' ? <CheckCircleIcon /> : <NavigationIcon />}
                  sx={{ fontWeight: 'bold' }}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {speed.toFixed(0)} km/h
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* Driver Info */}
          <Box sx={{ mt: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Driver Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2">
                  <strong>Driver:</strong> {emergencyData.ambulance.driverName}
                </Typography>
                <Typography variant="body2">
                  <strong>Vehicle:</strong> {emergencyData.ambulance.vehicleNumber}
                </Typography>
                <Typography variant="body2">
                  <strong>Ambulance ID:</strong> #{emergencyData.ambulance.id}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<PhoneIcon />}
                    onClick={handleCallDriver}
                  >
                    Call
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<SmsIcon />}
                    onClick={handleSMSDriver}
                  >
                    SMS
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>






    </Box>
  );
};

export default PrototypeLiveTracking;
