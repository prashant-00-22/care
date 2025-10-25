import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Psychology,
  TrendingUp,
  Speed,
  Security,
  Cloud,
  SmartToy,
} from '@mui/icons-material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const InnovationFeatures = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [open, setOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<{
    title: string;
    description: string;
    features: string[];
    color: string;
    gradient: string;
    cta?: { label: string; action: () => void }[];
  } | null>(null);

  const innovationFeatures = [
    {
      icon: <Psychology sx={{ fontSize: 40 }} />,
      title: 'AI-Powered Intelligence',
      description: 'Advanced machine learning algorithms optimize emergency response routing and resource allocation',
      features: ['Predictive demand forecasting', 'Intelligent ambulance assignment', 'Smart hospital routing', 'Real-time decision support'],
      color: '#3b82f6',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
      cta: [
        { label: 'Try Emergency SOS', action: () => navigate('/emergency') },
        { label: 'AI Lab', action: () => navigate('/ai-lab') },
      ],
    },
    {
      icon: <TrendingUp sx={{ fontSize: 40 }} />,
      title: 'Predictive Analytics',
      description: 'Data-driven insights help anticipate emergency patterns and optimize healthcare delivery',
      features: ['Emergency demand prediction', 'Resource optimization', 'Performance analytics', 'Trend analysis'],
      color: '#10b981',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      cta: [
        { label: 'Run Demand Prediction', action: () => navigate('/ai-lab') },
        { label: 'Optimize Resources', action: () => navigate('/ai-lab') },
        { label: 'Analyze Performance', action: () => navigate('/ai-lab') },
        { label: 'Discover Trends', action: () => navigate('/ai-lab') },
      ],
    },
    {
      icon: <Speed sx={{ fontSize: 40 }} />,
      title: 'Real-Time Coordination',
      description: 'Instant communication and coordination between all healthcare stakeholders',
      features: ['Live status updates', 'Real-time messaging', 'Instant notifications', 'Seamless integration'],
      color: '#f59e0b',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      cta: [
        { label: 'Live Status Updates', action: () => navigate('/ai-lab') },
        { label: 'Real-time Messaging', action: () => navigate('/ai-lab') },
        { label: 'Instant Notifications', action: () => navigate('/ai-lab') },
        { label: 'Seamless Integration', action: () => navigate('/ai-lab') },
      ],
    },
    {
      icon: <Security sx={{ fontSize: 40 }} />,
      title: 'Advanced Security',
      description: 'Enterprise-grade security with blockchain and encryption for patient data protection',
      features: ['End-to-end encryption', 'Blockchain health records', 'HIPAA compliance', 'Privacy protection'],
      color: '#ef4444',
      gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      cta: [
        { label: 'Profile & Privacy', action: () => navigate('/profile') },
      ],
    },
    {
      icon: <Cloud sx={{ fontSize: 40 }} />,
      title: 'Cloud-Native Architecture',
      description: 'Scalable cloud infrastructure ensuring reliability and performance at any scale',
      features: ['Auto-scaling', 'High availability', 'Global CDN', 'Disaster recovery'],
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      cta: [
        { label: 'Register Hospital', action: () => navigate('/register-hospital') },
      ],
    },
    {
      icon: <SmartToy sx={{ fontSize: 40 }} />,
      title: 'IoT Integration',
      description: 'Connected devices and sensors for comprehensive health monitoring and response',
      features: ['Wearable integration', 'Smart sensors', 'Device connectivity', 'Health monitoring'],
      color: '#06b6d4',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
      cta: [
        { label: 'Doctor Appointment', action: () => navigate('/doctor-appointment') },
      ],
    },
  ];

  return (
    <Box sx={{ py: 8, backgroundColor: '#f8fafc' }}>
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Chip 
            label="Cutting-Edge Technology" 
            color="primary" 
            sx={{ mb: 2, fontSize: '0.9rem', fontWeight: 600 }}
          />
          <Typography 
            variant="h3" 
            component="h2" 
            gutterBottom
            sx={{ 
              fontWeight: 800,
              color: '#1e293b',
              mb: 2,
            }}
          >
            Next-Generation Healthcare Innovation
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              color: '#64748b',
              maxWidth: 800,
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            Experience the future of emergency healthcare with our advanced AI-powered platform. 
            We combine cutting-edge technology with compassionate care to revolutionize how 
            healthcare is delivered in critical moments.
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {innovationFeatures.map((feature, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <Box
                  sx={{
                    background: feature.gradient,
                    p: 3,
                    textAlign: 'center',
                  }}
                >
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      mx: 'auto',
                      mb: 2,
                      backgroundColor: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    {feature.icon}
                  </Avatar>
                  <Typography 
                    variant="h5" 
                    component="h3"
                    sx={{ 
                      color: 'white',
                      fontWeight: 700,
                      mb: 1,
                    }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography 
                    sx={{ 
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontSize: '0.95rem',
                      lineHeight: 1.5,
                    }}
                  >
                    {feature.description}
                  </Typography>
                </Box>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ mb: 3 }}>
                    {feature.features.map((item, idx) => (
                      <Box 
                        key={idx}
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          mb: 1,
                          fontSize: '0.9rem',
                          color: '#64748b',
                        }}
                      >
                        <Box
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            backgroundColor: feature.color,
                            mr: 1.5,
                          }}
                        />
                        {item}
                      </Box>
                    ))}
                  </Box>
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => { setSelectedFeature(feature); setOpen(true); }}
                    sx={{
                      borderColor: feature.color,
                      color: feature.color,
                      '&:hover': {
                        borderColor: feature.color,
                        backgroundColor: `${feature.color}10`,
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

        <Box sx={{ textAlign: 'center', mt: 8 }}>
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 700,
              color: '#1e293b',
              mb: 3,
            }}
          >
            Ready to Experience the Future of Healthcare?
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => {
              if (isAuthenticated) {
                navigate('/emergency');
              } else {
                navigate('/register');
              }
            }}
            sx={{
              py: 2,
              px: 6,
              borderRadius: 3,
              fontSize: '1.1rem',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Get Started Today
          </Button>
        </Box>

        {/* Feature Details Dialog */}
        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedFeature?.title}
          </DialogTitle>
          <DialogContent dividers>
            <Typography sx={{ mb: 2 }} color="text.secondary">
              {selectedFeature?.description}
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
              What you get
            </Typography>
            <List>
              {selectedFeature?.features.map((f, i) => (
                <ListItem key={i} sx={{ py: 0.5 }}>
                  <ListItemIcon>
                    <CheckCircleIcon color="success" />
                  </ListItemIcon>
                  <ListItemText primary={f} />
                </ListItem>
              ))}
            </List>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpen(false)}>Close</Button>
            {selectedFeature?.cta?.map((c, i) => (
              <Button key={i} variant="contained" onClick={() => { setOpen(false); c.action(); }}>
                {c.label}
              </Button>
            ))}
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default InnovationFeatures;
