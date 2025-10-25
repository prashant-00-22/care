import React, { useState, useEffect } from 'react';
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
  LinearProgress,
  Switch,
  FormControlLabel,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Badge,
  Tabs,
  Tab,
  Fade,
  Zoom,
} from '@mui/material';
import {
  Security,
  Lock,
  Policy,
  PrivacyTip,
  CheckCircle,
  Warning,
  AccountTree,
  Visibility,
  Download,
  Settings,
  History,
  Report,
  Fingerprint,
  SmartToy,
} from '@mui/icons-material';

interface SecurityFeature {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  gradient: string;
  features: string[];
  stats: Record<string, string>;
  enabled: boolean;
  toggle: (enabled: boolean) => void;
  implementation: string[];
  benefits: string[];
}

interface BlockchainRecord {
  id: string;
  hash: string;
  timestamp: string;
  dataType: string;
  status: 'verified' | 'pending' | 'failed';
  blockNumber: number;
}

interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  details: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

const EnterpriseSecurity = () => {
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'warning' | 'info'>('success');
  const [activeStep, setActiveStep] = useState(0);
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [blockchainRecords, setBlockchainRecords] = useState<BlockchainRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [securityMetrics, setSecurityMetrics] = useState({
    encryptionCoverage: 99.99,
    blockchainIntegrity: 100,
    hipaaCompliance: 100,
    privacyProtection: 99.9,
    threatDetection: 98.5,
    incidentResponse: 95.2
  });

  // Security Features State
  const [encryptionEnabled, setEncryptionEnabled] = useState(true);
  const [blockchainEnabled, setBlockchainEnabled] = useState(true);
  const [hipaaCompliant, setHipaaCompliant] = useState(true);
  const [privacyEnabled, setPrivacyEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [aiThreatDetection, setAiThreatDetection] = useState(true);

  // Security Features Configuration
  const securityFeatures: SecurityFeature[] = [
    {
      id: 'end-to-end-encryption',
      icon: <Lock sx={{ fontSize: 40 }} />,
      title: 'End-to-End Encryption',
      description: 'Military-grade AES-256 encryption protecting all patient data in transit and at rest with zero-knowledge architecture',
      color: '#2563eb',
      gradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
      features: [
        'AES-256-GCM encryption for data at rest',
        'TLS 1.3 for data in transit',
        'Perfect Forward Secrecy implementation',
        'Zero-knowledge architecture',
        'End-to-end message encryption',
        'Hardware Security Module (HSM) integration',
        'Quantum-resistant encryption algorithms',
        'Multi-layer key management system'
      ],
      stats: {
        encryption: 'AES-256-GCM',
        keySize: '256-bit',
        compliance: 'FIPS 140-2 Level 3',
        performance: '< 5ms latency'
      },
      enabled: encryptionEnabled,
      toggle: setEncryptionEnabled,
      implementation: [
        'Deploy HSM infrastructure',
        'Implement key rotation policies',
        'Configure encryption at rest',
        'Set up secure key exchange',
        'Enable perfect forward secrecy',
        'Deploy quantum-resistant algorithms'
      ],
      benefits: [
        'Protection against quantum computing threats',
        'Compliance with international standards',
        'Minimal performance impact',
        'Automatic key rotation',
        'Hardware-backed security'
      ]
    },
    {
      id: 'blockchain-records',
      icon: <AccountTree sx={{ fontSize: 40 }} />,
      title: 'Blockchain Health Records',
      description: 'Immutable, decentralized health records with smart contracts and cryptographic integrity verification',
      color: '#10b981',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      features: [
        'Immutable health record storage',
        'Smart contract automation',
        'Cryptographic data integrity',
        'Decentralized access control',
        'Cross-platform interoperability',
        'Real-time audit trail',
        'Consensus mechanism validation',
        'Token-based access management'
      ],
      stats: {
        blockchain: 'Ethereum 2.0',
        consensus: 'Proof of Stake',
        nodes: '100+',
        tps: '15,000+'
      },
      enabled: blockchainEnabled,
      toggle: setBlockchainEnabled,
      implementation: [
        'Deploy private blockchain network',
        'Create smart contracts for data access',
        'Implement consensus mechanisms',
        'Set up node infrastructure',
        'Configure cross-chain bridges',
        'Deploy monitoring systems'
      ],
      benefits: [
        'Tamper-proof data integrity',
        'Decentralized trust model',
        'Automated compliance checks',
        'Reduced operational costs',
        'Enhanced data portability'
      ]
    },
    {
      id: 'hipaa-compliance',
      icon: <Policy sx={{ fontSize: 40 }} />,
      title: 'HIPAA Compliance',
      description: 'Comprehensive HIPAA compliance with automated monitoring, risk assessment, and incident response',
      color: '#f59e0b',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      features: [
        'HIPAA Privacy Rule compliance',
        'HIPAA Security Rule adherence',
        'Business Associate Agreements',
        'Automated risk assessment',
        'Incident response procedures',
        'Regular compliance audits',
        'Staff training management',
        'Breach notification system'
      ],
      stats: {
        compliance: '100%',
        audits: 'Continuous',
        certification: 'SOC 2 Type II',
        riskScore: 'Low'
      },
      enabled: hipaaCompliant,
      toggle: setHipaaCompliant,
      implementation: [
        'Implement access controls',
        'Set up audit logging',
        'Configure data retention policies',
        'Deploy incident response system',
        'Establish training programs',
        'Create compliance dashboards'
      ],
      benefits: [
        'Automated compliance monitoring',
        'Reduced audit preparation time',
        'Proactive risk identification',
        'Streamlined incident response',
        'Continuous compliance validation'
      ]
    },
    {
      id: 'privacy-protection',
      icon: <PrivacyTip sx={{ fontSize: 40 }} />,
      title: 'Privacy Protection',
      description: 'Advanced privacy controls with AI-powered anonymization and granular consent management',
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      features: [
        'AI-powered data anonymization',
        'Granular consent management',
        'Right to be forgotten implementation',
        'Data minimization algorithms',
        'Privacy by design architecture',
        'Transparent data practices',
        'Differential privacy techniques',
        'Consent withdrawal automation'
      ],
      stats: {
        anonymization: '99.9%',
        consent: 'Granular',
        retention: 'Configurable',
        gdpr: 'Compliant'
      },
      enabled: privacyEnabled,
      toggle: setPrivacyEnabled,
      implementation: [
        'Deploy anonymization algorithms',
        'Set up consent management system',
        'Configure data minimization rules',
        'Implement privacy dashboards',
        'Create data deletion workflows',
        'Establish privacy impact assessments'
      ],
      benefits: [
        'Enhanced user trust',
        'Regulatory compliance',
        'Reduced privacy risks',
        'Automated consent management',
        'Transparent data practices'
      ]
    },
    {
      id: 'biometric-security',
      icon: <Fingerprint sx={{ fontSize: 40 }} />,
      title: 'Biometric Security',
      description: 'Multi-factor biometric authentication with liveness detection and anti-spoofing technology',
      color: '#ef4444',
      gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      features: [
        'Fingerprint recognition',
        'Facial recognition with liveness detection',
        'Iris scanning technology',
        'Voice biometrics',
        'Behavioral biometrics',
        'Anti-spoofing measures',
        'Multi-modal authentication',
        'Continuous authentication'
      ],
      stats: {
        accuracy: '99.97%',
        far: '0.001%',
        frr: '0.1%',
        latency: '< 2s'
      },
      enabled: biometricEnabled,
      toggle: setBiometricEnabled,
      implementation: [
        'Deploy biometric sensors',
        'Implement liveness detection',
        'Configure anti-spoofing algorithms',
        'Set up multi-modal fusion',
        'Create enrollment workflows',
        'Establish continuous monitoring'
      ],
      benefits: [
        'Enhanced security posture',
        'Improved user experience',
        'Reduced password fatigue',
        'Fraud prevention',
        'Compliance with regulations'
      ]
    },
    {
      id: 'ai-threat-detection',
      icon: <SmartToy sx={{ fontSize: 40 }} />,
      title: 'AI Threat Detection',
      description: 'Machine learning-powered threat detection with real-time monitoring and automated response',
      color: '#06b6d4',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
      features: [
        'Real-time threat monitoring',
        'Machine learning anomaly detection',
        'Behavioral analysis',
        'Automated incident response',
        'Threat intelligence integration',
        'Predictive security analytics',
        'Zero-day attack detection',
        'Adaptive security policies'
      ],
      stats: {
        detection: '98.5%',
        response: '< 30s',
        accuracy: '99.2%',
        uptime: '99.99%'
      },
      enabled: aiThreatDetection,
      toggle: setAiThreatDetection,
      implementation: [
        'Deploy ML models',
        'Set up real-time monitoring',
        'Configure anomaly detection',
        'Implement automated response',
        'Create threat intelligence feeds',
        'Establish feedback loops'
      ],
      benefits: [
        'Proactive threat prevention',
        'Reduced false positives',
        'Automated incident response',
        'Continuous learning',
        'Enhanced security posture'
      ]
    }
  ];

  // Mock data for blockchain records
  useEffect(() => {
    const mockBlockchainRecords: BlockchainRecord[] = [
      {
        id: '1',
        hash: '0x1a2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890',
        timestamp: new Date().toISOString(),
        dataType: 'Health Record',
        status: 'verified',
        blockNumber: 1234567
      },
      {
        id: '2',
        hash: '0x2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890ab',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        dataType: 'Prescription',
        status: 'verified',
        blockNumber: 1234566
      },
      {
        id: '3',
        hash: '0x3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890abcd',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        dataType: 'Lab Results',
        status: 'pending',
        blockNumber: 1234565
      }
    ];

    const mockAuditLogs: AuditLog[] = [
      {
        id: '1',
        timestamp: new Date().toISOString(),
        action: 'Security Settings Updated',
        user: 'admin@carecircle.com',
        details: 'Encryption enabled, Blockchain enabled, Biometric authentication configured',
        severity: 'medium'
      },
      {
        id: '2',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        action: 'Data Encrypted',
        user: 'system@carecircle.com',
        details: 'Health records encrypted with AES-256-GCM, Key rotation completed',
        severity: 'low'
      },
      {
        id: '3',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        action: 'Threat Detected',
        user: 'security@carecircle.com',
        details: 'Suspicious login attempt detected from unknown IP, Blocked automatically',
        severity: 'high'
      },
      {
        id: '4',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        action: 'HIPAA Compliance Check',
        user: 'compliance@carecircle.com',
        details: 'Automated compliance scan completed, Score: 100%',
        severity: 'low'
      }
    ];

    setBlockchainRecords(mockBlockchainRecords);
    setAuditLogs(mockAuditLogs);
  }, []);

  const handleFeatureClick = (feature: SecurityFeature) => {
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

  const handleToggleFeature = async (feature: SecurityFeature) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      feature.toggle(!feature.enabled);
      setSnackbarMessage(`${feature.title} ${!feature.enabled ? 'enabled' : 'disabled'} successfully!`);
      setSnackbarSeverity('success');
      setShowSnackbar(true);
    } catch (error) {
      setSnackbarMessage(`Failed to ${!feature.enabled ? 'enable' : 'disable'} ${feature.title}`);
      setSnackbarSeverity('error');
      setShowSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const selectedFeatureData = securityFeatures.find(f => f.id === selectedFeature);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#dc2626';
      case 'high': return '#f59e0b';
      case 'medium': return '#3b82f6';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'failed': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
          py: 8,
          mb: 6,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(16, 185, 129, 0.1) 0%, transparent 50%)',
          }}
        />
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ textAlign: 'center', color: 'white' }}>
            <Zoom in timeout={1000}>
              <Typography 
                variant="h2" 
                component="h1" 
                gutterBottom
                sx={{
                  fontWeight: 800,
                  mb: 2,
                  textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                  background: 'linear-gradient(45deg, #ffffff 30%, #e2e8f0 90%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Enterprise Security
              </Typography>
            </Zoom>
            <Fade in timeout={1500}>
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 4, 
                  opacity: 0.9,
                  fontWeight: 400,
                  maxWidth: '800px',
                  mx: 'auto',
                }}
              >
                Next-generation security with blockchain, encryption, and AI-powered threat detection for comprehensive patient data protection
              </Typography>
            </Fade>
            <Fade in timeout={2000}>
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap', mt: 4 }}>
                {[
                  'End-to-End Encryption',
                  'Blockchain Health Records',
                  'HIPAA Compliance',
                  'Privacy Protection',
                  'Biometric Security',
                  'AI Threat Detection'
                ].map((feature, index) => (
                  <Chip
                    key={index}
                    label={feature}
                    sx={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.15)', 
                      color: 'white',
                      fontWeight: 600,
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                    }}
                  />
                ))}
              </Box>
            </Fade>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg">
        {/* Security Metrics Dashboard */}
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
            Security Metrics Dashboard
          </Typography>
          <Grid container spacing={3}>
            {Object.entries(securityMetrics).map(([key, value], index) => (
              <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
                <Card
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                    border: '1px solid #e2e8f0',
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                    },
                  }}
                >
                  <Typography 
                    variant="h4" 
                    component="div"
                    sx={{ 
                      fontWeight: 700,
                      color: '#2563eb',
                      mb: 1,
                    }}
                  >
                    {value}%
                  </Typography>
                  <Typography 
                    variant="body2" 
                    component="div"
                    sx={{ 
                      fontWeight: 600,
                      color: '#1e293b',
                      textTransform: 'capitalize',
                    }}
                  >
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={value} 
                    sx={{ 
                      mt: 2, 
                      height: 6, 
                      borderRadius: 3,
                      backgroundColor: '#e2e8f0',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: value >= 95 ? '#10b981' : value >= 80 ? '#f59e0b' : '#ef4444',
                      }
                    }} 
                  />
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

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
              <Grid item xs={12} sm={6} md={4} key={index}>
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
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                    border: '1px solid #e2e8f0',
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
                      sx={{ lineHeight: 1.6, mb: 2, fontSize: '0.9rem' }}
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
                            disabled={loading}
                          />
                        }
                        label={feature.enabled ? 'Enabled' : 'Disabled'}
                        sx={{ m: 0 }}
                      />
                      <Chip
                        label={feature.enabled ? 'Active' : 'Inactive'}
                        color={feature.enabled ? 'success' : 'default'}
                        size="small"
                        icon={feature.enabled ? <CheckCircle /> : <Warning />}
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

        {/* Security Management Tabs */}
        <Box sx={{ mb: 8 }}>
          <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="fullWidth"
              sx={{
                backgroundColor: '#f8fafc',
                '& .MuiTab-root': {
                  fontWeight: 600,
                  textTransform: 'none',
                },
              }}
            >
              <Tab label="Blockchain Records" icon={<AccountTree />} />
              <Tab label="Audit Logs" icon={<History />} />
              <Tab label="Security Reports" icon={<Report />} />
              <Tab label="Settings" icon={<Settings />} />
            </Tabs>

            {/* Blockchain Records Tab */}
            {tabValue === 0 && (
              <Box sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                  Blockchain Health Records
                </Typography>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Hash</TableCell>
                        <TableCell>Data Type</TableCell>
                        <TableCell>Timestamp</TableCell>
                        <TableCell>Block Number</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {blockchainRecords.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                              {record.hash.substring(0, 20)}...
                            </Typography>
                          </TableCell>
                          <TableCell>{record.dataType}</TableCell>
                          <TableCell>
                            {new Date(record.timestamp).toLocaleString()}
                          </TableCell>
                          <TableCell>{record.blockNumber}</TableCell>
                          <TableCell>
                            <Chip
                              label={record.status}
                              color={record.status === 'verified' ? 'success' : record.status === 'pending' ? 'warning' : 'error'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <IconButton size="small">
                              <Visibility />
                            </IconButton>
                            <IconButton size="small">
                              <Download />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {/* Audit Logs Tab */}
            {tabValue === 1 && (
              <Box sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                  Security Audit Logs
                </Typography>
                <List>
                  {auditLogs.map((log) => (
                    <ListItem key={log.id} sx={{ border: '1px solid #e2e8f0', borderRadius: 2, mb: 2 }}>
                      <ListItemIcon>
                        <Badge
                          badgeContent=""
                          sx={{
                            '& .MuiBadge-badge': {
                              backgroundColor: getSeverityColor(log.severity),
                              width: 12,
                              height: 12,
                            },
                          }}
                        >
                          <Security />
                        </Badge>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {log.action}
                            </Typography>
                            <Chip
                              label={log.severity}
                              size="small"
                              sx={{
                                backgroundColor: getSeverityColor(log.severity),
                                color: 'white',
                                fontWeight: 600,
                              }}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {log.details}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(log.timestamp).toLocaleString()} • {log.user}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {/* Security Reports Tab */}
            {tabValue === 2 && (
              <Box sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                  Security Reports
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Card sx={{ p: 3, height: '100%' }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                        HIPAA Compliance Report
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        Comprehensive HIPAA compliance assessment covering all privacy and security requirements.
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Chip label="100% Compliant" color="success" />
                        <Button variant="outlined" size="small">
                          <Download sx={{ mr: 1 }} />
                          Download
                        </Button>
                      </Box>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Card sx={{ p: 3, height: '100%' }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                        Security Assessment
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        Detailed security assessment including vulnerability scans and penetration testing results.
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Chip label="Low Risk" color="success" />
                        <Button variant="outlined" size="small">
                          <Download sx={{ mr: 1 }} />
                          Download
                        </Button>
                      </Box>
                    </Card>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Settings Tab */}
            {tabValue === 3 && (
              <Box sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                  Security Settings
                </Typography>
                <Grid container spacing={3}>
                  {securityFeatures.map((feature) => (
                    <Grid item xs={12} md={6} key={feature.id}>
                      <Card sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Avatar sx={{ bgcolor: feature.color, mr: 2 }}>
                            {feature.icon}
                          </Avatar>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {feature.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {feature.description}
                            </Typography>
                          </Box>
                        </Box>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={feature.enabled}
                              onChange={() => handleToggleFeature(feature)}
                              color="primary"
                            />
                          }
                          label={feature.enabled ? 'Enabled' : 'Disabled'}
                        />
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Paper>
        </Box>
      </Container>

      {/* Feature Details Dialog */}
      <Dialog 
        open={showDetailsDialog} 
        onClose={handleCloseDialog}
        maxWidth="lg"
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
              <Grid item xs={12} sm={6} md={3} key={key}>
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

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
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
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Benefits:
              </Typography>
              <List>
                {selectedFeatureData?.benefits?.map((benefit: string, index: number) => (
                  <ListItem key={index} sx={{ py: 0.5 }}>
                    <ListItemIcon>
                      <CheckCircle color="success" />
                    </ListItemIcon>
                    <ListItemText primary={benefit} />
                  </ListItem>
                ))}
              </List>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Implementation Steps:
            </Typography>
            <Stepper orientation="vertical">
              {selectedFeatureData?.implementation?.map((step: string, index: number) => (
                <Step key={index}>
                  <StepLabel>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      Step {index + 1}
                    </Typography>
                  </StepLabel>
                  <StepContent>
                    <Typography variant="body2" color="text.secondary">
                      {step}
                    </Typography>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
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
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default EnterpriseSecurity;
