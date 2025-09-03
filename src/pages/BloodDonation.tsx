import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Chip,
  Stepper,
  Step,
  StepLabel,
  Paper,
} from '@mui/material';
import {
  Favorite,
  LocationOn,
  AccessTime,
  Person,
  Phone,
  Email,
} from '@mui/icons-material';

interface DonationCenter {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  distance: string;
  nextAvailable: string;
  bloodTypes: string[];
}

const BloodDonation = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [donationForm, setDonationForm] = useState({
    name: '',
    email: '',
    phone: '',
    bloodType: '',
    preferredDate: '',
    preferredTime: '',
    centerId: '',
  });
  const [success, setSuccess] = useState('');

  // Mock donation centers
  const donationCenters: DonationCenter[] = [
    {
      id: '1',
      name: 'City Blood Bank',
      address: '123 Medical Center Drive, New York, NY',
      phone: '+1 (555) 123-4567',
      email: 'info@citybloodbank.com',
      distance: '2.1 km',
      nextAvailable: 'Tomorrow, 9:00 AM',
      bloodTypes: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    {
      id: '2',
      name: 'Community Blood Center',
      address: '456 Health Avenue, New York, NY',
      phone: '+1 (555) 234-5678',
      email: 'donate@communityblood.org',
      distance: '3.5 km',
      nextAvailable: 'Today, 2:00 PM',
      bloodTypes: ['A+', 'B+', 'O+', 'O-'],
    },
    {
      id: '3',
      name: 'Red Cross Blood Services',
      address: '789 Care Street, New York, NY',
      phone: '+1 (555) 345-6789',
      email: 'donations@redcross.org',
      distance: '4.2 km',
      nextAvailable: 'Wednesday, 10:00 AM',
      bloodTypes: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
  ];

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async () => {
    setSuccess('Blood donation appointment scheduled successfully! You will receive a confirmation email shortly.');
    setActiveStep(0);
    setDonationForm({
      name: '',
      email: '',
      phone: '',
      bloodType: '',
      preferredDate: '',
      preferredTime: '',
      centerId: '',
    });
  };

  const steps = ['Select Center', 'Personal Details', 'Schedule Appointment'];

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            {donationCenters.map((center) => (
              <Grid item xs={12} md={6} lg={4} key={center.id}>
                <Card 
                  sx={{ 
                    cursor: 'pointer',
                    border: donationForm.centerId === center.id ? '2px solid #1976d2' : '1px solid #e0e0e0'
                  }}
                  onClick={() => setDonationForm(prev => ({ ...prev, centerId: center.id }))}
                >
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {center.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocationOn sx={{ mr: 1, fontSize: 20 }} />
                      <Typography variant="body2">
                        {center.address}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Phone sx={{ mr: 1, fontSize: 20 }} />
                      <Typography variant="body2">
                        {center.phone}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Email sx={{ mr: 1, fontSize: 20 }} />
                      <Typography variant="body2">
                        {center.email}
                      </Typography>
                    </Box>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Distance: {center.distance}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Next Available: {center.nextAvailable}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" gutterBottom>
                        Accepts Blood Types:
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {center.bloodTypes.map((type) => (
                          <Chip
                            key={type}
                            label={type}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Full Name"
                value={donationForm.name}
                onChange={(e) => setDonationForm(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={donationForm.email}
                onChange={(e) => setDonationForm(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={donationForm.phone}
                onChange={(e) => setDonationForm(prev => ({ ...prev, phone: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Blood Type</InputLabel>
                <Select
                  value={donationForm.bloodType}
                  onChange={(e) => setDonationForm(prev => ({ ...prev, bloodType: e.target.value }))}
                  label="Blood Type"
                >
                  <MenuItem value="A+">A+</MenuItem>
                  <MenuItem value="A-">A-</MenuItem>
                  <MenuItem value="B+">B+</MenuItem>
                  <MenuItem value="B-">B-</MenuItem>
                  <MenuItem value="AB+">AB+</MenuItem>
                  <MenuItem value="AB-">AB-</MenuItem>
                  <MenuItem value="O+">O+</MenuItem>
                  <MenuItem value="O-">O-</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Preferred Date"
                type="date"
                value={donationForm.preferredDate}
                onChange={(e) => setDonationForm(prev => ({ ...prev, preferredDate: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Preferred Time"
                type="time"
                value={donationForm.preferredTime}
                onChange={(e) => setDonationForm(prev => ({ ...prev, preferredTime: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <Alert severity="info">
                <Typography variant="body2">
                  <strong>Before donating blood:</strong>
                </Typography>
                <Typography variant="body2">
                  • Get a good night's sleep (7-9 hours)
                </Typography>
                <Typography variant="body2">
                  • Eat a healthy meal before donation
                </Typography>
                <Typography variant="body2">
                  • Drink plenty of fluids
                </Typography>
                <Typography variant="body2">
                  • Bring a valid ID
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 8, mb: 6 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Blood Donation
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Schedule your blood donation and help save lives
        </Typography>

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        <Paper sx={{ p: 3, mb: 4 }}>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {renderStepContent(activeStep)}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
            >
              Back
            </Button>
            
            {activeStep === steps.length - 1 ? (
              <Button
                variant="contained"
                color="primary"
                onClick={handleSubmit}
                disabled={!donationForm.centerId || !donationForm.name || !donationForm.email}
              >
                Schedule Donation
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={
                  (activeStep === 0 && !donationForm.centerId) ||
                  (activeStep === 1 && (!donationForm.name || !donationForm.email || !donationForm.bloodType))
                }
              >
                Next
              </Button>
            )}
          </Box>
        </Paper>

        {/* Blood Donation Facts */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <Favorite sx={{ mr: 1, color: 'error.main' }} />
                  Why Donate Blood?
                </Typography>
                <Typography variant="body2" paragraph>
                  • One donation can save up to 3 lives
                </Typography>
                <Typography variant="body2" paragraph>
                  • Blood is needed every 2 seconds
                </Typography>
                <Typography variant="body2" paragraph>
                  • Only 3% of eligible people donate
                </Typography>
                <Typography variant="body2">
                  • Your donation helps accident victims, surgery patients, and cancer patients
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <AccessTime sx={{ mr: 1, color: 'primary.main' }} />
                  Donation Process
                </Typography>
                <Typography variant="body2" paragraph>
                  • Registration and health screening (10-15 minutes)
                </Typography>
                <Typography variant="body2" paragraph>
                  • Blood donation (8-10 minutes)
                </Typography>
                <Typography variant="body2" paragraph>
                  • Rest and refreshments (10-15 minutes)
                </Typography>
                <Typography variant="body2">
                  • Total time: approximately 30-40 minutes
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default BloodDonation; 