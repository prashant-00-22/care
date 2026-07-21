import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Chip,
  IconButton,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Divider,
  Avatar,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';

const steps = ['Basic Information', 'Contact & Location', 'Services & Capabilities'];

const RegisterHospital = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    emergencyPhone: '',
    website: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'USA'
    },
    specialties: [] as string[],
    emergencyServices: {
      traumaCenter: false,
      strokeCenter: false,
      cardiacCenter: false,
      burnUnit: false,
      pediatricEmergency: false
    },
    capacity: {
      totalBeds: 0,
      occupiedBeds: 0
    },
    insurance: [] as string[]
  });

  const [newSpecialty, setNewSpecialty] = useState('');
  const [newInsurance, setNewInsurance] = useState('');

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddressChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      address: {
        ...prev.address,
        [field]: value
      }
    }));
  };

  const handleEmergencyServicesChange = (service: string, value: boolean) => {
    setFormData(prev => ({
      ...prev,
      emergencyServices: {
        ...prev.emergencyServices,
        [service]: value
      }
    }));
  };

  const addSpecialty = () => {
    if (newSpecialty && !formData.specialties.includes(newSpecialty)) {
      setFormData(prev => ({
        ...prev,
        specialties: [...prev.specialties, newSpecialty]
      }));
      setNewSpecialty('');
    }
  };

  const removeSpecialty = (specialty: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter(s => s !== specialty)
    }));
  };

  const addInsurance = () => {
    if (newInsurance && !formData.insurance.includes(newInsurance)) {
      setFormData(prev => ({
        ...prev,
        insurance: [...prev.insurance, newInsurance]
      }));
      setNewInsurance('');
    }
  };

  const removeInsurance = (insurance: string) => {
    setFormData(prev => ({
      ...prev,
      insurance: prev.insurance.filter(i => i !== insurance)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        email: formData.email,
        password: formData.password,
        name: formData.name,
        type: formData.type,
        phone: formData.phone,
        emergencyPhone: formData.emergencyPhone,
        website: formData.website,
        address: formData.address,
        specialties: formData.specialties,
        emergencyServices: formData.emergencyServices,
        capacity: formData.capacity,
        insurance: formData.insurance,
      };

      const res = await fetch('http://localhost:5000/api/hospitals/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || data?.message || 'Registration failed');
        return;
      }

      navigate('/login');
    } catch (error: any) {
      setError(error?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Hospital Name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Hospital Type</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  label="Hospital Type"
                >
                  <MenuItem value="public">Public Hospital</MenuItem>
                  <MenuItem value="private">Private Hospital</MenuItem>
                  <MenuItem value="specialized">Specialized Center</MenuItem>
                  <MenuItem value="trauma-center">Trauma Center</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Password"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Confirm Password"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                required
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Emergency Phone"
                value={formData.emergencyPhone}
                onChange={(e) => handleInputChange('emergencyPhone', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Website (Optional)"
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Street Address"
                value={formData.address.street}
                onChange={(e) => handleAddressChange('street', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="City"
                value={formData.address.city}
                onChange={(e) => handleAddressChange('city', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="State"
                value={formData.address.state}
                onChange={(e) => handleAddressChange('state', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="ZIP Code"
                value={formData.address.zipCode}
                onChange={(e) => handleAddressChange('zipCode', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Total Beds"
                type="number"
                value={formData.capacity.totalBeds}
                onChange={(e) => handleInputChange('capacity', {
                  ...formData.capacity,
                  totalBeds: parseInt(e.target.value) || 0
                })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Currently Occupied Beds"
                type="number"
                value={formData.capacity.occupiedBeds}
                onChange={(e) => handleInputChange('capacity', {
                  ...formData.capacity,
                  occupiedBeds: parseInt(e.target.value) || 0
                })}
                required
              />
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Emergency Services
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.emergencyServices.traumaCenter}
                      onChange={(e) => handleEmergencyServicesChange('traumaCenter', e.target.checked)}
                    />
                  }
                  label="Trauma Center"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.emergencyServices.strokeCenter}
                      onChange={(e) => handleEmergencyServicesChange('strokeCenter', e.target.checked)}
                    />
                  }
                  label="Stroke Center"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.emergencyServices.cardiacCenter}
                      onChange={(e) => handleEmergencyServicesChange('cardiacCenter', e.target.checked)}
                    />
                  }
                  label="Cardiac Center"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.emergencyServices.burnUnit}
                      onChange={(e) => handleEmergencyServicesChange('burnUnit', e.target.checked)}
                    />
                  }
                  label="Burn Unit"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.emergencyServices.pediatricEmergency}
                      onChange={(e) => handleEmergencyServicesChange('pediatricEmergency', e.target.checked)}
                    />
                  }
                  label="Pediatric Emergency"
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom>
              Medical Specialties
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Add the medical specialties your hospital offers.
            </Typography>

            {formData.specialties.map((specialty, index) => (
              <Chip
                key={index}
                label={specialty}
                onDelete={() => removeSpecialty(specialty)}
                deleteIcon={<DeleteIcon />}
                sx={{ m: 0.5 }}
              />
            ))}

            <Box sx={{ mt: 2, p: 2, border: '1px dashed grey' }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={8}>
                  <TextField
                    fullWidth
                    label="Specialty"
                    value={newSpecialty}
                    onChange={(e) => setNewSpecialty(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <IconButton onClick={addSpecialty} color="primary">
                    <AddIcon />
                  </IconButton>
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom>
              Accepted Insurance Providers
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Add the insurance providers your hospital accepts.
            </Typography>

            {formData.insurance.map((provider, index) => (
              <Chip
                key={index}
                label={provider}
                onDelete={() => removeInsurance(provider)}
                deleteIcon={<DeleteIcon />}
                sx={{ m: 0.5 }}
              />
            ))}

            <Box sx={{ mt: 2, p: 2, border: '1px dashed grey' }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={8}>
                  <TextField
                    fullWidth
                    label="Insurance Provider"
                    value={newInsurance}
                    onChange={(e) => setNewInsurance(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <IconButton onClick={addInsurance} color="primary">
                    <AddIcon />
                  </IconButton>
                </Grid>
              </Grid>
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
        <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                mx: 'auto',
                mb: 2,
                background: 'linear-gradient(45deg, #10b981 30%, #059669 90%)',
                boxShadow: '0 4px 8px rgba(16, 185, 129, 0.3)',
              }}
            >
              <LocalHospitalIcon />
            </Avatar>
            <Typography variant="h4" align="center" gutterBottom>
              Hospital Registration
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Register your hospital to provide emergency services
            </Typography>
          </Box>

          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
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
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={loading}
                  sx={{
                    background: 'linear-gradient(45deg, #10b981 30%, #059669 90%)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #059669 30%, #047857 90%)',
                    },
                  }}
                >
                  {loading ? 'Creating Account...' : 'Create Hospital Account'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  sx={{
                    background: 'linear-gradient(45deg, #10b981 30%, #059669 90%)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #059669 30%, #047857 90%)',
                    },
                  }}
                >
                  Next
                </Button>
              )}
            </Box>
          </form>

          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography variant="body2">
              Already have an account?{' '}
              <Button onClick={() => navigate('/login')} color="primary">
                Login here
              </Button>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default RegisterHospital; 