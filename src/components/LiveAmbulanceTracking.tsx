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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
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
} from '@mui/icons-material';
import io, { Socket } from 'socket.io-client';
import axios from 'axios';
import OfflineTrackingFallback from './OfflineTrackingFallback';

interface AmbulanceLocation {
  coordinates: [number, number];
  speed: number;
  heading: number;
  timestamp: string;
}

interface EmergencyData {
  id: string;
  status: string;
  location: {
    coordinates: [number, number];
    address?: {
      street: string;
      city: string;
      state: string;
    };
  };
  assignedAmbulance?: {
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
    status: string;
    location: {
      coordinates: [number, number];
    };
    estimatedArrival?: string;
  };
  assignedHospital?: {
    id: string;
    name: string;
    address: {
      street: string;
      city: string;
      state: string;
    };
    contact: {
      phone: string;
    };
  };
  estimatedArrival?: {
    ambulance?: string;
    hospital?: string;
  };
}

interface LiveAmbulanceTrackingProps {
  emergencyId: string;
  onClose?: () => void;
  userLocation?: { coordinates: [number, number] } | null;
}

const LiveAmbulanceTracking: React.FC<LiveAmbulanceTrackingProps> = ({
  emergencyId,
  onClose,
  userLocation
}) => {
  const [emergencyData, setEmergencyData] = useState<EmergencyData | null>(null);
  const [ambulanceLocation, setAmbulanceLocation] = useState<AmbulanceLocation | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [useOfflineMode, setUseOfflineMode] = useState(false);

  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    initializeTracking();
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [emergencyId]);

  const initializeTracking = async () => {
    try {
      setIsLoading(true);
      setError('');

      // Load emergency data
      await loadEmergencyData();

      // Initialize socket connection with fallback
      try {
        initializeSocketConnection();
      } catch (socketError) {
        console.warn('Socket connection failed, using fallback mode:', socketError);
        setError('Live tracking unavailable. Showing static data.');
        setIsConnected(false);
      }

    } catch (error: any) {
      console.error('Failed to initialize tracking:', error);
      setError(error?.response?.data?.error || 'Failed to initialize tracking. Please check your connection.');
      setIsLoading(false);
    }
  };

  const loadEmergencyData = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/emergency/${emergencyId}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      const emergency = response.data;
      setEmergencyData(emergency);

      // Set initial ambulance location if available
      if (emergency.assignedAmbulance?.location) {
        setAmbulanceLocation({
          coordinates: emergency.assignedAmbulance.location.coordinates,
          speed: 0,
          heading: 0,
          timestamp: new Date().toISOString()
        });
      }

      setIsLoading(false);
    } catch (error: any) {
      throw new Error(error?.response?.data?.error || 'Failed to load emergency data');
    }
  };

  const initializeSocketConnection = () => {
    const socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
      transports: ['websocket', 'polling'],
      timeout: 10000,
      forceNew: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to tracking server');
      setIsConnected(true);

      // Join emergency room
      socket.emit('join-emergency', emergencyId);

      // Start live tracking
      socket.emit('start-live-tracking', {
        emergencyId,
        userId: localStorage.getItem('userId')
      });
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from tracking server');
      setIsConnected(false);
    });

    socket.on('ambulance-location-update', (data) => {
      console.log('Ambulance location update:', data);
      setAmbulanceLocation({
        coordinates: data.location,
        speed: data.speed,
        heading: data.heading,
        timestamp: data.timestamp
      });
    });

    socket.on('status-updated', (data) => {
      console.log('Emergency status update:', data);
      if (emergencyData) {
        setEmergencyData(prev => prev ? { ...prev, status: data.status } : null);
      }
    });

    socket.on('tracking-data', (data) => {
      console.log('Tracking data received:', data);
      if (data.ambulanceLocation) {
        setAmbulanceLocation(data.ambulanceLocation);
      }
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setError('Failed to connect to tracking server. Please check your internet connection.');
      setIsConnected(false);
    });

    socket.on('reconnect', (attemptNumber) => {
      console.log('Reconnected to tracking server after', attemptNumber, 'attempts');
      setIsConnected(true);
      setError('');
      // Rejoin emergency room after reconnection
      socket.emit('join-emergency', emergencyId);
      socket.emit('start-live-tracking', {
        emergencyId,
        userId: localStorage.getItem('userId')
      });
    });

    socket.on('reconnect_error', (error) => {
      console.error('Reconnection error:', error);
      setError('Lost connection to tracking server. Attempting to reconnect...');
    });

    socket.on('reconnect_failed', () => {
      console.error('Failed to reconnect to tracking server');
      setError('Unable to connect to tracking server. Switching to offline mode.');
      setIsConnected(false);
      setUseOfflineMode(true);
    });
  };

  const refreshData = async () => {
    try {
      setError('');
      setIsLoading(true);
      await loadEmergencyData();
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit('request-live-data', { emergencyId });
      } else {
        // Reconnect if socket is not connected
        initializeSocketConnection();
      }
    } catch (error: any) {
      setError(error.message);
      setIsLoading(false);
    }
  };

  const retryLiveTracking = () => {
    setUseOfflineMode(false);
    setError('');
    setIsLoading(true);
    initializeTracking();
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const getETA = (): string => {
    if (!emergencyData?.assignedAmbulance?.estimatedArrival) return 'Calculating...';

    const eta = new Date(emergencyData.assignedAmbulance.estimatedArrival);
    const now = new Date();
    const diffMs = eta.getTime() - now.getTime();

    if (diffMs <= 0) return 'Arriving now';

    const diffMins = Math.ceil(diffMs / (1000 * 60));
    return `${diffMins} minutes`;
  };

  const getDistance = (): string => {
    if (!emergencyData || !ambulanceLocation) return 'Calculating...';

    const distance = calculateDistance(
      emergencyData.location.coordinates[1],
      emergencyData.location.coordinates[0],
      ambulanceLocation.coordinates[1],
      ambulanceLocation.coordinates[0]
    );

    return `${distance.toFixed(1)} km`;
  };

  const getStatusColor = (status: string): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
    switch (status.toLowerCase()) {
      case 'dispatched': return 'info';
      case 'en-route': return 'primary';
      case 'arrived': return 'success';
      case 'completed': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getSpeedColor = (speed: number): string => {
    if (speed === 0) return '#f44336'; // Red for stopped
    if (speed < 30) return '#ff9800'; // Orange for slow
    if (speed < 60) return '#4caf50'; // Green for normal
    return '#2196f3'; // Blue for fast
  };

  // Show offline fallback if we're in offline mode or have persistent connection issues
  if (useOfflineMode) {
    return (
      <OfflineTrackingFallback
        emergencyId={emergencyId}
        onRetry={retryLiveTracking}
      />
    );
  }

  if (isLoading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <LinearProgress sx={{ mb: 2 }} />
        <Typography>Loading emergency tracking data...</Typography>
      </Box>
    );
  }

  if (error && !emergencyData) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" onClick={refreshData} startIcon={<RefreshIcon />}>
            Retry
          </Button>
          <Button variant="outlined" onClick={() => setUseOfflineMode(true)}>
            Use Offline Mode
          </Button>
        </Box>
      </Box>
    );
  }

  if (!emergencyData) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">No emergency data available</Typography>
        <Button variant="outlined" onClick={() => setUseOfflineMode(true)} sx={{ mt: 2 }}>
          Try Offline Mode
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" gutterBottom>
              🚑 Live Ambulance Tracking
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Chip
                label={emergencyData.status}
                color={getStatusColor(emergencyData.status)}
                size="small"
              />
              <Chip
                label={isConnected ? 'Connected' : 'Disconnected'}
                color={isConnected ? 'success' : 'error'}
                size="small"
              />
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Refresh Data">
              <IconButton onClick={refreshData} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            {onClose && (
              <Button onClick={onClose} size="small">
                Close
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {/* Connection Status */}
      <Alert
        severity={isConnected ? "success" : "warning"}
        sx={{ m: 2, mb: 0 }}
        action={
          !isConnected ? (
            <Button color="inherit" size="small" onClick={refreshData}>
              Retry Connection
            </Button>
          ) : undefined
        }
      >
        <Typography variant="body2">
          {isConnected ? '🟢 Connected to live tracking server' : '🟡 Connecting to live tracking server...'}
        </Typography>
      </Alert>

      {/* Emergency Info */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Emergency ID: {emergencyData.id}
            </Typography>
            <Typography variant="body2">
              📍 {emergencyData.location.address ?
                `${emergencyData.location.address.street}, ${emergencyData.location.address.city}` :
                `${emergencyData.location.coordinates[1].toFixed(6)}, ${emergencyData.location.coordinates[0].toFixed(6)}`
              }
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Distance: {getDistance()}
            </Typography>
            <Typography variant="body2">
              ⏱️ ETA: {getETA()}
            </Typography>
          </Grid>
        </Grid>
      </Box>

      {/* Ambulance Info */}
      {emergencyData.assignedAmbulance && (
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Ambulance: {emergencyData.assignedAmbulance.vehicleNumber}
              </Typography>
              <Typography variant="body2">
                👨‍⚕️ Driver: {emergencyData.assignedAmbulance.driver.name}
              </Typography>
              <Typography variant="body2">
                📞 {emergencyData.assignedAmbulance.driver.phone}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <Button
                  size="small"
                  startIcon={<PhoneIcon />}
                  href={`tel:${emergencyData.assignedAmbulance.driver.phone}`}
                >
                  Call
                </Button>
                <Button
                  size="small"
                  startIcon={<SmsIcon />}
                  href={`sms:${emergencyData.assignedAmbulance.driver.phone}`}
                >
                  SMS
                </Button>
              </Box>
              {ambulanceLocation && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SpeedIcon sx={{ color: getSpeedColor(ambulanceLocation.speed) }} />
                  <Typography variant="body2">
                    {ambulanceLocation.speed.toFixed(0)} km/h
                  </Typography>
                  <NavigationIcon sx={{ transform: `rotate(${ambulanceLocation.heading}deg)` }} />
                </Box>
              )}
            </Grid>
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default LiveAmbulanceTracking;
