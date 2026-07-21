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
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';

const steps = ['Driver Information', 'Vehicle Details', 'Services & Equipment'];

const RegisterAmbulance = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    driverName: '',
    driverId: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    license: '',
    experience: 0,
    certifications: [] as string[],
    vehicleNumber: '',
    vehicleType: '',
    vehicleModel: '',
    year: '',
    equipment: [] as string[],
    capabilities: [] as string[],
    serviceArea: {
      city: '',
      state: '',
      zipCode: ''
    },
    operatingHours: {
      start: '00:00',
      end: '23:59'
    }
  });

  const [newCertification, setNewCertification] = useState('');
  const [newEquipment, setNewEquipment] = useState('');
  const [newCapability, setNewCapability] = useState('');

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

  const handleServiceAreaChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      serviceArea: {
        ...prev.serviceArea,
        [field]: value
      }
    }));
  };

  const handleOperatingHoursChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      operatingHours: {
        ...prev.operatingHours,
        [field]: value
      }
    }));
  };

  const addCertification = () => {
    if (newCertification && !formData.certifications.includes(newCertification)) {
      setFormData(prev => ({
        ...prev,
        certifications: [...prev.certifications, newCertification]
      }));
      setNewCertification('');
    }
  };

  const removeCertification = (certification: string) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter(c => c !== certification)
    }));
  };

  const addEquipment = () => {
    if (newEquipment && !formData.equipment.includes(newEquipment)) {
      setFormData(prev => ({
        ...prev,
        equipment: [...prev.equipment, newEquipment]
      }));
      setNewEquipment('');
    }
  };

  const removeEquipment = (equipment: string) => {
    setFormData(prev => ({
      ...prev,
      equipment: prev.equipment.filter(e => e !== equipment)
    }));
  };

  const addCapability = () => {
    if (newCapability && !formData.capabilities.includes(newCapability)) {
      setFormData(prev => ({
        ...prev,
        capabilities: [...prev.capabilities, newCapability]
      }));
      setNewCapability('');
    }
  };

  const removeCapability = (capability: string) => {
    setFormData(prev => ({
      ...prev,
      capabilities: prev.capabilities.filter(c => c !== capability)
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
        driverName: formData.driverName,
        driverId: formData.driverId,
        phone: formData.phone,
        license: formData.license,
        experience: formData.experience,
        vehicleNumber: formData.vehicleNumber,
        vehicleType: formData.vehicleType,
        vehicleModel: formData.vehicleModel,
        year: formData.year,
        equipment: formData.equipment,
        capabilities: formData.capabilities,
        serviceArea: formData.serviceArea,
        operatingHours: formData.operatingHours,
        certifications: formData.certifications,
      };

      const res = await fetch('http://localhost:5000/api/ambulance/register', {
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
                label="Driver Full Name"
                value={formData.driverName}
                onChange={(e) => handleInputChange('driverName', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Driver ID"
                value={formData.driverId}
                onChange={(e) => handleInputChange('driverId', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                required
              />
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
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Driver License Number"
                value={formData.license}
                onChange={(e) => handleInputChange('license', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Years of Experience"
                type="number"
                value={formData.experience}
                onChange={(e) => handleInputChange('experience', parseInt(e.target.value) || 0)}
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
                label="Vehicle Number"
                value={formData.vehicleNumber}
                onChange={(e) => handleInputChange('vehicleNumber', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Vehicle Type</InputLabel>
                <Select
                  value={formData.vehicleType}
                  onChange={(e) => handleInputChange('vehicleType', e.target.value)}
                  label="Vehicle Type"
                >
                  <MenuItem value="basic">Basic Ambulance</MenuItem>
                  <MenuItem value="advanced">Advanced Life Support</MenuItem>
                  <MenuItem value="critical-care">Critical Care</MenuItem>
                  <MenuItem value="neonatal">Neonatal</MenuItem>
                  <MenuItem value="air">Air Ambulance</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Vehicle Model"
                value={formData.vehicleModel}
                onChange={(e) => handleInputChange('vehicleModel', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Year"
                type="number"
                value={formData.year}
                onChange={(e) => handleInputChange('year', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Service City"
                value={formData.serviceArea.city}
                onChange={(e) => handleServiceAreaChange('city', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Service State"
                value={formData.serviceArea.state}
                onChange={(e) => handleServiceAreaChange('state', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Service ZIP Code"
                value={formData.serviceArea.zipCode}
                onChange={(e) => handleServiceAreaChange('zipCode', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Operating Hours Start"
                type="time"
                value={formData.operatingHours.start}
                onChange={(e) => handleOperatingHoursChange('start', e.target.value)}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Operating Hours End"
                type="time"
                value={formData.operatingHours.end}
                onChange={(e) => handleOperatingHoursChange('end', e.target.value)}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Driver Certifications
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Add your professional certifications and licenses.
            </Typography>

            {formData.certifications.map((certification, index) => (
              <Chip
                key={index}
                label={certification}
                onDelete={() => removeCertification(certification)}
                deleteIcon={<DeleteIcon />}
                sx={{ m: 0.5 }}
              />
            ))}

            <Box sx={{ mt: 2, p: 2, border: '1px dashed grey' }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={8}>
                  <TextField
                    fullWidth
                    label="Certification"
                    value={newCertification}
                    onChange={(e) => setNewCertification(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <IconButton onClick={addCertification} color="primary">
                    <AddIcon />
                  </IconButton>
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom>
              Vehicle Equipment
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              List the medical equipment available in your ambulance.
            </Typography>

            {formData.equipment.map((equipment, index) => (
              <Chip
                key={index}
                label={equipment}
                onDelete={() => removeEquipment(equipment)}
                deleteIcon={<DeleteIcon />}
                sx={{ m: 0.5 }}
              />
            ))}

            <Box sx={{ mt: 2, p: 2, border: '1px dashed grey' }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={8}>
                  <TextField
                    fullWidth
                    label="Equipment"
                    value={newEquipment}
                    onChange={(e) => setNewEquipment(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <IconButton onClick={addEquipment} color="primary">
                    <AddIcon />
                  </IconButton>
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom>
              Service Capabilities
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Specify the types of emergency services you can provide.
            </Typography>

            {formData.capabilities.map((capability, index) => (
              <Chip
                key={index}
                label={capability}
                onDelete={() => removeCapability(capability)}
                deleteIcon={<DeleteIcon />}
                sx={{ m: 0.5 }}
              />
            ))}

            <Box sx={{ mt: 2, p: 2, border: '1px dashed grey' }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={8}>
                  <TextField
                    fullWidth
                    label="Capability"
                    value={newCapability}
                    onChange={(e) => setNewCapability(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <IconButton onClick={addCapability} color="primary">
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
                background: 'linear-gradient(45deg, #f59e0b 30%, #d97706 90%)',
                boxShadow: '0 4px 8px rgba(245, 158, 11, 0.3)',
              }}
            >
              <DirectionsCarIcon />
            </Avatar>
            <Typography variant="h4" align="center" gutterBottom>
              Ambulance Driver Registration
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Register your ambulance service to provide emergency response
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
                    background: 'linear-gradient(45deg, #f59e0b 30%, #d97706 90%)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #d97706 30%, #b45309 90%)',
                    },
                  }}
                >
                  {loading ? 'Creating Account...' : 'Create Ambulance Account'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  sx={{
                    background: 'linear-gradient(45deg, #f59e0b 30%, #d97706 90%)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #d97706 30%, #b45309 90%)',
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

export default RegisterAmbulance; 