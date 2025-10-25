import React, { useState, useEffect, useRef } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Alert,
  Chip,
  Grid,
  Paper,
} from '@mui/material';
import {
  MyLocation,
  LocationOn,
  Speed,
  Navigation,
  PlayArrow,
  Stop,
  Refresh,
  Satellite,
} from '@mui/icons-material';
import axios from 'axios';
import io, { Socket } from 'socket.io-client';

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  speed?: number;
  heading?: number;
  timestamp: number;
}

interface LiveLocationUpdaterProps {
  ambulanceId: string;
  emergencyId?: string;
  onLocationUpdate?: (location: LocationData) => void;
  updateInterval?: number; // in milliseconds
  highAccuracy?: boolean;
  showControls?: boolean;
}

const LiveLocationUpdater: React.FC<LiveLocationUpdaterProps> = ({
  ambulanceId,
  emergencyId,
  onLocationUpdate,
  updateInterval = 5000, // Default to 5 seconds
  highAccuracy = true,
  showControls = true,
}) => {
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [locationHistory, setLocationHistory] = useState<LocationData[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [error, setError] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [isCharging, setIsCharging] = useState<boolean | null>(null);
  const [networkType, setNetworkType] = useState<string>('unknown');
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
  const watchId = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
      transports: ['websocket', 'polling'],
      timeout: 10000,
      forceNew: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to location update server');
      setIsConnected(true);
      
      // Join ambulance room for updates
      newSocket.emit('join-ambulance', { ambulanceId });
      
      // If there's an emergency, join that room too
      if (emergencyId) {
        newSocket.emit('join-emergency', { emergencyId });
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from location update server');
      setIsConnected(false);
    });
    
    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setError('Failed to connect to tracking server. Please check your internet connection.');
    });

    newSocket.on('reconnect', (attemptNumber) => {
      console.log('Reconnected to tracking server after', attemptNumber, 'attempts');
      setIsConnected(true);
      setError('');
      
      // Rejoin rooms after reconnection
      newSocket.emit('join-ambulance', { ambulanceId });
      if (emergencyId) {
        newSocket.emit('join-emergency', { emergencyId });
      }
    });

    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [ambulanceId, emergencyId]);

  // Check device battery and network status
  useEffect(() => {
    // Battery status
    let batteryRef: any = null;
    if ('getBattery' in navigator) {
      // @ts-ignore - getBattery is not in the standard navigator type
      navigator.getBattery().then((battery: any) => {
        batteryRef = battery;
        setBatteryLevel(battery.level * 100);
        setIsCharging(battery.charging);

        const handleLevelChange = () => {
          setBatteryLevel(battery.level * 100);
        };

        const handleChargingChange = () => {
          setIsCharging(battery.charging);
        };

        battery.addEventListener('levelchange', handleLevelChange);
        battery.addEventListener('chargingchange', handleChargingChange);

        // Store the event handlers for cleanup
        batteryRef.handleLevelChange = handleLevelChange;
        batteryRef.handleChargingChange = handleChargingChange;
      });
    }

    // Network status
    const updateNetworkStatus = () => {
      if ('connection' in navigator && navigator.connection) {
        // @ts-ignore - connection is not in the standard navigator type
        const connection = navigator.connection as any;
        setNetworkType(connection.effectiveType || 'unknown');
      }
    };

    updateNetworkStatus();
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);

    return () => {
      // Clean up network event listeners
      window.removeEventListener('online', updateNetworkStatus);
      window.removeEventListener('offline', updateNetworkStatus);
      
      // Clean up battery event listeners
      if (batteryRef) {
        batteryRef.removeEventListener('levelchange', batteryRef.handleLevelChange);
        batteryRef.removeEventListener('chargingchange', batteryRef.handleChargingChange);
      }
    };
  }, []);

  // Get current location
  const getCurrentLocation = (): Promise<LocationData> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const locationData: LocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            speed: position.coords.speed || undefined,
            heading: position.coords.heading || undefined,
            timestamp: Date.now(),
          };
          resolve(locationData);
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: highAccuracy,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  };

  // Update location to server with improved reliability
  const updateLocationToServer = async (location: LocationData) => {
    try {
      // Create the location data object
      const locationData = {
        coordinates: [location.longitude, location.latitude],
        speed: location.speed,
        heading: location.heading,
        timestamp: new Date(location.timestamp).toISOString(),
        batteryLevel: batteryLevel,
        isCharging: isCharging,
        networkType: networkType
      };

      // Emit real-time update via socket if connected
      if (socket && socket.connected && emergencyId) {
        socket.emit('ambulance-location-update', {
          emergencyId,
          ambulanceId,
          location: [location.longitude, location.latitude],
          speed: location.speed,
          heading: location.heading,
          batteryLevel: batteryLevel,
          networkType: networkType
        });
        console.log('Location sent via socket');
      }

      // Always send via HTTP for reliability
      const response = await axios.put(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/tracking/ambulance/${ambulanceId}/location`,
        locationData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json',
          },
          // Add timeout to prevent hanging requests
          timeout: 5000
        }
      );

      console.log('Location updated successfully:', response.data);
      
      // Store failed updates for later retry if offline
      if (!navigator.onLine) {
        const pendingUpdates = JSON.parse(localStorage.getItem('pendingLocationUpdates') || '[]');
        pendingUpdates.push(locationData);
        // Keep only last 50 updates to prevent excessive storage
        if (pendingUpdates.length > 50) {
          pendingUpdates.shift();
        }
        localStorage.setItem('pendingLocationUpdates', JSON.stringify(pendingUpdates));
      }
    } catch (error: any) {
      console.error('Failed to update location:', error);
      setError(error?.response?.data?.error || 'Failed to update location');
    }
  };

  // Start location tracking
  const startTracking = async () => {
    try {
      setError('');
      
      // Get initial location
      const initialLocation = await getCurrentLocation();
      setCurrentLocation(initialLocation);
      setLocationHistory([initialLocation]);
      setLastUpdateTime(new Date());
      await updateLocationToServer(initialLocation);
      
      // Start watching position with improved error handling
      if (navigator.geolocation) {
        watchId.current = navigator.geolocation.watchPosition(
          (position) => {
            const locationData: LocationData = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              speed: position.coords.speed || undefined,
              heading: position.coords.heading || undefined,
              timestamp: Date.now(),
            };
            
            setCurrentLocation(locationData);
            setLocationHistory(prev => {
              // Keep only the last 100 points to prevent memory issues
              const newHistory = [...prev.slice(-49), locationData];
              if (newHistory.length > 100) {
                return newHistory.slice(-100);
              }
              return newHistory;
            });
            setLastUpdateTime(new Date());
            
            // Update server every 5 seconds
            updateLocationToServer(locationData);
            
            if (onLocationUpdate) {
              onLocationUpdate(locationData);
            }
          },
          (error) => {
            console.error('Geolocation error:', error);
            setError(`Location error: ${error.message}`);
            // Try to recover by getting a single position update
            getCurrentLocation()
              .then(location => {
                setCurrentLocation(location);
                if (onLocationUpdate) {
                  onLocationUpdate(location);
                }
                updateLocationToServer(location);
              })
              .catch(err => console.error('Recovery failed:', err));
          },
          {
            enableHighAccuracy: highAccuracy,
            timeout: 10000,
            maximumAge: 5000,
          }
        );
      }
      
      // Set up interval for sending updates to the server
      intervalRef.current = setInterval(() => {
        if (currentLocation) {
          updateLocationToServer(currentLocation);
        }
      }, updateInterval); // updateInterval is already in milliseconds from props
      
      setIsTracking(true);
    } catch (error: any) {
      console.error('Failed to start tracking:', error);
      setError(error.message || 'Failed to start location tracking');
    }
  };

  // Stop location tracking
  const stopTracking = () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    
    // Clear the interval if it exists
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    setIsTracking(false);
  };

  // Manual location update
  const updateLocation = async () => {
    try {
      setError('');
      const location = await getCurrentLocation();
      setCurrentLocation(location);
      await updateLocationToServer(location);
    } catch (error: any) {
      setError(error.message || 'Failed to get current location');
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, []);

  // Check for and send any pending location updates when coming back online
  useEffect(() => {
    const handleOnline = () => {
      const pendingUpdates = JSON.parse(localStorage.getItem('pendingLocationUpdates') || '[]');
      if (pendingUpdates.length > 0) {
        console.log(`Sending ${pendingUpdates.length} pending location updates`);
        
        // Send each pending update
        pendingUpdates.forEach((update: any) => {
          axios
            .put(
              `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/tracking/ambulance/${ambulanceId}/location`,
              update,
              {
                headers: {
                  Authorization: `Bearer ${localStorage.getItem('token')}`,
                  'Content-Type': 'application/json',
                },
                timeout: 5000
              }
            )
            .catch(error => console.error('Error sending pending update:', error));
        });
        
        // Clear pending updates
        localStorage.removeItem('pendingLocationUpdates');
      }
    };
    
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [ambulanceId]);

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            <MyLocation sx={{ mr: 1, verticalAlign: 'middle' }} />
            Live Location Tracking
          </Typography>
          <Chip
            label={isConnected ? 'Connected' : 'Disconnected'}
            color={isConnected ? 'success' : 'error'}
            size="small"
          />
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2, backgroundColor: 'grey.50' }}>
              <Typography variant="subtitle2" gutterBottom>
                Current Location
              </Typography>
              {currentLocation ? (
                <Box>
                  <Typography variant="body2">
                    <LocationOn sx={{ mr: 1, verticalAlign: 'middle', fontSize: 16 }} />
                    {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Accuracy: {currentLocation.accuracy.toFixed(0)}m
                  </Typography>
                  {currentLocation.speed && (
                    <Typography variant="body2" color="text.secondary">
                      <Speed sx={{ mr: 1, verticalAlign: 'middle', fontSize: 16 }} />
                      Speed: {(currentLocation.speed * 3.6).toFixed(1)} km/h
                    </Typography>
                  )}
                  {currentLocation.heading && (
                    <Typography variant="body2" color="text.secondary">
                      <Navigation sx={{ mr: 1, verticalAlign: 'middle', fontSize: 16 }} />
                      Heading: {currentLocation.heading.toFixed(0)}°
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary">
                    Last updated: {lastUpdateTime ? lastUpdateTime.toLocaleTimeString() : new Date(currentLocation.timestamp).toLocaleTimeString()}
                  </Typography>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No location data available
                </Typography>
              )}
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2, backgroundColor: 'grey.50' }}>
              <Typography variant="subtitle2" gutterBottom>
                Tracking Status
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Chip
                  label={isTracking ? 'Active' : 'Inactive'}
                  color={isTracking ? 'success' : 'default'}
                  size="small"
                  sx={{ mr: 1 }}
                />
                <Typography variant="body2" color="text.secondary">
                  {locationHistory.length} location points recorded
                </Typography>
              </Box>
              {batteryLevel !== null && (
                <Typography variant="caption" color="text.secondary" display="block">
                  Battery: {batteryLevel.toFixed(0)}% {isCharging ? '(Charging)' : ''}
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary">
                Network: {networkType} | Updates every {updateInterval/1000} seconds when active
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', gap: 1, mt: 3, flexWrap: 'wrap' }}>
          <Button
            variant={isTracking ? 'contained' : 'outlined'}
            color={isTracking ? 'error' : 'primary'}
            onClick={isTracking ? stopTracking : startTracking}
            startIcon={isTracking ? <Stop /> : <PlayArrow />}
            disabled={!isConnected}
          >
            {isTracking ? 'Stop Tracking' : 'Start Tracking'}
          </Button>
          
          <Button
            variant="outlined"
            onClick={updateLocation}
            startIcon={<Refresh />}
            disabled={!isConnected}
          >
            Update Now
          </Button>
        </Box>

        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            <Satellite sx={{ mr: 1, verticalAlign: 'middle', fontSize: 14 }} />
            Location tracking requires GPS permission. Enable high accuracy for best results.
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default LiveLocationUpdater;
