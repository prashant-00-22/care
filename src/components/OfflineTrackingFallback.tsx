import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Alert,
  Button,
  Grid,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  DirectionsCar as AmbulanceIcon,
  Phone as PhoneIcon,
  Sms as SmsIcon,
  Refresh as RefreshIcon,
  OfflineBolt as OfflineIcon,
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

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

interface OfflineTrackingFallbackProps {
  emergencyId: string;
  onRetry?: () => void;
}

const OfflineTrackingFallback: React.FC<OfflineTrackingFallbackProps> = ({
  emergencyId,
  onRetry
}) => {
  const [emergencyData, setEmergencyData] = useState<EmergencyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const loadEmergencyData = async () => {
    try {
      setIsLoading(true);
      setError('');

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

      setEmergencyData(response.data);
      setLastUpdate(new Date());
    } catch (error: any) {
      setError(error?.response?.data?.error || 'Failed to load emergency data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEmergencyData();
    
    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      loadEmergencyData();
    }, 30000);

    return () => clearInterval(interval);
  }, [emergencyId]);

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
    if (!emergencyData || !emergencyData.assignedAmbulance) return 'Calculating...';
    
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

    const distance = calculateDistance(
      emergencyData.location.coordinates[1],
      emergencyData.location.coordinates[0],
      emergencyData.assignedAmbulance.location.coordinates[1],
      emergencyData.assignedAmbulance.location.coordinates[0]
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

  if (isLoading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography>Loading emergency data...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={loadEmergencyData} startIcon={<RefreshIcon />}>
          Retry
        </Button>
      </Box>
    );
  }

  if (!emergencyData) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">No emergency data available</Typography>
      </Box>
    );
  }

  const mapCenter: [number, number] = emergencyData.assignedAmbulance?.location.coordinates || emergencyData.location.coordinates;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" gutterBottom>
              🚑 Emergency Tracking (Offline Mode)
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Chip 
                label={emergencyData.status} 
                color={getStatusColor(emergencyData.status)}
                size="small"
              />
              <Chip 
                label="Offline Mode" 
                color="warning"
                size="small"
                icon={<OfflineIcon />}
              />
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Refresh Data">
              <IconButton onClick={loadEmergencyData} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            {onRetry && (
              <Button onClick={onRetry} size="small" variant="outlined">
                Try Live Tracking
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {/* Offline Notice */}
      <Alert severity="warning" sx={{ m: 2, mb: 0 }}>
        <Typography variant="body2">
          🔌 Live tracking is currently unavailable. Showing last known data. Data refreshes every 30 seconds.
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
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Static Map */}
      <Box sx={{ flex: 1, minHeight: 400 }}>
        <MapContainer
          center={mapCenter}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          {/* Emergency Location */}
          <Marker position={emergencyData.location.coordinates}>
            <Popup>
              <Box>
                <Typography variant="subtitle2">🚨 Emergency Location</Typography>
                <Typography variant="body2">
                  {emergencyData.location.address ? 
                    `${emergencyData.location.address.street}, ${emergencyData.location.address.city}` :
                    'Emergency Location'
                  }
                </Typography>
              </Box>
            </Popup>
          </Marker>

          {/* Ambulance Location */}
          {emergencyData.assignedAmbulance && (
            <Marker position={emergencyData.assignedAmbulance.location.coordinates}>
              <Popup>
                <Box>
                  <Typography variant="subtitle2">🚑 Ambulance</Typography>
                  <Typography variant="body2">
                    {emergencyData.assignedAmbulance.vehicleNumber}
                  </Typography>
                  <Typography variant="body2">
                    Driver: {emergencyData.assignedAmbulance.driver.name}
                  </Typography>
                </Box>
              </Popup>
            </Marker>
          )}

          {/* Hospital Location */}
          {emergencyData.assignedHospital && (
            <Marker position={[
              emergencyData.assignedHospital.address.street.includes(',') ? 
                parseFloat(emergencyData.assignedHospital.address.street.split(',')[0]) : 0,
              emergencyData.assignedHospital.address.street.includes(',') ? 
                parseFloat(emergencyData.assignedHospital.address.street.split(',')[1]) : 0
            ]}>
              <Popup>
                <Box>
                  <Typography variant="subtitle2">🏥 Hospital</Typography>
                  <Typography variant="body2">
                    {emergencyData.assignedHospital.name}
                  </Typography>
                  <Typography variant="body2">
                    {emergencyData.assignedHospital.address.street}, {emergencyData.assignedHospital.address.city}
                  </Typography>
                </Box>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </Box>

      {/* Status Bar */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Last update: {lastUpdate.toLocaleTimeString()}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Offline mode - Data refreshes every 30 seconds
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default OfflineTrackingFallback;
