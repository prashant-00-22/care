import React, { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Alert,
  Snackbar,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import FavoriteIcon from '@mui/icons-material/Favorite';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import PersonIcon from '@mui/icons-material/Person';
import HistoryIcon from '@mui/icons-material/History';
import SupportIcon from '@mui/icons-material/Support';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PhoneIcon from '@mui/icons-material/Phone';
import ChatIcon from '@mui/icons-material/Chat';
import WarningIcon from '@mui/icons-material/Warning';
import InnovationFeatures from '../components/InnovationFeatures';

export default function Home() {
  const navigate = useNavigate();

  const [showSupportDialog, setShowSupportDialog] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [selectedService, setSelectedService] = useState<any>(null);
  const [showServiceDialog, setShowServiceDialog] = useState(false);

  // Enhanced Services with functionality
  const features = [
    {
      id: 'nearby-hospitals',
      icon: <LocalHospitalIcon sx={{ fontSize: 40 }} />,
      title: 'Nearby Hospitals',
      description: 'Find the closest hospitals with real-time GPS tracking',
      color: '#2563eb',
      gradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
      features: [
        'Real-time hospital locations',
        'Distance and ETA calculation',
        'Hospital ratings and reviews',
        'Specialty department information',
        'Emergency room wait times',
        'Contact information and directions'
      ],
      stats: {
        hospitals: '150+',
        responseTime: '< 5 min',
        coverage: '24/7'
      },
      action: () => {
        setSelectedService(features[0]);
        setShowServiceDialog(true);
        setSnackbarMessage('Hospital finder activated! Finding nearby medical facilities.');
        setShowSnackbar(true);
      },
      navigate: () => navigate('/hospitals')
    },
    {
      id: 'ambulance-booking',
      icon: <DirectionsCarIcon sx={{ fontSize: 40 }} />,
      title: 'Ambulance Booking',
      description: 'Book an ambulance instantly with live tracking',
      color: '#dc2626',
      gradient: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
      features: [
        'One-click ambulance booking',
        'Real-time ambulance tracking',
        'Priority emergency dispatch',
        'Medical team coordination',
        'Route optimization',
        'ETA updates and notifications'
      ],
      stats: {
        ambulances: '50+',
        responseTime: '< 3 min',
        coverage: '24/7'
      },
      action: () => {
        setSelectedService(features[1]);
        setShowServiceDialog(true);
        setSnackbarMessage('Ambulance booking activated! Connecting to emergency services.');
        setShowSnackbar(true);
      },
      navigate: () => navigate('/ambulance')
    },
    {
      id: 'emergency-alerts',
      icon: <NotificationsActiveIcon sx={{ fontSize: 40 }} />,
      title: 'Emergency Alerts',
      description: 'Send instant alerts to emergency contacts',
      color: '#f59e0b',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      features: [
        'Instant emergency notifications',
        'GPS location sharing',
        'Medical information alerts',
        'Emergency contact management',
        'SOS button activation',
        'Automated alert escalation'
      ],
      stats: {
        contacts: '5+',
        alertTime: '< 10 sec',
        coverage: '24/7'
      },
      action: () => {
        setSelectedService(features[2]);
        setShowServiceDialog(true);
        setSnackbarMessage('Emergency alerts activated! Your contacts will be notified.');
        setShowSnackbar(true);
      },
      navigate: () => navigate('/emergency')
    },
    {
      id: 'real-time-tracking',
      icon: <LocationOnIcon sx={{ fontSize: 40 }} />,
      title: 'Real-Time Tracking',
      description: 'Monitor emergency response in real-time',
      color: '#10b981',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      features: [
        'Live GPS tracking',
        'Real-time status updates',
        'Route visualization',
        'ETA calculations',
        'Emergency vehicle tracking',
        'Location history'
      ],
      stats: {
        accuracy: '99.9%',
        updateTime: '< 30 sec',
        coverage: '24/7'
      },
      action: () => {
        setSelectedService(features[3]);
        setShowServiceDialog(true);
        setSnackbarMessage('Real-time tracking enabled! Monitor your emergency response.');
        setShowSnackbar(true);
      },
      navigate: () => navigate('/tracking')
    },
  ];

  const quickActions = [
    {
      icon: <FavoriteIcon />,
      title: 'Blood Donation',
      route: '/blood-donation',
      color: '#dc2626',
    },
    {
      icon: <BloodtypeIcon />,
      title: 'Blood Bank',
      route: '/blood-bank',
      color: '#2563eb',
    },
    {
      icon: <PersonIcon />,
      title: 'Doctor Appointment',
      route: '/doctor-appointment',
      color: '#10b981',
    },
    {
      icon: <HistoryIcon />,
      title: 'Emergency History',
      route: '/history',
      color: '#f59e0b',
    },
  ];

  // Enhanced Why Choose Care Circle features
  const whyChooseFeatures = [
    {
      id: '24-7-support',
      title: '24/7 Support',
      icon: <SupportIcon />,
      color: 'primary',
      description: 'Round-the-clock emergency support and assistance',
      features: [
        'Live chat with emergency operators',
        'Phone support in multiple languages',
        'Video consultation with medical professionals',
        'Emergency hotline integration',
        'Automated response system',
        'Escalation to human operators'
      ],
      action: () => {
        setShowSupportDialog(true);
        setSnackbarMessage('24/7 Support activated! Our team is ready to help.');
        setShowSnackbar(true);
      }
    },
    {
      id: 'real-time-tracking',
      title: 'Real-time Tracking',
      icon: <LocationOnIcon />,
      color: 'secondary',
      description: 'Live location tracking for emergency services',
      features: [
        'GPS-enabled ambulance tracking',
        'Real-time ETA updates',
        'Hospital location mapping',
        'Emergency route optimization',
        'Live status updates',
        'Location sharing with emergency contacts'
      ],
      action: () => {
        navigate('/tracking');
        setSnackbarMessage('Real-time tracking enabled! Monitor your emergency response.');
        setShowSnackbar(true);
      }
    },
    {
      id: 'instant-response',
      title: 'Instant Response',
      icon: <SpeedIcon />,
      color: 'success',
      description: 'Immediate emergency response and alerts',
      features: [
        'One-tap emergency activation',
        'Automatic emergency contact notification',
        'Instant ambulance dispatch',
        'Emergency service coordination',
        'Priority response system',
        'Automated medical information sharing'
      ],
      action: () => {
        navigate('/emergency');
        setSnackbarMessage('Instant response activated! Emergency services notified.');
        setShowSnackbar(true);
      }
    },
    {
      id: 'secure-private',
      title: 'Secure & Private',
      icon: <SecurityIcon />,
      color: 'info',
      description: 'Your data is protected with enterprise-grade security',
      features: [
        'End-to-end encryption',
        'HIPAA compliance',
        'Secure data transmission',
        'Privacy protection protocols',
        'Anonymous emergency mode',
        'Data retention policies'
      ],
      action: () => {
        navigate('/advanced-security');
        setSnackbarMessage('Advanced Security page opened! Explore our security features.');
        setShowSnackbar(true);
      }
    }
  ];

  const handleFeatureClick = (feature: any) => {
    feature.action();
  };

  const handleServiceClick = (service: any) => {
    service.action();
  };

  const handleCloseDialog = () => {
    setShowSupportDialog(false);
  };

  const handleCloseServiceDialog = () => {
    setSelectedService(null);
    setShowServiceDialog(false);
  };

  const handleCloseSnackbar = () => {
    setShowSnackbar(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
          color: 'white',
          py: 8,
          px: 3,
          textAlign: 'center',
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 800 }}>
            Welcome to Care Circle
          </Typography>
          <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
            Advanced Healthcare Technology for Emergency Response
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              color="secondary"
              onClick={() => navigate('/emergency')}
              sx={{
                px: 4,
                py: 2,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 3,
                boxShadow: '0 4px 12px rgba(56, 142, 60, 0.3)',
                '&:hover': {
                  boxShadow: '0 6px 20px rgba(56, 142, 60, 0.4)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <WarningIcon sx={{ mr: 1 }} />
              Emergency SOS
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/register')}
              sx={{
                px: 4,
                py: 2,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 3,
                borderColor: 'white',
                color: 'white',
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Get Started
            </Button>
          </Box>
        </Container>
      </Box>

        {/* Stats Section */}
        <Box sx={{ mb: 8 }}>
          <Typography
            variant="h3"
            component="h2"
            gutterBottom
            className="gradient-text"
            sx={{
              textAlign: 'center',
              fontWeight: 700,
              mb: 6,
            }}
          >
            Impact Statistics
          </Typography>
          <Grid container spacing={4}>
            {[
              { value: '99.9%', label: 'Uptime & Reliability', description: 'System availability', color: '#00d4ff' },
              { value: '3 min', label: 'Avg. Response Time', description: 'Emergency dispatch', color: '#9d4edd' },
              { value: '200+', label: 'Partner Hospitals', description: 'Medical facilities', color: '#ff0080' },
              { value: '50+', label: 'Active Ambulances', description: 'Emergency vehicles', color: '#00ff88' }
            ].map((stat, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  className="glass-card-strong"
                  sx={{
                    textAlign: 'center',
                    p: 4,
                    cursor: 'pointer',
                    background: `linear-gradient(135deg, ${stat.color}12 0%, ${stat.color}06 100%)`,
                    border: `1px solid ${stat.color}25`,
                    boxShadow: `0 8px 32px ${stat.color}15`,
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-8px) scale(1.02)',
                      boxShadow: `0 0 60px ${stat.color}30, 0 20px 40px rgba(0, 0, 0, 0.4)`,
                      border: `1px solid ${stat.color}40`,
                      animation: 'hologram 2s ease-in-out infinite',
                    },
                  }}
                >
                  <Typography
                    variant="h3"
                    component="div"
                    className="counter"
                    sx={{
                      fontWeight: 800,
                      color: stat.color,
                      mb: 1,
                      fontSize: '2.5rem',
                      textShadow: `0 0 20px ${stat.color}80`,
                      animation: 'neon-pulse 3s ease-in-out infinite',
                    }}
                  >
                    {stat.value}
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      color: '#ffffff',
                      mb: 1,
                      textShadow: `0 0 10px ${stat.color}60`,
                    }}
                  >
                    {stat.label}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '0.9rem',
                      color: '#b0b0b0',
                    }}
                  >
                    {stat.description}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

      <Container maxWidth="lg">
        {/* Enhanced Features Section */}
        <Box sx={{ mb: 8 }}>
          <Typography
            variant="h3"
            component="h2"
            gutterBottom
            className="gradient-text"
            sx={{
              textAlign: 'center',
              fontWeight: 700,
              mb: 6,
            }}
          >
            Our Services
          </Typography>
          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  onClick={() => handleServiceClick(feature)}
                  className="glass-card card-3d"
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    p: 3,
                    cursor: 'pointer',
                    background: `linear-gradient(135deg, ${feature.color}15 0%, ${feature.color}08 100%)`,
                    border: `1px solid ${feature.color}30`,
                    boxShadow: `0 8px 32px ${feature.color}20`,
                    '&:hover': {
                      transform: 'translateY(-12px) rotateX(8deg) rotateY(-4deg)',
                      boxShadow: `0 0 50px ${feature.color}40, 0 25px 50px rgba(0, 0, 0, 0.3)`,
                      border: `1px solid ${feature.color}50`,
                    },
                  }}
                >
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      mb: 2,
                      background: feature.gradient,
                      boxShadow: `0 0 30px ${feature.color}60`,
                      animation: 'pulse-glow 3s ease-in-out infinite',
                    }}
                  >
                    {feature.icon}
                  </Avatar>
                  <CardContent sx={{ p: 0, width: '100%' }}>
                    <Typography
                      gutterBottom
                      variant="h6"
                      component="h3"
                      sx={{
                        fontWeight: 600,
                        color: '#ffffff',
                        mb: 1,
                        textShadow: `0 0 10px ${feature.color}80`,
                      }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography
                      sx={{
                        lineHeight: 1.6,
                        mb: 2,
                        color: '#b0b0b0',
                      }}
                    >
                      {feature.description}
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      sx={{
                        color: feature.color,
                        borderColor: feature.color,
                        background: `${feature.color}10`,
                        backdropFilter: 'blur(10px)',
                        '&:hover': {
                          borderColor: feature.color,
                          background: `${feature.color}20`,
                          boxShadow: `0 0 20px ${feature.color}50`,
                          transform: 'scale(1.05)',
                        },
                      }}
                    >
                      Learn More
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Quick Actions Section */}
        <Box sx={{ mb: 8 }}>
          <Typography
            variant="h4"
            gutterBottom
            className="gradient-text"
            sx={{
              textAlign: 'center',
              fontWeight: 700,
              mb: 4,
            }}
          >
            Quick Actions
          </Typography>
          <Grid container spacing={3}>
            {quickActions.map((action, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  onClick={() => navigate(action.route)}
                  className="glass-card card-3d"
                  sx={{
                    cursor: 'pointer',
                    p: 3,
                    textAlign: 'center',
                    background: `linear-gradient(135deg, ${action.color}15 0%, ${action.color}08 100%)`,
                    border: `1px solid ${action.color}30`,
                    boxShadow: `0 8px 32px ${action.color}20`,
                    '&:hover': {
                      transform: 'translateY(-8px) rotateX(5deg) rotateY(-5deg)',
                      boxShadow: `0 0 40px ${action.color}40, 0 20px 40px rgba(0, 0, 0, 0.3)`,
                      border: `1px solid ${action.color}50`,
                    },
                  }}
                >
                  <Box
                    sx={{
                      color: action.color,
                      mb: 2,
                      '& svg': {
                        fontSize: 40,
                        filter: `drop-shadow(0 0 10px ${action.color}60)`,
                      },
                    }}
                  >
                    {action.icon}
                  </Box>
                  <Typography
                    variant="h6"
                    component="h3"
                    sx={{
                      fontWeight: 600,
                      color: '#ffffff',
                      textShadow: `0 0 10px ${action.color}80`,
                    }}
                  >
                    {action.title}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Enhanced Why Choose Care Circle Section */}
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography
            variant="h4"
            gutterBottom
            className="gradient-text"
            sx={{
              fontWeight: 700,
              mb: 3,
            }}
          >
            Why Choose Care Circle?
          </Typography>
          <Typography
            variant="body1"
            paragraph
            sx={{
              maxWidth: 800,
              mx: 'auto',
              lineHeight: 1.8,
              fontSize: '1.1rem',
              mb: 4,
              color: '#b0b0b0',
            }}
          >
            Experience the future of healthcare with cutting-edge AI technology. Care Circle revolutionizes emergency response through intelligent coordination, predictive analytics, and real-time innovation. Our next-generation platform connects you instantly to emergency services, hospitals, and ambulances, making healthcare accessible at the touch of a button.
          </Typography>

          {/* Interactive Feature Cards */}
          <Grid container spacing={3} sx={{ mt: 4 }}>
            {whyChooseFeatures.map((feature) => (
              <Grid item xs={12} sm={6} md={3} key={feature.id}>
                <Card
                  onClick={() => handleFeatureClick(feature)}
                  className="glass-card card-3d"
                  sx={{
                    cursor: 'pointer',
                    p: 3,
                    textAlign: 'center',
                    background: `linear-gradient(135deg, ${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}15 0%, ${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}08 100%)`,
                    border: `1px solid ${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}30`,
                    boxShadow: `0 8px 32px ${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}20`,
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-12px) rotateX(8deg) rotateY(-4deg)',
                      boxShadow: `0 0 50px ${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}40, 0 25px 50px rgba(0, 0, 0, 0.3)`,
                      border: `1px solid ${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}50`,
                    },
                  }}
                >
                  <Avatar
                    sx={{
                      width: 60,
                      height: 60,
                      mb: 2,
                      mx: 'auto',
                      bgcolor: `${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}20`,
                      color: feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080',
                      boxShadow: `0 0 20px ${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}60`,
                      animation: 'pulse-glow 3s ease-in-out infinite',
                    }}
                  >
                    {feature.icon}
                  </Avatar>
                  <Typography
                    variant="h6"
                    component="h3"
                    sx={{
                      fontWeight: 600,
                      color: '#ffffff',
                      mb: 1,
                      textShadow: `0 0 10px ${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}80`,
                    }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '0.9rem',
                      lineHeight: 1.5,
                      color: '#b0b0b0',
                    }}
                  >
                    {feature.description}
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{
                      mt: 2,
                      color: feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080',
                      borderColor: feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080',
                      background: `${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}10`,
                      backdropFilter: 'blur(10px)',
                      '&:hover': {
                        borderColor: feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080',
                        background: `${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}20`,
                        boxShadow: `0 0 20px ${feature.color === 'primary' ? '#00d4ff' : feature.color === 'secondary' ? '#9d4edd' : feature.color === 'success' ? '#00ff88' : '#ff0080'}50`,
                        transform: 'scale(1.05)',
                      },
                    }}
                  >
                    Learn More
                  </Button>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>

      {/* Innovation Features Section */}
      <InnovationFeatures />

      {/* Service Details Dialog */}
      <Dialog 
        open={showServiceDialog} 
        onClose={handleCloseServiceDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          bgcolor: selectedService?.color || 'primary.main',
          color: 'white'
        }}>
          <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
            {selectedService?.icon}
          </Avatar>
          {selectedService?.title}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="h6" gutterBottom>
            {selectedService?.description}
          </Typography>
          
          {/* Service Statistics */}
          <Grid container spacing={2} sx={{ mt: 2, mb: 3 }}>
            {selectedService?.stats && Object.entries(selectedService.stats).map(([key, value]) => (
              <Grid item xs={12} sm={4} key={key}>
                <Card sx={{ p: 2, textAlign: 'center', bgcolor: 'grey.50' }}>
                  <Typography variant="h4" color="primary" sx={{ fontWeight: 'bold' }}>
                    {String(value)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                    {String(key).replace(/([A-Z])/g, ' $1').trim()}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Key Features:
            </Typography>
            <List>
              {selectedService?.features?.map((feature: string, index: number) => (
                <ListItem key={index} sx={{ py: 0.5 }}>
                  <ListItemIcon>
                    <CheckCircleIcon color="success" />
                  </ListItemIcon>
                  <ListItemText primary={feature} />
                </ListItem>
              ))}
            </List>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseServiceDialog} color="primary">
            Close
          </Button>
          <Button 
            variant="contained" 
            onClick={() => {
              handleCloseServiceDialog();
              selectedService?.navigate();
            }}
            sx={{ bgcolor: selectedService?.color }}
          >
            Use Service
          </Button>
        </DialogActions>
      </Dialog>

      {/* Support Dialog */}
      <Dialog 
        open={showSupportDialog} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          bgcolor: 'primary.main',
          color: 'white'
        }}>
          <SupportIcon />
          24/7 Support Center
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="h6" gutterBottom>
            We're here to help you 24/7
          </Typography>
          <Typography color="text.secondary" paragraph>
            Our dedicated support team is available round the clock to assist you with any emergency or medical needs.
          </Typography>
          
          <Grid container spacing={3} sx={{ mt: 2 }}>
            <Grid item xs={12} md={6}>
              <Card sx={{ p: 2, bgcolor: 'primary.50' }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneIcon color="primary" />
                  Emergency Hotline
                </Typography>
                <Typography variant="h4" color="primary" sx={{ fontWeight: 'bold' }}>
                  911
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Available 24/7 for immediate emergency response
                </Typography>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card sx={{ p: 2, bgcolor: 'secondary.50' }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ChatIcon color="secondary" />
                  Live Chat
                </Typography>
                <Typography variant="h4" color="secondary" sx={{ fontWeight: 'bold' }}>
                  Online
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Chat with our medical professionals instantly
                </Typography>
              </Card>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Support Features:
            </Typography>
            <List>
              {whyChooseFeatures[0].features.map((feature, index) => (
                <ListItem key={index} sx={{ py: 0.5 }}>
                  <ListItemIcon>
                    <CheckCircleIcon color="success" />
                  </ListItemIcon>
                  <ListItemText primary={feature} />
                </ListItem>
              ))}
            </List>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseDialog} color="primary">
            Close
          </Button>
          <Button 
            variant="contained" 
            onClick={() => {
              handleCloseDialog();
              navigate('/emergency');
            }}
          >
            Emergency SOS
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={showSnackbar}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity="success" 
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
