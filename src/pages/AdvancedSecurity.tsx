import React, { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  Chip,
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
  IconButton,
  Tooltip,
  LinearProgress,
  Switch,
  FormControlLabel,
  Divider,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Security,
  Lock,
  Shield,
  VerifiedUser,
  VpnKey,
  Storage,
  Policy,
  PrivacyTip,
  CheckCircle,
  Info,
  Warning,
  ExpandMore,
} from '@mui/icons-material';

const AdvancedSecurity = () => {
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [encryptionEnabled, setEncryptionEnabled] = useState(true);
  const [blockchainEnabled, setBlockchainEnabled] = useState(true);
  const [hipaaCompliant, setHipaaCompliant] = useState(true);
  const [privacyEnabled, setPrivacyEnabled] = useState(true);
  const [activeStep, setActiveStep] = useState(0);

  // Security Features
  const securityFeatures = [
    {
      id: 'end-to-end-encryption',
      icon: <Lock sx={{ fontSize: 40 }} />,
      title: 'End-to-End Encryption',
      description: 'Military-grade encryption protecting all patient data in transit and at rest',
      color: '#2563eb',
      gradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
      features: [
        'AES-256 encryption for data at rest',
        'TLS 1.3 for data in transit',
        'Perfect Forward Secrecy',
        'Zero-knowledge architecture',
        'End-to-end message encryption',
        'Secure key management system'
      ],
      stats: {
        encryption: 'AES-256',
        keySize: '256-bit',
        compliance: 'FIPS 140-2'
      },
      enabled: encryptionEnabled,
      toggle: setEncryptionEnabled
    },
    {
      id: 'blockchain-records',
      icon: <Storage sx={{ fontSize: 40 }} />,
      title: 'Blockchain Health Records',
      description: 'Immutable, decentralized health records with cryptographic integrity',
      color: '#10b981',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      features: [
        'Immutable health record storage',
        'Cryptographic data integrity',
        'Decentralized access control',
        'Smart contract automation',
        'Audit trail transparency',
        'Cross-platform interoperability'
      ],
      stats: {
        blockchain: 'Ethereum',
        consensus: 'Proof of Authority',
        nodes: '50+'
      },
      enabled: blockchainEnabled,
      toggle: setBlockchainEnabled
    },
    {
      id: 'hipaa-compliance',
      icon: <Policy sx={{ fontSize: 40 }} />,
      title: 'HIPAA Compliance',
      description: 'Full compliance with healthcare data protection regulations',
      color: '#f59e0b',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      features: [
        'HIPAA Privacy Rule compliance',
        'HIPAA Security Rule adherence',
        'Business Associate Agreements',
        'Risk assessment and management',
        'Incident response procedures',
        'Regular compliance audits'
      ],
      stats: {
        compliance: '100%',
        audits: 'Quarterly',
        certification: 'SOC 2 Type II'
      },
      enabled: hipaaCompliant,
      toggle: setHipaaCompliant
    },
    {
      id: 'privacy-protection',
      icon: <PrivacyTip sx={{ fontSize: 40 }} />,
      title: 'Privacy Protection',
      description: 'Advanced privacy controls and data anonymization techniques',
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      features: [
        'Data anonymization and pseudonymization',
        'Consent management system',
        'Right to be forgotten implementation',
        'Data minimization principles',
        'Privacy by design architecture',
        'Transparent data practices'
      ],
      stats: {
        anonymization: '99.9%',
        consent: 'Granular',
        retention: 'Configurable'
      },
      enabled: privacyEnabled,
      toggle: setPrivacyEnabled
    }
  ];

  // Security Implementation Steps
  const securitySteps = [
    {
      label: 'Data Encryption',
      description: 'Implement end-to-end encryption for all patient data',
      icon: <Lock />,
      details: [
        'Generate unique encryption keys for each patient',
        'Encrypt data using AES-256 algorithm',
        'Implement secure key exchange protocols',
        'Store encrypted data in secure databases'
      ]
    },
    {
      label: 'Blockchain Integration',
      description: 'Deploy blockchain infrastructure for health records',
      icon: <Storage />,
      details: [
        'Set up private blockchain network',
        'Create smart contracts for data access',
        'Implement cryptographic hashing',
        'Establish consensus mechanisms'
      ]
    },
    {
      label: 'Compliance Setup',
      description: 'Configure HIPAA compliance and audit systems',
      icon: <Policy />,
      details: [
        'Implement access controls and authentication',
        'Set up audit logging and monitoring',
        'Configure data retention policies',
        'Establish incident response procedures'
      ]
    },
    {
      label: 'Privacy Controls',
      description: 'Deploy privacy protection and anonymization',
      icon: <PrivacyTip />,
      details: [
        'Implement data anonymization algorithms',
        'Set up consent management system',
        'Configure data minimization rules',
        'Enable privacy dashboard for users'
      ]
    }
  ];

  // Security Metrics
  const securityMetrics = [
    {
      title: 'Data Encryption',
      value: '99.99%',
      description: 'Data encrypted in transit and at rest',
      color: '#2563eb',
      icon: <Lock />
    },
    {
      title: 'Blockchain Integrity',
      value: '100%',
      description: 'Health records stored on blockchain',
      color: '#10b981',
      icon: <Storage />
    },
    {
      title: 'HIPAA Compliance',
      value: '100%',
      description: 'Full regulatory compliance achieved',
      color: '#f59e0b',
      icon: <Policy />
    },
    {
      title: 'Privacy Protection',
      value: '99.9%',
      description: 'Data anonymization effectiveness',
      color: '#8b5cf6',
      icon: <PrivacyTip />
    }
  ];

  const handleFeatureClick = (feature: any) => {
    setSelectedFeature(feature.id);
    setShowDetailsDialog(true);
  };

  const handleCloseDialog = () => {
    setSelectedFeature(null);
    setShowDetailsDialog(false);
  };

  const handleCloseSnackbar = () => {
    setShowSnackbar(false);
  };

  const handleToggleFeature = (feature: any) => {
    feature.toggle(!feature.enabled);
    setSnackbarMessage(`${feature.title} ${!feature.enabled ? 'enabled' : 'disabled'} successfully!`);
    setShowSnackbar(true);
  };

  const selectedFeatureData = securityFeatures.find(f => f.id === selectedFeature);

  return (
    <Box sx={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
          py: 8,
          mb: 6,
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', color: 'white' }}>
            <Typography 
              variant="h2" 
              component="h1" 
              gutterBottom
              sx={{
                fontWeight: 800,
                mb: 2,
                textShadow: '0 2px 4px rgba(0,0,0,0.1)',
              }}
            >
              Advanced Security
            </Typography>
            <Typography 
              variant="h5" 
              sx={{ 
                mb: 4, 
                opacity: 0.9,
                fontWeight: 400,
              }}
            >
              Enterprise-grade security with blockchain and encryption for patient data protection
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Chip
                label="End-to-End Encryption"
                sx={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                  color: 'white',
                  fontWeight: 600 
                }}
              />
              <Chip
                label="Blockchain Health Records"
                sx={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                  color: 'white',
                  fontWeight: 600 
                }}
              />
              <Chip
                label="HIPAA Compliance"
                sx={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                  color: 'white',
                  fontWeight: 600 
                }}
              />
              <Chip
                label="Privacy Protection"
                sx={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                  color: 'white',
                  fontWeight: 600 
                }}
              />
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg">
        {/* Security Features Section */}
        <Box sx={{ mb: 8 }}>
          <Typography 
            variant="h3" 
            component="h2" 
            gutterBottom
            sx={{ 
              textAlign: 'center', 
              fontWeight: 700,
              mb: 6,
              color: '#1e293b',
            }}
          >
            Security Features
          </Typography>
          <Grid container spacing={4}>
            {securityFeatures.map((feature, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    p: 3,
                    borderRadius: 3,
                    cursor: 'pointer',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    },
                  }}
                >
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      mb: 2,
                      background: feature.gradient,
                      boxShadow: `0 4px 8px ${feature.color}40`,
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
                        color: '#1e293b',
                        mb: 1,
                      }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography 
                      color="text.secondary"
                      sx={{ lineHeight: 1.6, mb: 2 }}
                    >
                      {feature.description}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={feature.enabled}
                            onChange={() => handleToggleFeature(feature)}
                            color="primary"
                          />
                        }
                        label={feature.enabled ? 'Enabled' : 'Disabled'}
                        sx={{ m: 0 }}
                      />
                      <Chip
                        label={feature.enabled ? 'Active' : 'Inactive'}
                        color={feature.enabled ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleFeatureClick(feature)}
                      sx={{
                        color: feature.color,
                        borderColor: feature.color,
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
        </Box>

        {/* Security Metrics Section */}
        <Box sx={{ mb: 8 }}>
          <Typography 
            variant="h4" 
            gutterBottom
            sx={{ 
              textAlign: 'center', 
              fontWeight: 700,
              mb: 4,
              color: '#1e293b',
            }}
          >
            Security Metrics
          </Typography>
          <Grid container spacing={3}>
            {securityMetrics.map((metric, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${metric.color}10 0%, ${metric.color}05 100%)`,
                    border: `1px solid ${metric.color}20`,
                  }}
                >
                  <Avatar
                    sx={{
                      width: 60,
                      height: 60,
                      mb: 2,
                      mx: 'auto',
                      bgcolor: metric.color,
                    }}
                  >
                    {metric.icon}
                  </Avatar>
                  <Typography 
                    variant="h4" 
                    component="div"
                    sx={{ 
                      fontWeight: 700,
                      color: metric.color,
                      mb: 1,
                    }}
                  >
                    {metric.value}
                  </Typography>
                  <Typography 
                    variant="h6" 
                    component="div"
                    sx={{ 
                      fontWeight: 600,
                      color: '#1e293b',
                      mb: 1,
                    }}
                  >
                    {metric.title}
                  </Typography>
                  <Typography 
                    color="text.secondary"
                    sx={{ fontSize: '0.9rem' }}
                  >
                    {metric.description}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Implementation Steps Section */}
        <Box sx={{ mb: 8 }}>
          <Typography 
            variant="h4" 
            gutterBottom
            sx={{ 
              textAlign: 'center', 
              fontWeight: 700,
              mb: 4,
              color: '#1e293b',
            }}
          >
            Security Implementation
          </Typography>
          <Paper sx={{ p: 4, borderRadius: 3 }}>
            <Stepper activeStep={activeStep} orientation="vertical">
              {securitySteps.map((step, index) => (
                <Step key={step.label}>
                  <StepLabel
                    StepIconComponent={() => (
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {step.icon}
                      </Avatar>
                    )}
                    sx={{ mb: 2 }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {step.label}
                    </Typography>
                  </StepLabel>
                  <StepContent>
                    <Typography color="text.secondary" paragraph>
                      {step.description}
                    </Typography>
                    <List dense>
                      {step.details.map((detail, detailIndex) => (
                        <ListItem key={detailIndex} sx={{ py: 0.5 }}>
                          <ListItemIcon>
                            <CheckCircle color="success" fontSize="small" />
                          </ListItemIcon>
                          <ListItemText primary={detail} />
                        </ListItem>
                      ))}
                    </List>
                    <Box sx={{ mb: 2 }}>
                      <div>
                        <Button
                          variant="contained"
                          onClick={() => setActiveStep(index + 1)}
                          sx={{ mt: 1, mr: 1 }}
                        >
                          {index === securitySteps.length - 1 ? 'Finish' : 'Continue'}
                        </Button>
                        <Button
                          disabled={index === 0}
                          onClick={() => setActiveStep(index - 1)}
                          sx={{ mt: 1, mr: 1 }}
                        >
                          Back
                        </Button>
                      </div>
                    </Box>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          </Paper>
        </Box>

        {/* Security FAQ Section */}
        <Box sx={{ mb: 8 }}>
          <Typography 
            variant="h4" 
            gutterBottom
            sx={{ 
              textAlign: 'center', 
              fontWeight: 700,
              mb: 4,
              color: '#1e293b',
            }}
          >
            Security FAQ
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    How does end-to-end encryption work?
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography>
                    End-to-end encryption ensures that data is encrypted on the sender's device and only decrypted on the recipient's device. 
                    Even our servers cannot read the encrypted data, providing maximum security for patient information.
                  </Typography>
                </AccordionDetails>
              </Accordion>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    What is blockchain health records?
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography>
                    Blockchain health records store patient data in an immutable, decentralized ledger. 
                    This ensures data integrity, prevents tampering, and provides a transparent audit trail for all health record access.
                  </Typography>
                </AccordionDetails>
              </Accordion>
            </Grid>
            <Grid item xs={12} md={6}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    How do you ensure HIPAA compliance?
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography>
                    We maintain full HIPAA compliance through regular audits, comprehensive risk assessments, 
                    strict access controls, and ongoing staff training. Our systems are designed with privacy and security by design principles.
                  </Typography>
                </AccordionDetails>
              </Accordion>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    What privacy protection measures are in place?
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography>
                    We implement data anonymization, pseudonymization, consent management, and data minimization. 
                    Users have granular control over their data and can exercise their right to be forgotten.
                  </Typography>
                </AccordionDetails>
              </Accordion>
            </Grid>
          </Grid>
        </Box>
      </Container>

      {/* Feature Details Dialog */}
      <Dialog 
        open={showDetailsDialog} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          bgcolor: selectedFeatureData?.color || 'primary.main',
          color: 'white'
        }}>
          <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
            {selectedFeatureData?.icon}
          </Avatar>
          {selectedFeatureData?.title}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="h6" gutterBottom>
            {selectedFeatureData?.description}
          </Typography>
          
          {/* Feature Statistics */}
          <Grid container spacing={2} sx={{ mt: 2, mb: 3 }}>
            {selectedFeatureData?.stats && Object.entries(selectedFeatureData.stats).map(([key, value]) => (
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
              {selectedFeatureData?.features?.map((feature: string, index: number) => (
                <ListItem key={index} sx={{ py: 0.5 }}>
                  <ListItemIcon>
                    <CheckCircle color="success" />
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
              if (selectedFeatureData) {
                handleToggleFeature(selectedFeatureData);
              }
            }}
            sx={{ bgcolor: selectedFeatureData?.color }}
          >
            {selectedFeatureData?.enabled ? 'Disable' : 'Enable'} Feature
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
};

export default AdvancedSecurity;
