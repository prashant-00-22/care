import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Breadcrumbs,
  Link,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  LinearProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import {
  LocationOn as LocationIcon,
  DirectionsCar as AmbulanceIcon,
  Speed as SpeedIcon,
  Navigation as NavigationIcon,
  Refresh as RefreshIcon,
  Fullscreen as FullscreenIcon,
  Phone as PhoneIcon,
  Sms as SmsIcon,
  AccessTime as TimeIcon,
  Route as RouteIcon,
  Person as PersonIcon,
  LocalHospital as HospitalIcon,
  Info as InfoIcon,
  LocationOn as LocationOnIcon,
  AccessTime as AccessTimeIcon,
  NotificationsActive as NotificationsActiveIcon,
  DirectionsCar as DirectionsCarIcon,
  LocalHospital as LocalHospitalIcon,
  Directions as DirectionsIcon,
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Popup, Polyline, LayersControl, ScaleControl, AttributionControl } from 'react-leaflet';
import L from 'leaflet';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Mock data for prototype demo
const mockEmergencyData = {
  id: 'EMG-DEMO-001',
  status: 'en-route',
  location: {
    coordinates: [77.5946, 12.9716], // Bangalore coordinates
    address: {
      street: 'MG Road',
      city: 'Bangalore',
      state: 'Karnataka'
    }
  },
  assignedAmbulance: {
    id: 'AMB-001',
    vehicleNumber: 'KA-01-AB-1234',
    driver: {
      name: 'Rajesh Kumar',
      phone: '+91-9876543210'
    },
    crew: [
      { name: 'Priya Sharma', role: 'Paramedic' },
      { name: 'Amit Singh', role: 'Assistant' }
    ],
    status: 'en-route',
    location: {
      coordinates: [77.5946, 12.9716]
    },
    estimatedArrival: new Date(Date.now() + 15 * 60 * 1000).toISOString() // 15 minutes from now
  },
  assignedHospital: {
    id: 'HOSP-001',
    name: 'Apollo Hospitals',
    address: {
      street: '154/11, Bannerghatta Road',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    contact: {
      phone: '+91-80-2630-4050'
    }
  }
};

const LiveTrackingTestPage: React.FC = () => {
  const [isTracking, setIsTracking] = useState(false);
  const [ambulancePosition, setAmbulancePosition] = useState<[number, number]>([77.5946, 12.9716]);
  const [routePath, setRoutePath] = useState<[number, number][]>([]);
  const [eta, setEta] = useState(15);
  const [status, setStatus] = useState('en-route');
  const [speed, setSpeed] = useState(45);
  const [showFullscreenMap, setShowFullscreenMap] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [showIndiaMap, setShowIndiaMap] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Get user's current location
  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([longitude, latitude]);
          setLocationError(null);
        },
        (error) => {
          console.error('Error getting location:', error);
          setLocationError('Unable to get your location. Please check your browser permissions.');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    } else {
      setLocationError('Geolocation is not supported by this browser.');
    }
  };

  // Get user location on component mount
  useEffect(() => {
    getUserLocation();
  }, []);

  // Simulate ambulance movement for demo
  useEffect(() => {
    if (!isTracking) return;

    const interval = setInterval(() => {
      setAmbulancePosition(prev => {
        const [lng, lat] = prev;
        // Move slightly towards the emergency location
        const newLng = lng + (Math.random() - 0.5) * 0.001;
        const newLat = lat + (Math.random() - 0.5) * 0.001;
        const newPosition: [number, number] = [newLng, newLat];

        // Update route path with new position
        setRoutePath(prev => [...prev, newPosition]);

        return newPosition;
      });

      // Update ETA
      setEta(prev => {
        const newEta = Math.max(0, prev - 0.5);
        // Update status based on ETA
        if (newEta <= 2) {
          setStatus('arrived');
        } else if (newEta <= 5) {
          setStatus('nearby');
        }
        return newEta;
      });

      // Update speed
      setSpeed(35 + Math.random() * 20);

      setLastUpdate(new Date());
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, [isTracking]);

  const handleStartTracking = () => {
    setIsTracking(true);
    setRoutePath([ambulancePosition]);
    setStatus('en-route');
    setEta(15);
  };

  const handleStopTracking = () => {
    setIsTracking(false);
    setRoutePath([]);
    setStatus('completed');
  };

  const handleRefresh = () => {
    setLastUpdate(new Date());
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'en-route': return 'primary';
      case 'nearby': return 'warning';
      case 'arrived': return 'success';
      case 'completed': return 'success';
      default: return 'default';
    }
  };

  const emergencyLocation: [number, number] = [77.5946, 12.9716];
  const hospitalLocation: [number, number] = [77.5946, 12.9716]; // Same as emergency for demo

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Breadcrumbs aria-label="breadcrumb">
            <Link component={RouterLink} to="/" color="inherit">
              Dashboard
            </Link>
            <Typography color="text.primary">Track Response</Typography>
          </Breadcrumbs>
        </Box>

        <Typography variant="h4" component="h1" gutterBottom>
          🚑 Ambulance Tracking
        </Typography>

        <Typography variant="body1" paragraph>
          Real-time ambulance tracking system for emergency response coordination.
        </Typography>

        {/* Control Panel */}
        <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleStartTracking}
            disabled={isTracking}
            startIcon={<NavigationIcon />}
          >
            Start Tracking
          </Button>

          <Button
            variant="outlined"
            color="secondary"
            onClick={handleStopTracking}
            disabled={!isTracking}
          >
            Stop Tracking
          </Button>

          <Button
            variant="outlined"
            onClick={handleRefresh}
            startIcon={<RefreshIcon />}
          >
            Refresh
          </Button>

          <Button
            variant={showIndiaMap ? "contained" : "outlined"}
            onClick={() => setShowIndiaMap(!showIndiaMap)}
            startIcon={<LocationIcon />}
          >
            {showIndiaMap ? 'Show Tracking' : 'India Map'}
          </Button>

          <Button
            variant="outlined"
            onClick={getUserLocation}
            startIcon={<LocationOnIcon />}
            disabled={!navigator.geolocation}
          >
            Get My Location
          </Button>

          <Tooltip title="Fullscreen Map">
            <IconButton onClick={() => setShowFullscreenMap(true)}>
              <FullscreenIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Location Error Alert */}
        {locationError && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {locationError}
          </Alert>
        )}

        {/* User Location Display */}
        {userLocation && (
          <Alert severity="info" sx={{ mb: 2 }}>
            📍 Your current location: {userLocation[1].toFixed(4)}, {userLocation[0].toFixed(4)}
          </Alert>
        )}

        {/* Status Display */}
        {isTracking && (
          <Box sx={{ mb: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ textAlign: 'center' }}>
                  <CardContent>
                    <Chip
                      label={status.toUpperCase()}
                      color={getStatusColor(status)}
                      sx={{ mb: 1 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Status
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ textAlign: 'center' }}>
                  <CardContent>
                    <Typography variant="h6" color="primary">
                      {Math.round(eta)} min
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      ETA
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ textAlign: 'center' }}>
                  <CardContent>
                    <Typography variant="h6" color="success.main">
                      {Math.round(speed)} km/h
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Speed
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ textAlign: 'center' }}>
                  <CardContent>
                    <Typography variant="h6" color="info.main">
                      {routePath.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Route Points
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Emergency Details */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <LocationIcon sx={{ mr: 1 }} />
                  Emergency Location
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📍 {mockEmergencyData.location.address.street}, {mockEmergencyData.location.address.city}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  🆔 Emergency ID: {mockEmergencyData.id}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <AmbulanceIcon sx={{ mr: 1 }} />
                  Ambulance Details
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  🚐 Vehicle: {mockEmergencyData.assignedAmbulance.vehicleNumber}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  👨‍⚕️ Driver: {mockEmergencyData.assignedAmbulance.driver.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📞 Phone: {mockEmergencyData.assignedAmbulance.driver.phone}
                </Typography>
                <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                  <Button size="small" variant="outlined" startIcon={<PhoneIcon />}>
                    Call Driver
                  </Button>
                  <Button size="small" variant="outlined" startIcon={<SmsIcon />}>
                    SMS
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Hospital Details */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <HospitalIcon sx={{ mr: 1 }} />
              Assigned Hospital
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  🏥 Name: {mockEmergencyData.assignedHospital.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📍 Address: {mockEmergencyData.assignedHospital.address.street}, {mockEmergencyData.assignedHospital.address.city}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  📞 Phone: {mockEmergencyData.assignedHospital.contact.phone}
                </Typography>
                <Button size="small" variant="outlined" startIcon={<PhoneIcon />} sx={{ mt: 1 }}>
                  Call Hospital
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Enhanced Map */}
        <Box sx={{ height: 600, borderRadius: 2, overflow: 'hidden', border: '2px solid #e0e0e0', boxShadow: 3, position: 'relative' }}>
          {showIndiaMap ? (
            <MapContainer
              center={[22.9734, 78.6569]} // Center of India
              zoom={5}
              style={{ height: '100%', width: '100%' }}
              zoomControl={true}
              attributionControl={false}
            >
              <ScaleControl position="bottomleft" />
              <AttributionControl position="bottomright" />

              <LayersControl position="topright">
                <LayersControl.BaseLayer checked name="OpenStreetMap">
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                </LayersControl.BaseLayer>
                <LayersControl.BaseLayer name="Satellite">
                  <TileLayer
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    attribution='&copy; <a href="https://www.arcgis.com/">Esri</a> &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                  />
                </LayersControl.BaseLayer>
                <LayersControl.BaseLayer name="Terrain">
                  <TileLayer
                    url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.opentopomap.org/">OpenTopoMap</a> contributors'
                  />
                </LayersControl.BaseLayer>
              </LayersControl>
            </MapContainer>
          ) : (
            <MapContainer
              center={isTracking ? ambulancePosition : emergencyLocation}
              zoom={14}
              style={{ height: '100%', width: '100%' }}
              zoomControl={true}
              attributionControl={false}
            >
            <ScaleControl position="bottomleft" />
            <AttributionControl position="bottomright" />

            <LayersControl position="topright">
              <LayersControl.BaseLayer checked name="OpenStreetMap">
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
              </LayersControl.BaseLayer>
              <LayersControl.BaseLayer name="Satellite">
                <TileLayer
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  attribution='&copy; <a href="https://www.arcgis.com/">Esri</a> &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                />
              </LayersControl.BaseLayer>
              <LayersControl.BaseLayer name="Terrain">
                <TileLayer
                  url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.opentopomap.org/">OpenTopoMap</a> contributors'
                />
              </LayersControl.BaseLayer>

              {/* Emergency Location Marker */}
              <LayersControl.Overlay checked name="Emergency Location">
                <Marker position={emergencyLocation} icon={L.divIcon({
                  html: '<div style="background: radial-gradient(circle, #ff4444 0%, #cc0000 100%); width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; font-size: 14px; color: white;">🚨</div>',
                  className: 'emergency-marker',
                  iconSize: [24, 24],
                  iconAnchor: [12, 12]
                })}>
                  <Popup>
                    <Box sx={{ p: 2, minWidth: 280 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#d32f2f', display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        🚨 Emergency Location
                      </Typography>
                      <Grid container spacing={1}>
                        <Grid item xs={12}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocationOnIcon fontSize="small" color="error" />
                            <strong>Address:</strong> {mockEmergencyData.location.address.street}, {mockEmergencyData.location.address.city}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <InfoIcon fontSize="small" color="error" />
                            <strong>Emergency ID:</strong> {mockEmergencyData.id}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AccessTimeIcon fontSize="small" color="error" />
                            <strong>Status:</strong> <Chip label={mockEmergencyData.status} size="small" color="error" />
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <NotificationsActiveIcon fontSize="small" color="error" />
                            <strong>Reported:</strong> {new Date().toLocaleString()}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                  </Popup>
                </Marker>
              </LayersControl.Overlay>

              {/* Ambulance Location Marker */}
              {isTracking && (
                <LayersControl.Overlay checked name="Ambulance Location">
                  <Marker position={ambulancePosition} icon={L.divIcon({
                    html: `<div style="background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%); width: 28px; height: 28px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; font-size: 16px; color: white; position: relative;">🚑<div style="position: absolute; top: -6px; left: 8px; width: 0; height: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-bottom: 10px solid #4caf50;"></div></div>`,
                    className: 'ambulance-marker',
                    iconSize: [28, 28],
                    iconAnchor: [14, 24]
                  })}>
                    <Popup>
                      <Box sx={{ p: 2, minWidth: 300 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#2e7d32', display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                          🚑 Ambulance Active
                        </Typography>
                        <Grid container spacing={1}>
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <DirectionsCarIcon fontSize="small" color="success" />
                              <strong>Vehicle:</strong> {mockEmergencyData.assignedAmbulance.vehicleNumber}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <PersonIcon fontSize="small" color="success" />
                              <strong>Driver:</strong> {mockEmergencyData.assignedAmbulance.driver.name}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <PhoneIcon fontSize="small" color="success" />
                              <strong>Phone:</strong> {mockEmergencyData.assignedAmbulance.driver.phone}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <SpeedIcon fontSize="small" color="success" />
                              <strong>Speed:</strong> {Math.round(speed)} km/h
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <AccessTimeIcon fontSize="small" color="success" />
                              <strong>ETA:</strong> {Math.round(eta)} minutes
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <InfoIcon fontSize="small" color="success" />
                              <strong>Status:</strong> <Chip label={status} size="small" color={getStatusColor(status)} />
                            </Typography>
                          </Grid>
                        </Grid>
                        <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                          <Button size="small" variant="outlined" startIcon={<PhoneIcon />} color="success">
                            Call Driver
                          </Button>
                          <Button size="small" variant="outlined" startIcon={<SmsIcon />} color="success">
                            SMS
                          </Button>
                        </Box>
                      </Box>
                    </Popup>
                  </Marker>
                </LayersControl.Overlay>
              )}

              {/* Hospital Location Marker */}
              <LayersControl.Overlay checked name="Hospital Location">
                <Marker position={hospitalLocation} icon={L.divIcon({
                  html: '<div style="background: linear-gradient(135deg, #2196f3 0%, #42a5f5 100%); width: 24px; height: 24px; border-radius: 8px; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; font-size: 14px; color: white;">🏥</div>',
                  className: 'hospital-marker',
                  iconSize: [24, 24],
                  iconAnchor: [12, 12]
                })}>
                  <Popup>
                    <Box sx={{ p: 2, minWidth: 280 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2', display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        🏥 Destination Hospital
                      </Typography>
                      <Grid container spacing={1}>
                        <Grid item xs={12}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocalHospitalIcon fontSize="small" color="primary" />
                            <strong>Name:</strong> {mockEmergencyData.assignedHospital.name}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocationOnIcon fontSize="small" color="primary" />
                            <strong>Address:</strong> {mockEmergencyData.assignedHospital.address.street}, {mockEmergencyData.assignedHospital.address.city}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PhoneIcon fontSize="small" color="primary" />
                            <strong>Phone:</strong> {mockEmergencyData.assignedHospital.contact.phone}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AccessTimeIcon fontSize="small" color="primary" />
                            <strong>Distance:</strong> ~2.5 km from emergency
                          </Typography>
                        </Grid>
                      </Grid>
                      <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                        <Button size="small" variant="outlined" startIcon={<PhoneIcon />} color="primary">
                          Call Hospital
                        </Button>
                        <Button size="small" variant="outlined" startIcon={<DirectionsIcon />} color="primary">
                          Directions
                        </Button>
                      </Box>
                    </Box>
                  </Popup>
                </Marker>
              </LayersControl.Overlay>

              {/* Route Path */}
              {routePath.length > 1 && (
                <LayersControl.Overlay checked name="Travelled Route">
                  <Polyline
                    positions={routePath}
                    color="#ff9800"
                    weight={6}
                    opacity={0.9}
                    dashArray="15, 10"
                  />
                </LayersControl.Overlay>
              )}

              {/* Current Route Line */}
              {isTracking && routePath.length > 0 && (
                <LayersControl.Overlay checked name="Active Route">
                  <Polyline
                    positions={[ambulancePosition, emergencyLocation]}
                    color="#4caf50"
                    weight={4}
                    opacity={0.8}
                    dashArray="8, 8"
                  />
                </LayersControl.Overlay>
              )}
            </LayersControl>
          </MapContainer>
          )}

          {/* Map Legend */}
          <Box sx={{
            position: 'absolute',
            bottom: 10,
            left: 10,
            bgcolor: 'rgba(255, 255, 255, 0.95)',
            borderRadius: 2,
            p: 2,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1000,
            maxWidth: 200
          }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
              Map Legend
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#d32f2f' }} />
                <Typography variant="caption">Emergency</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#4caf50' }} />
                <Typography variant="caption">Ambulance</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 12, height: 12, borderRadius: 1, bgcolor: '#2196f3' }} />
                <Typography variant="caption">Hospital</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 4, height: 12, bgcolor: '#ff9800', borderRadius: 1 }} />
                <Typography variant="caption">Route</Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Status Bar */}
        <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid #e0e0e0' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Last update: {lastUpdate.toLocaleTimeString()}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <RouteIcon color="action" />
              <Typography variant="body2" color="text.secondary">
                {routePath.length} location points tracked
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Fullscreen Map Dialog */}
        <Dialog
          open={showFullscreenMap}
          onClose={() => setShowFullscreenMap(false)}
          maxWidth={false}
          fullWidth
          PaperProps={{
            sx: { height: '90vh', width: '90vw' }
          }}
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">Ambulance Tracking - Fullscreen</Typography>
              <Button onClick={() => setShowFullscreenMap(false)}>Close</Button>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ p: 0 }}>
            <Box sx={{ height: '100%', minHeight: 600, position: 'relative' }}>
              <MapContainer
                center={isTracking ? ambulancePosition : emergencyLocation}
                zoom={15}
                style={{ height: '100%', width: '100%' }}
                zoomControl={true}
                attributionControl={false}
              >
                <ScaleControl position="bottomleft" />
                <AttributionControl position="bottomright" />

                <LayersControl position="topright">
                  <LayersControl.BaseLayer checked name="OpenStreetMap">
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                  </LayersControl.BaseLayer>
                  <LayersControl.BaseLayer name="Satellite">
                    <TileLayer
                      url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                      attribution='&copy; <a href="https://www.arcgis.com/">Esri</a> &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                    />
                  </LayersControl.BaseLayer>
                  <LayersControl.BaseLayer name="Terrain">
                    <TileLayer
                      url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.opentopomap.org/">OpenTopoMap</a> contributors'
                    />
                  </LayersControl.BaseLayer>

                  {/* Emergency Location Marker */}
                  <LayersControl.Overlay checked name="Emergency Location">
                    <Marker position={emergencyLocation} icon={L.divIcon({
                      html: '<div style="background: radial-gradient(circle, #ff4444 0%, #cc0000 100%); width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; font-size: 14px; color: white;">🚨</div>',
                      className: 'emergency-marker',
                      iconSize: [24, 24],
                      iconAnchor: [12, 12]
                    })}>
                      <Popup>
                        <Box sx={{ p: 2, minWidth: 280 }}>
                          <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#d32f2f', display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            🚨 Emergency Location
                          </Typography>
                          <Grid container spacing={1}>
                            <Grid item xs={12}>
                              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LocationOnIcon fontSize="small" color="error" />
                                <strong>Address:</strong> {mockEmergencyData.location.address.street}, {mockEmergencyData.location.address.city}
                              </Typography>
                            </Grid>
                            <Grid item xs={12}>
                              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <InfoIcon fontSize="small" color="error" />
                                <strong>Emergency ID:</strong> {mockEmergencyData.id}
                              </Typography>
                            </Grid>
                            <Grid item xs={12}>
                              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AccessTimeIcon fontSize="small" color="error" />
                                <strong>Status:</strong> <Chip label={mockEmergencyData.status} size="small" color="error" />
                              </Typography>
                            </Grid>
                          </Grid>
                        </Box>
                      </Popup>
                    </Marker>
                  </LayersControl.Overlay>

                  {/* Ambulance Location Marker */}
                  {isTracking && (
                    <LayersControl.Overlay checked name="Ambulance Location">
                      <Marker position={ambulancePosition} icon={L.divIcon({
                        html: `<div style="background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%); width: 28px; height: 28px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; font-size: 16px; color: white; position: relative;">🚑<div style="position: absolute; top: -6px; left: 8px; width: 0; height: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-bottom: 10px solid #4caf50;"></div></div>`,
                        className: 'ambulance-marker',
                        iconSize: [28, 28],
                        iconAnchor: [14, 24]
                      })}>
                        <Popup>
                          <Box sx={{ p: 2, minWidth: 300 }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#2e7d32', display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                              🚑 Ambulance Active
                            </Typography>
                            <Grid container spacing={1}>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <DirectionsCarIcon fontSize="small" color="success" />
                                  <strong>Vehicle:</strong> {mockEmergencyData.assignedAmbulance.vehicleNumber}
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <PersonIcon fontSize="small" color="success" />
                                  <strong>Driver:</strong> {mockEmergencyData.assignedAmbulance.driver.name}
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <PhoneIcon fontSize="small" color="success" />
                                  <strong>Phone:</strong> {mockEmergencyData.assignedAmbulance.driver.phone}
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <SpeedIcon fontSize="small" color="success" />
                                  <strong>Speed:</strong> {Math.round(speed)} km/h
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <AccessTimeIcon fontSize="small" color="success" />
                                  <strong>ETA:</strong> {Math.round(eta)} minutes
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <InfoIcon fontSize="small" color="success" />
                                  <strong>Status:</strong> <Chip label={status} size="small" color={getStatusColor(status)} />
                                </Typography>
                              </Grid>
                            </Grid>
                          </Box>
                        </Popup>
                      </Marker>
                    </LayersControl.Overlay>
                  )}

                  {/* Hospital Location Marker */}
                  <LayersControl.Overlay checked name="Hospital Location">
                    <Marker position={hospitalLocation} icon={L.divIcon({
                      html: '<div style="background: linear-gradient(135deg, #2196f3 0%, #42a5f5 100%); width: 24px; height: 24px; border-radius: 8px; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; font-size: 14px; color: white;">🏥</div>',
                      className: 'hospital-marker',
                      iconSize: [24, 24],
                      iconAnchor: [12, 12]
                    })}>
                      <Popup>
                        <Box sx={{ p: 2, minWidth: 280 }}>
                          <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2', display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            🏥 Destination Hospital
                          </Typography>
                          <Grid container spacing={1}>
                            <Grid item xs={12}>
                              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LocalHospitalIcon fontSize="small" color="primary" />
                                <strong>Name:</strong> {mockEmergencyData.assignedHospital.name}
                              </Typography>
                            </Grid>
                            <Grid item xs={12}>
                              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LocationOnIcon fontSize="small" color="primary" />
                                <strong>Address:</strong> {mockEmergencyData.assignedHospital.address.street}, {mockEmergencyData.assignedHospital.address.city}
                              </Typography>
                            </Grid>
                            <Grid item xs={12}>
                              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <PhoneIcon fontSize="small" color="primary" />
                                <strong>Phone:</strong> {mockEmergencyData.assignedHospital.contact.phone}
                              </Typography>
                            </Grid>
                          </Grid>
                        </Box>
                      </Popup>
                    </Marker>
                  </LayersControl.Overlay>

                  {/* Route Path */}
                  {routePath.length > 1 && (
                    <LayersControl.Overlay checked name="Travelled Route">
                      <Polyline
                        positions={routePath}
                        color="#ff9800"
                        weight={6}
                        opacity={0.9}
                        dashArray="15, 10"
                      />
                    </LayersControl.Overlay>
                  )}

                  {/* Current Route Line */}
                  {isTracking && routePath.length > 0 && (
                    <LayersControl.Overlay checked name="Active Route">
                      <Polyline
                        positions={[ambulancePosition, emergencyLocation]}
                        color="#4caf50"
                        weight={4}
                        opacity={0.8}
                        dashArray="8, 8"
                      />
                    </LayersControl.Overlay>
                  )}
                </LayersControl>
              </MapContainer>

              {/* Map Legend for Fullscreen */}
              <Box sx={{
                position: 'absolute',
                bottom: 20,
                left: 20,
                bgcolor: 'rgba(255, 255, 255, 0.95)',
                borderRadius: 2,
                p: 2,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                zIndex: 1000,
                maxWidth: 200
              }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                  Map Legend
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#d32f2f' }} />
                    <Typography variant="caption">Emergency</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#4caf50' }} />
                    <Typography variant="caption">Ambulance</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, borderRadius: 1, bgcolor: '#2196f3' }} />
                    <Typography variant="caption">Hospital</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 4, height: 12, bgcolor: '#ff9800', borderRadius: 1 }} />
                    <Typography variant="caption">Route</Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          </DialogContent>
        </Dialog>
      </Paper>
    </Container>
  );
};

export default LiveTrackingTestPage;
