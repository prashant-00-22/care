import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  Grid,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  GetApp as InstallIcon,
  PhoneAndroid as MobileIcon,
  Computer as DesktopIcon,
  Share as ShareIcon,
  QrCode as QRCodeIcon,
  ContentCopy as CopyIcon,
  CheckCircle as CheckIcon,
} from '@mui/icons-material';
import QRCode from 'qrcode';

const EmergencyShortcut = () => {
  const [showQRCode, setShowQRCode] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    // Check if PWA install prompt is available
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    });

    // Generate QR code URL
    const currentUrl = window.location.origin + '/sos-shortcut.html';
    setQrCodeUrl(currentUrl);
  }, []);

  const handleInstallPWA = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      console.log(`User response to the install prompt: ${outcome}`);
      setInstallPrompt(null);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(qrCodeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const generateQRCode = async () => {
    try {
      const qrCodeDataURL = await QRCode.toDataURL(qrCodeUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#e53935',
          light: '#ffffff'
        }
      });
      setQrCodeUrl(qrCodeDataURL);
      setShowQRCode(true);
    } catch (err) {
      console.error('Failed to generate QR code:', err);
    }
  };

  const createDesktopShortcut = () => {
    // For Windows
    if (navigator.userAgent.includes('Windows')) {
      const shortcutScript = `
        @echo off
        echo Creating Emergency SOS Desktop Shortcut...
        powershell -Command "& {$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut('%USERPROFILE%\\Desktop\\Emergency SOS.url'); $Shortcut.TargetPath = '${window.location.origin}/sos-shortcut.html'; $Shortcut.Save()}"
        echo Shortcut created on Desktop!
        pause
      `;
      
      const blob = new Blob([shortcutScript], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'create_shortcut.bat';
      a.click();
      URL.revokeObjectURL(url);
    } else {
      // For other platforms, show instructions
      alert('Please manually create a bookmark or shortcut to: ' + qrCodeUrl);
    }
  };

  const shareEmergencyLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Emergency SOS - Care Circle',
          text: 'Install this emergency SOS app for instant access during emergencies',
          url: qrCodeUrl,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant="h3" gutterBottom sx={{ fontWeight: 700, color: '#d32f2f' }}>
          Emergency SOS Shortcut
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Install Emergency SOS on your device for instant access during emergencies
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Mobile Installation */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', border: '2px solid #e53935' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <MobileIcon sx={{ fontSize: 60, color: '#e53935', mb: 2 }} />
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                  Mobile Installation
                </Typography>
              </Box>
              
              <List>
                <ListItem>
                  <ListItemIcon>
                    <CheckIcon color="success" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Add to Home Screen" 
                    secondary="Tap the share button and select 'Add to Home Screen'"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CheckIcon color="success" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Works Offline" 
                    secondary="Emergency SOS works even without internet connection"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CheckIcon color="success" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Instant Access" 
                    secondary="One-tap emergency activation from your home screen"
                  />
                </ListItem>
              </List>

              <Box sx={{ mt: 3 }}>
                {installPrompt ? (
                  <Button
                    variant="contained"
                    color="error"
                    size="large"
                    startIcon={<InstallIcon />}
                    onClick={handleInstallPWA}
                    fullWidth
                    sx={{ py: 1.5 }}
                  >
                    Install Emergency SOS App
                  </Button>
                ) : (
                  <Alert severity="info" sx={{ mb: 2 }}>
                    Your browser doesn't support PWA installation. Use the QR code or manual installation.
                  </Alert>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Desktop Installation */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', border: '2px solid #1976d2' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <DesktopIcon sx={{ fontSize: 60, color: '#1976d2', mb: 2 }} />
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                  Desktop Shortcut
                </Typography>
              </Box>
              
              <List>
                <ListItem>
                  <ListItemIcon>
                    <CheckIcon color="success" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Desktop Shortcut" 
                    secondary="Create a shortcut on your desktop for quick access"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CheckIcon color="success" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Bookmark" 
                    secondary="Add to browser bookmarks for easy access"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CheckIcon color="success" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Always Available" 
                    secondary="Access emergency services from any device"
                  />
                </ListItem>
              </List>

              <Box sx={{ mt: 3 }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  startIcon={<DesktopIcon />}
                  onClick={createDesktopShortcut}
                  fullWidth
                  sx={{ py: 1.5, mb: 2 }}
                >
                  Create Desktop Shortcut
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* QR Code and Sharing */}
        <Grid item xs={12}>
          <Card sx={{ border: '2px solid #4caf50' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <QRCodeIcon sx={{ fontSize: 60, color: '#4caf50', mb: 2 }} />
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                  Share Emergency Link
                </Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" gutterBottom>
                      Emergency SOS URL
                    </Typography>
                    <Box sx={{ 
                      p: 2, 
                      backgroundColor: '#f5f5f5', 
                      borderRadius: 2, 
                      mb: 2,
                      wordBreak: 'break-all'
                    }}>
                      <Typography variant="body2" fontFamily="monospace">
                        {qrCodeUrl}
                      </Typography>
                    </Box>
                    <Button
                      variant="outlined"
                      startIcon={copied ? <CheckIcon /> : <CopyIcon />}
                      onClick={copyToClipboard}
                      sx={{ mr: 1 }}
                    >
                      {copied ? 'Copied!' : 'Copy URL'}
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<ShareIcon />}
                      onClick={shareEmergencyLink}
                    >
                      Share
                    </Button>
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" gutterBottom>
                      QR Code
                    </Typography>
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<QRCodeIcon />}
                      onClick={generateQRCode}
                      fullWidth
                      sx={{ py: 1.5 }}
                    >
                      Generate QR Code
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* QR Code Dialog */}
      <Dialog open={showQRCode} onClose={() => setShowQRCode(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ textAlign: 'center' }}>
          Emergency SOS QR Code
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center' }}>
          <Box sx={{ mb: 2 }}>
            <img 
              src={qrCodeUrl} 
              alt="Emergency SOS QR Code" 
              style={{ maxWidth: '100%', height: 'auto' }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary">
            Scan this QR code with your mobile device to install Emergency SOS
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowQRCode(false)}>Close</Button>
          <Button onClick={copyToClipboard} startIcon={<CopyIcon />}>
            Copy URL
          </Button>
        </DialogActions>
      </Dialog>

      {/* Emergency Instructions */}
      <Box sx={{ mt: 4, p: 3, backgroundColor: '#fff3e0', borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom sx={{ color: '#e65100', fontWeight: 600 }}>
          🚨 Emergency Instructions
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>For immediate emergency assistance:</strong>
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText 
              primary="1. Open Emergency SOS app" 
              secondary="Tap the app icon on your home screen or desktop"
            />
          </ListItem>
          <ListItem>
            <ListItemText 
              primary="2. Tap the SOS button" 
              secondary="Large red button will activate emergency response"
            />
          </ListItem>
          <ListItem>
            <ListItemText 
              primary="3. Stay calm and wait" 
              secondary="Emergency services will be dispatched automatically"
            />
          </ListItem>
          <ListItem>
            <ListItemText 
              primary="4. Follow instructions" 
              secondary="Emergency responders will guide you through the process"
            />
          </ListItem>
        </List>
        
        <Divider sx={{ my: 2 }} />
        
        <Typography variant="body2" color="text.secondary">
          <strong>Note:</strong> This app works best when location services are enabled. 
          Make sure to grant location permissions for accurate emergency response.
        </Typography>
      </Box>
    </Container>
  );
};

export default EmergencyShortcut;
