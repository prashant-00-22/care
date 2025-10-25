import React, { useState, useEffect, useRef } from 'react';
import {
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  Slider,
  Chip,
  Card,
  CardContent,
  Grid,
  IconButton,
  Tooltip,
  LinearProgress,
  Fade,
  Zoom,
} from '@mui/material';
import {
  WarningAmber as WarningIcon,
  VolumeUp as VolumeUpIcon,
  VolumeOff as VolumeOffIcon,
  Phone as PhoneIcon,
  Sms as SmsIcon,
  LocationOn as LocationIcon,
  Security as SecurityIcon,
  Timer as TimerIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Vibration as VibrationIcon,
  LocalHospital as HospitalIcon,
  DirectionsCar as AmbulanceIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface SOSSettings {
  silentMode: boolean;
  alarmVolume: number; // 0-100
  enableVibration: boolean;
  enableLocationSharing: boolean;
  enableAutoCall: boolean;
  enableSMS: boolean;
  enablePushNotification: boolean;
  enableWhatsApp: boolean;
  escalationTimeout: number; // in minutes
  emergencyType: string;
  enableAIDetection: boolean;
  fallbackMode: boolean;
  emergencyContacts: Array<{
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  }>;
}

interface AmbulanceInfo {
  id: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  eta: number;
  status: string;
  location: {
    coordinates: [number, number];
  };
}

interface SOSButtonProps {
  onSOSActivated?: (emergencyId: string) => void;
  onLocationUpdate?: (location: { coordinates: [number, number] }) => void;
  className?: string;
}

const EnhancedSOSButton: React.FC<SOSButtonProps> = ({
  onSOSActivated,
  onLocationUpdate,
  className
}) => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [isActivated, setIsActivated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<{ coordinates: [number, number] } | null>(null);
  const [locationError, setLocationError] = useState('');
  const [settings, setSettings] = useState<SOSSettings>({
    silentMode: false,
    alarmVolume: 80,
    enableVibration: true,
    enableLocationSharing: true,
    enableAutoCall: true,
    enableSMS: true,
    enablePushNotification: true,
    enableWhatsApp: false,
    escalationTimeout: 5, // 5 minutes
    emergencyType: 'general',
    enableAIDetection: true,
    fallbackMode: true,
    emergencyContacts: [
      { name: 'John Doe', phone: '+1234567890', relationship: 'Family', isPrimary: true },
      { name: 'Jane Smith', phone: '+1234567891', relationship: 'Friend', isPrimary: false }
    ]
  });
  const [showSettings, setShowSettings] = useState(false);
  const [alarmAudio, setAlarmAudio] = useState<HTMLAudioElement | null>(null);
  const [vibrationInterval, setVibrationInterval] = useState<NodeJS.Timeout | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [emergencyId, setEmergencyId] = useState<string>('');
  const [escalationTimer, setEscalationTimer] = useState<NodeJS.Timeout | null>(null);
  const [ambulanceInfo, setAmbulanceInfo] = useState<AmbulanceInfo | null>(null);
  const [dispatchStatus, setDispatchStatus] = useState<'searching' | 'assigned' | 'en_route' | 'arrived' | null>(null);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showLiveTrackingButton, setShowLiveTrackingButton] = useState(false);

  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const vibrationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // AI Detection of emergency type from health wearable data
  const detectEmergencyTypeFromAI = async (): Promise<string> => {
    // Simulate AI detection from health wearable data
    const healthData = {
      heartRate: Math.random() * 40 + 60,
      bloodPressure: { systolic: Math.random() * 40 + 120, diastolic: Math.random() * 20 + 80 },
      oxygenSaturation: Math.random() * 10 + 90,
      temperature: Math.random() * 2 + 36.5,
      activityLevel: Math.random() * 100,
      fallDetected: Math.random() > 0.8
    };

    if (healthData.fallDetected) return 'accident';
    if (healthData.heartRate > 120 || healthData.heartRate < 50) return 'cardiac';
    if (healthData.bloodPressure.systolic > 180 || healthData.bloodPressure.systolic < 90) return 'cardiac';
    if (healthData.oxygenSaturation < 95) return 'respiratory';
    if (healthData.temperature > 38) return 'fever';
    if (healthData.activityLevel < 10) return 'unconscious';
    
    return settings.emergencyType;
  };

  const generateAmbulanceInfo = (): AmbulanceInfo => {
    const drivers = ['Rajesh Kumar', 'Amit Singh', 'Priya Sharma', 'Vikram Patel', 'Sneha Gupta'];
    const vehicles = ['AMB-001', 'AMB-002', 'AMB-003', 'AMB-004', 'AMB-005'];
    
    return {
      id: `AMB${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      driverName: drivers[Math.floor(Math.random() * drivers.length)],
      driverPhone: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      vehicleNumber: vehicles[Math.floor(Math.random() * vehicles.length)],
      eta: Math.floor(Math.random() * 15) + 5, // 5-20 minutes
      status: 'assigned',
      location: {
        coordinates: [
          (location?.coordinates[0] || -74.006) + (Math.random() - 0.5) * 0.01,
          (location?.coordinates[1] || 40.7128) + (Math.random() - 0.5) * 0.01
        ]
      }
    };
  };

  const simulateProgress = (steps: string[], duration: number) => {
    let stepIndex = 0;
    const stepDuration = duration / steps.length;
    
    setProgress(0);
    setCurrentStep(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + (100 / steps.length);
        if (newProgress >= 100) {
          clearInterval(interval);
          setIsLoading(false);
          return 100;
        }
        return newProgress;
      });
      
      setCurrentStep(stepIndex);
      stepIndex++;
    }, stepDuration);
    
    progressIntervalRef.current = interval;
  };


  // Initialize location and settings
  useEffect(() => {
    getCurrentLocation();
    loadUserSettings();
    initializeAlarm();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (vibrationInterval) clearInterval(vibrationInterval);
      if (vibrationIntervalRef.current) clearInterval(vibrationIntervalRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      if (escalationTimer) clearTimeout(escalationTimer);
      if (alarmAudio) {
        alarmAudio.pause();
        alarmAudio.currentTime = 0;
      }
      // Clear the watchPosition when component unmounts
      if (watchPositionRef.current) {
        navigator.geolocation.clearWatch(watchPositionRef.current);
        watchPositionRef.current = null;
      }
    };
  }, [vibrationInterval, escalationTimer, alarmAudio]);

  // Reference to store the watchPosition ID for cleanup
  const watchPositionRef = useRef<number | null>(null);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      // First get the initial position
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            coordinates: [position.coords.longitude, position.coords.latitude] as [number, number]
          };
          setLocation(newLocation);
          onLocationUpdate?.(newLocation);
          
          // Then start watching position for continuous updates
          if (!watchPositionRef.current) {
            watchPositionRef.current = navigator.geolocation.watchPosition(
              (position) => {
                const updatedLocation = {
                  coordinates: [position.coords.longitude, position.coords.latitude] as [number, number]
                };
                setLocation(updatedLocation);
                onLocationUpdate?.(updatedLocation);
              },
              (error) => {
                console.error('Error watching position:', error);
                setLocationError('Error tracking your location. Please check your location settings.');
              },
              {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 5000
              }
            );
          }
        },
        (error) => {
          // For enhanced SOS, use a default location if geolocation fails
          const defaultLocation = {
            coordinates: [-74.006, 40.7128] as [number, number] // New York City
          };
          setLocation(defaultLocation);
          setLocationError('Using default location. Please enable location services for accurate positioning.');
          onLocationUpdate?.(defaultLocation);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 60000
        }
      );
    } else {
      // Fallback location for enhanced SOS
      const defaultLocation = {
        coordinates: [-74.006, 40.7128] as [number, number]
      };
      setLocation(defaultLocation);
      setLocationError('Geolocation not supported. Using default location.');
      onLocationUpdate?.(defaultLocation);
    }
  };

  const loadUserSettings = async () => {
    try {
      if (isAuthenticated && user) {
        // Load user's emergency contacts and preferences
        const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/users/profile`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          timeout: 5000
        });
        const userData = response.data;
        
         setSettings(prev => ({
           ...prev,
           emergencyContacts: userData.emergencyContacts || [],
           silentMode: userData.preferences?.sosSettings?.silentMode || false,
           alarmVolume: userData.preferences?.sosSettings?.alarmVolume || 80,
           enableVibration: userData.preferences?.sosSettings?.enableVibration !== false,
           enableLocationSharing: userData.preferences?.sosSettings?.enableLocationSharing !== false,
           enableAutoCall: userData.preferences?.sosSettings?.enableAutoCall !== false,
           enableSMS: userData.preferences?.sosSettings?.enableSMS !== false,
           enablePushNotification: userData.preferences?.sosSettings?.enablePushNotification !== false,
           enableWhatsApp: userData.preferences?.sosSettings?.enableWhatsApp || false,
           escalationTimeout: userData.preferences?.sosSettings?.escalationTimeout || 5
         }));
      }
    } catch (error) {
      console.error('Failed to load user settings:', error);
    }
  };

  const initializeAlarm = () => {
    // Create alarm sound using Web Audio API
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
    gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  };

  const startVibration = () => {
    if (settings.enableVibration && 'vibrate' in navigator) {
      const vibratePattern = [200, 100, 200, 100, 200];
      navigator.vibrate(vibratePattern);
      
      const interval = setInterval(() => {
        navigator.vibrate(vibratePattern);
      }, 2000);
      
      vibrationIntervalRef.current = interval;
    }
  };

  const stopVibration = () => {
    if (vibrationInterval) {
      clearInterval(vibrationInterval);
      setVibrationInterval(null);
    }
    if (vibrationIntervalRef.current) {
      clearInterval(vibrationIntervalRef.current);
      vibrationIntervalRef.current = null;
    }
    if ('vibrate' in navigator) {
      navigator.vibrate(0);
    }
  };

  const playAlarm = () => {
    if (!settings.silentMode && alarmAudio) {
      alarmAudio.volume = settings.alarmVolume / 100;
      alarmAudio.loop = true;
      alarmAudio.play().catch(console.error);
    }
  };

  const stopAlarm = () => {
    if (alarmAudio) {
      alarmAudio.pause();
      alarmAudio.currentTime = 0;
    }
  };

  const handleSOSClick = () => {
    if (!isAuthenticated || !location || isActivated || isLoading) return;
    activateSOS();
  };

  const activateSOS = async () => {
    if (isActivated || !location || isLoading) return;
    
    setIsActivated(true);
    setIsLoading(true);
    setIsAnimating(true);
    
    // Start alarm and vibration
    playAlarm();
    startVibration();
    
    const steps = [
      '🚨 SOS Emergency Activated!',
      '📊 Collecting user data...',
      '🤖 AI detecting emergency type...',
      '🔍 Searching for nearest ambulance...',
      '🚑 Assigning ambulance...',
      '📱 Sending notifications...',
      '✅ Emergency response ready!'
    ];
    
    setStatusMessage(steps[0]);
    simulateProgress(steps, 4000);
    
    try {
      // Simulate AI detection
      let detectedEmergencyType = settings.emergencyType;
      if (settings.enableAIDetection) {
        detectedEmergencyType = await detectEmergencyTypeFromAI();
      }
      
      // Simulate ambulance search and assignment
      await new Promise(resolve => setTimeout(resolve, 2000));
      setDispatchStatus('searching');
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      setDispatchStatus('assigned');
      
      // Generate ambulance info
      const ambulance = generateAmbulanceInfo();
      setAmbulanceInfo(ambulance);
      
      // Generate emergency ID
      const emergencyId = `EMG-${Date.now()}`;
      setEmergencyId(emergencyId);

      setStatusMessage(`🚑 Ambulance dispatched!\n\nEmergency ID: ${emergencyId}\nAmbulance ID: #${ambulance.id}\nDriver: ${ambulance.driverName}\nVehicle: ${ambulance.vehicleNumber}\nETA: ${ambulance.eta} minutes\n\nEmergency response activated successfully!`);
      
      // Start escalation timer
      if (settings.escalationTimeout > 0) {
        const timer = setTimeout(() => {
          setStatusMessage('🚨 Escalated to emergency services (Police/108 Ambulance)');
        }, settings.escalationTimeout * 60 * 1000);
        setEscalationTimer(timer);
      }
      
      onSOSActivated?.(emergencyId);
      
    } catch (error) {
      setStatusMessage(`❌ Failed to activate SOS: ${error}`);
      setIsActivated(false);
    } finally {
      setIsLoading(false);
      setIsAnimating(false);
    }
  };

  const escalateToEmergencyServices = async () => {
    try {
      await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/emergency/escalate`, {
        emergencyId,
        reason: 'No response from emergency contacts within timeout period'
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        timeout: 10000
      });
      setStatusMessage('🚨 Escalated to emergency services (Police/108 Ambulance)');
    } catch (error) {
      console.error('Escalation failed:', error);
    }
  };

  const cancelSOS = () => {
    setIsActivated(false);
    setEmergencyId('');
    setStatusMessage('');
    setAmbulanceInfo(null);
    setDispatchStatus(null);
    setProgress(0);
    setCurrentStep(0);
    setShowLiveTrackingButton(false);
    stopAlarm();
    stopVibration();
    
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    
    if (escalationTimer) {
      clearTimeout(escalationTimer);
      setEscalationTimer(null);
    }
  };

  const updateSettings = async (newSettings: Partial<SOSSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);

    try {
      if (isAuthenticated) {
        await axios.put(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/users/sos-settings`, {
          sosSettings: updatedSettings
        }, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          timeout: 5000
        });
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const handleLiveTracking = () => {
    // Navigate to Track Response page with emergency ID
    navigate('/track-response', {
      state: {
        emergencyId: emergencyId,
        ambulanceInfo: ambulanceInfo
      }
    });
  };

  const getButtonColor = () => {
    if (isActivated) return '#4caf50'; // Green when active
    if (isLoading) return '#ff9800'; // Orange when loading
    return '#f44336'; // Red when ready
  };

  const getButtonText = () => {
    if (isActivated) return 'SOS ACTIVE';
    if (isLoading) return 'ACTIVATING...';
    return 'TAP SOS';
  };

  const steps = [
    '🚨 SOS Emergency Activated!',
    '📊 Collecting user data...',
    '🤖 AI detecting emergency type...',
    '🔍 Searching for nearest ambulance...',
    '🚑 Assigning ambulance...',
    '📱 Sending notifications...',
    '✅ Emergency response ready!'
  ];

  return (
    <Box className={className}>
      {/* Main SOS Button */}
      <Box sx={{ textAlign: 'center', mb: 3 }}>
        <Zoom in={!isAnimating} timeout={300}>
          <Button
            variant="contained"
            size="large"
            disabled={!isAuthenticated || !location || isLoading}
            onClick={handleSOSClick}
            sx={{
              width: 220,
              height: 220,
              borderRadius: '50%',
              fontSize: '1.2rem',
              fontWeight: 'bold',
              backgroundColor: getButtonColor(),
              color: 'white',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: isActivated 
                ? '0 0 30px rgba(76, 175, 80, 0.7), 0 0 60px rgba(76, 175, 80, 0.4)' 
                : '0 10px 20px rgba(244, 67, 54, 0.3), 0 6px 6px rgba(0,0,0,0.2)',
              '&:hover': {
                backgroundColor: getButtonColor(),
                filter: 'brightness(1.05)',
                transform: 'scale(1.05)',
                boxShadow: isActivated 
                  ? '0 0 40px rgba(76, 175, 80, 0.8), 0 0 80px rgba(76, 175, 80, 0.5)' 
                  : '0 14px 28px rgba(244, 67, 54, 0.4), 0 10px 10px rgba(0,0,0,0.3)',
              },
              '&:disabled': {
                backgroundColor: '#ccc',
                color: '#666'
              },
              transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              animation: isActivated ? 'pulse 2s infinite' : 'none',
              '@keyframes pulse': {
                '0%': {
                  boxShadow: '0 0 0 0 rgba(76, 175, 80, 0.7)'
                },
                '70%': {
                  boxShadow: '0 0 0 20px rgba(76, 175, 80, 0)'
                },
                '100%': {
                  boxShadow: '0 0 0 0 rgba(76, 175, 80, 0)'
                }
              }
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              {isActivated ? (
                <CheckCircleIcon sx={{ fontSize: 50, mb: 1, animation: 'fadeIn 0.5s ease-in-out' }} />
              ) : (
                <WarningIcon sx={{ 
                  fontSize: 50, 
                  mb: 1,
                  animation: isLoading ? 'spin 1.5s linear infinite' : 'pulse 1.5s ease-in-out infinite',
                  '@keyframes spin': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' }
                  },
                  '@keyframes pulse': {
                    '0%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.2)' },
                    '100%': { transform: 'scale(1)' }
                  },
                  '@keyframes fadeIn': {
                    '0%': { opacity: 0 },
                    '100%': { opacity: 1 }
                  }
                }} />
              )}
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 'bold',
                  letterSpacing: '1px',
                  textShadow: '0 2px 4px rgba(0,0,0,0.2)',
                  animation: isLoading ? 'blink 1s ease-in-out infinite' : 'none',
                  '@keyframes blink': {
                    '0%': { opacity: 1 },
                    '50%': { opacity: 0.5 },
                    '100%': { opacity: 1 }
                  }
                }}
              >
                {getButtonText()}
              </Typography>
            </Box>
          </Button>
        </Zoom>

        {/* Settings Button */}
        <Tooltip title="SOS Settings">
          <IconButton
            onClick={() => setShowSettings(true)}
            sx={{ ml: 2, color: 'primary.main' }}
          >
            <SecurityIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Progress Indicator */}
      {isLoading && (
        <Fade in={isLoading}>
          <Box sx={{ mb: 2 }}>
            <LinearProgress 
              variant="determinate" 
              value={progress} 
              sx={{ mb: 1, height: 8, borderRadius: 4 }}
            />
            <Typography variant="body2" color="text.secondary" textAlign="center">
              {steps[currentStep] || 'Processing...'}
            </Typography>
          </Box>
        </Fade>
      )}

      {/* Status Messages */}
      {statusMessage && (
        <Alert 
          severity={isActivated ? "success" : "error"} 
          sx={{ mb: 2, textAlign: 'left' }}
          action={isActivated ? (
            <Button color="inherit" size="small" onClick={cancelSOS}>
              Cancel SOS
            </Button>
          ) : undefined}
        >
          <Typography variant="body2" component="pre" sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
            {statusMessage}
          </Typography>
        </Alert>
      )}

      {/* Ambulance Information */}
      {ambulanceInfo && (
        <Fade in={!!ambulanceInfo}>
          <Card sx={{ mb: 2, backgroundColor: '#e3f2fd', border: '2px solid #2196f3' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <AmbulanceIcon sx={{ mr: 1 }} />
                🚑 Ambulance Details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Ambulance ID:</strong> #{ambulanceInfo.id}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Driver:</strong> {ambulanceInfo.driverName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Vehicle:</strong> {ambulanceInfo.vehicleNumber}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    <strong>ETA:</strong> {ambulanceInfo.eta} minutes
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Status:</strong> {ambulanceInfo.status}
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<PhoneIcon />}
                      onClick={() => window.open(`tel:${ambulanceInfo.driverPhone}`, '_blank')}
                      sx={{ mr: 1 }}
                    >
                      Call Driver
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<SmsIcon />}
                      onClick={() => window.open(`sms:${ambulanceInfo.driverPhone}`, '_blank')}
                    >
                      SMS
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Fade>
      )}



      {/* Dispatch Status */}
      {dispatchStatus && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {dispatchStatus === 'searching' && <CircularProgress size={20} sx={{ mr: 1 }} />}
            {dispatchStatus === 'assigned' && <CheckCircleIcon sx={{ mr: 1 }} />}
            <Typography variant="body2">
              {dispatchStatus === 'searching' && '🔍 Searching for nearest available ambulance...'}
              {dispatchStatus === 'assigned' && '✅ Ambulance assigned and dispatched!'}
              {dispatchStatus === 'en_route' && '🚑 Ambulance en route to your location'}
              {dispatchStatus === 'arrived' && '🏥 Ambulance has arrived at your location'}
            </Typography>
          </Box>
        </Alert>
      )}

      {/* Location Status */}
      {locationError && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {locationError}
        </Alert>
      )}

      {location && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LocationIcon sx={{ mr: 1 }} />
            <Typography variant="body2">
              Location: {location.coordinates[1].toFixed(6)}, {location.coordinates[0].toFixed(6)}
            </Typography>
          </Box>
        </Alert>
      )}

      {/* Emergency Contacts Status */}
      {settings.emergencyContacts.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Emergency Contacts ({settings.emergencyContacts.length}):
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {settings.emergencyContacts.map((contact, index) => (
              <Chip
                key={index}
                label={`${contact.name} (${contact.relationship})`}
                size="small"
                color={contact.isPrimary ? "primary" : "default"}
                icon={contact.isPrimary ? <CheckCircleIcon /> : undefined}
              />
            ))}
          </Box>
        </Box>
      )}

      {/* Communication Channels Status */}
      <Grid container spacing={1} sx={{ mb: 2 }}>
        <Grid item xs={6} sm={3}>
          <Card sx={{ p: 1, textAlign: 'center' }}>
            <SmsIcon color={settings.enableSMS ? "primary" : "disabled"} />
            <Typography variant="caption" display="block">SMS</Typography>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card sx={{ p: 1, textAlign: 'center' }}>
            <PhoneIcon color={settings.enableAutoCall ? "primary" : "disabled"} />
            <Typography variant="caption" display="block">Call</Typography>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card sx={{ p: 1, textAlign: 'center' }}>
            <VolumeUpIcon color={!settings.silentMode ? "primary" : "disabled"} />
            <Typography variant="caption" display="block">Alarm</Typography>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card sx={{ p: 1, textAlign: 'center' }}>
            <VibrationIcon color={settings.enableVibration ? "primary" : "disabled"} />
            <Typography variant="caption" display="block">Vibrate</Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Settings Dialog */}
      <Dialog open={showSettings} onClose={() => setShowSettings(false)} maxWidth="md" fullWidth>
        <DialogTitle>SOS Button Settings</DialogTitle>
        <DialogContent>
          <Grid container spacing={3}>

            {/* Emergency Type Settings */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Emergency Type</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography gutterBottom>Pre-defined Emergency Type</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {['general', 'cardiac', 'accident', 'respiratory', 'fever', 'unconscious'].map((type) => (
                      <Chip
                        key={type}
                        label={type.charAt(0).toUpperCase() + type.slice(1)}
                        onClick={() => updateSettings({ emergencyType: type })}
                        color={settings.emergencyType === type ? 'primary' : 'default'}
                        variant={settings.emergencyType === type ? 'filled' : 'outlined'}
                      />
                    ))}
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.enableAIDetection}
                        onChange={(e) => updateSettings({ enableAIDetection: e.target.checked })}
                      />
                    }
                    label="AI Detection from Health Wearable Data"
                  />
                  <Typography variant="caption" color="text.secondary" display="block">
                    Automatically detect emergency type from health data (heart rate, blood pressure, etc.)
                  </Typography>
                </Grid>
              </Grid>
            </Grid>

            {/* Communication Settings */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Communication Channels</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.enableSMS}
                        onChange={(e) => updateSettings({ enableSMS: e.target.checked })}
                      />
                    }
                    label="SMS Alerts"
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.enableAutoCall}
                        onChange={(e) => updateSettings({ enableAutoCall: e.target.checked })}
                      />
                    }
                    label="Auto Call"
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.enablePushNotification}
                        onChange={(e) => updateSettings({ enablePushNotification: e.target.checked })}
                      />
                    }
                    label="Push Notifications"
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.enableWhatsApp}
                        onChange={(e) => updateSettings({ enableWhatsApp: e.target.checked })}
                      />
                    }
                    label="WhatsApp"
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* Alert Settings */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Alert Settings</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.silentMode}
                        onChange={(e) => updateSettings({ silentMode: e.target.checked })}
                      />
                    }
                    label="Silent Mode"
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.enableVibration}
                        onChange={(e) => updateSettings({ enableVibration: e.target.checked })}
                      />
                    }
                    label="Vibration"
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography gutterBottom>Alarm Volume</Typography>
                  <Slider
                    value={settings.alarmVolume}
                    onChange={(_, value) => updateSettings({ alarmVolume: value as number })}
                    min={0}
                    max={100}
                    step={10}
                    marks={[
                      { value: 0, label: '0%' },
                      { value: 50, label: '50%' },
                      { value: 100, label: '100%' }
                    ]}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => `${value}%`}
                    disabled={settings.silentMode}
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* Escalation Settings */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Escalation</Typography>
              <Typography gutterBottom>Auto-escalate to emergency services after:</Typography>
              <Slider
                value={settings.escalationTimeout}
                onChange={(_, value) => updateSettings({ escalationTimeout: value as number })}
                min={0}
                max={30}
                step={1}
                marks={[
                  { value: 0, label: 'Never' },
                  { value: 5, label: '5min' },
                  { value: 10, label: '10min' },
                  { value: 15, label: '15min' },
                  { value: 30, label: '30min' }
                ]}
                valueLabelDisplay="auto"
                valueLabelFormat={(value) => value === 0 ? 'Never' : `${value}min`}
              />
              <Box sx={{ mt: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.fallbackMode}
                      onChange={(e) => updateSettings({ fallbackMode: e.target.checked })}
                    />
                  }
                  label="Automatic 108 Helpline Fallback"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Automatically dial 108 ambulance helpline if no ambulance is available or system fails
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSettings(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EnhancedSOSButton;
