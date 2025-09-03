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
  Avatar,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  Paper,
} from '@mui/material';
import {
  Person,
  Phone,
  Email,
  LocationOn,
  AccessTime,
  Star,
  CalendarToday,
  Schedule,
} from '@mui/icons-material';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  address: string;
  phone: string;
  email: string;
  rating: number;
  experience: string;
  education: string;
  languages: string[];
  nextAvailable: string;
  consultationFee: string;
  image: string;
}

interface AppointmentForm {
  doctorId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  symptoms: string;
}

const DoctorAppointment = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [showDoctorDetails, setShowDoctorDetails] = useState(false);
  const [appointmentForm, setAppointmentForm] = useState<AppointmentForm>({
    doctorId: '',
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    appointmentDate: '',
    appointmentTime: '',
    reason: '',
    symptoms: '',
  });
  const [success, setSuccess] = useState('');

  // Mock doctors data
  const doctors: Doctor[] = [
    {
      id: '1',
      name: 'Dr. Sarah Johnson',
      specialty: 'Cardiology',
      hospital: 'City General Hospital',
      address: '123 Medical Center Drive, New York, NY',
      phone: '+1 (555) 123-4567',
      email: 'sarah.johnson@cityhospital.com',
      rating: 4.8,
      experience: '15 years',
      education: 'Harvard Medical School',
      languages: ['English', 'Spanish'],
      nextAvailable: 'Tomorrow, 10:00 AM',
      consultationFee: '$150',
      image: 'https://via.placeholder.com/100',
    },
    {
      id: '2',
      name: 'Dr. Michael Chen',
      specialty: 'Neurology',
      hospital: 'St. Mary\'s Medical Center',
      address: '456 Health Avenue, New York, NY',
      phone: '+1 (555) 234-5678',
      email: 'michael.chen@stmarys.com',
      rating: 4.9,
      experience: '12 years',
      education: 'Stanford Medical School',
      languages: ['English', 'Mandarin'],
      nextAvailable: 'Today, 2:00 PM',
      consultationFee: '$180',
      image: 'https://via.placeholder.com/100',
    },
    {
      id: '3',
      name: 'Dr. Emily Rodriguez',
      specialty: 'Pediatrics',
      hospital: 'Community Health Hospital',
      address: '789 Care Street, New York, NY',
      phone: '+1 (555) 345-6789',
      email: 'emily.rodriguez@communityhealth.com',
      rating: 4.7,
      experience: '8 years',
      education: 'Yale Medical School',
      languages: ['English', 'Spanish', 'Portuguese'],
      nextAvailable: 'Wednesday, 9:00 AM',
      consultationFee: '$120',
      image: 'https://via.placeholder.com/100',
    },
    {
      id: '4',
      name: 'Dr. David Wilson',
      specialty: 'Orthopedics',
      hospital: 'City General Hospital',
      address: '123 Medical Center Drive, New York, NY',
      phone: '+1 (555) 456-7890',
      email: 'david.wilson@cityhospital.com',
      rating: 4.6,
      experience: '20 years',
      education: 'Johns Hopkins Medical School',
      languages: ['English'],
      nextAvailable: 'Friday, 11:00 AM',
      consultationFee: '$200',
      image: 'https://via.placeholder.com/100',
    },
    {
      id: '5',
      name: 'Dr. Lisa Park',
      specialty: 'Dermatology',
      hospital: 'St. Mary\'s Medical Center',
      address: '456 Health Avenue, New York, NY',
      phone: '+1 (555) 567-8901',
      email: 'lisa.park@stmarys.com',
      rating: 4.8,
      experience: '10 years',
      education: 'UCLA Medical School',
      languages: ['English', 'Korean'],
      nextAvailable: 'Thursday, 3:00 PM',
      consultationFee: '$160',
      image: 'https://via.placeholder.com/100',
    },
    {
      id: '6',
      name: 'Dr. Robert Taylor',
      specialty: 'Psychiatry',
      hospital: 'Community Health Hospital',
      address: '789 Care Street, New York, NY',
      phone: '+1 (555) 678-9012',
      email: 'robert.taylor@communityhealth.com',
      rating: 4.9,
      experience: '18 years',
      education: 'Columbia Medical School',
      languages: ['English', 'French'],
      nextAvailable: 'Tuesday, 1:00 PM',
      consultationFee: '$170',
      image: 'https://via.placeholder.com/100',
    },
  ];

  const specialties = ['All', 'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'Psychiatry'];

  const filteredDoctors = doctors.filter(doctor => {
    const matchesSpecialty = selectedSpecialty === 'All' || doctor.specialty === selectedSpecialty;
    const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doctor.hospital.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSpecialty && matchesSearch;
  });

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async () => {
    setSuccess('Appointment scheduled successfully! You will receive a confirmation email shortly.');
    setActiveStep(0);
    setAppointmentForm({
      doctorId: '',
      patientName: '',
      patientEmail: '',
      patientPhone: '',
      appointmentDate: '',
      appointmentTime: '',
      reason: '',
      symptoms: '',
    });
    setSelectedDoctor(null);
  };

  const steps = ['Select Doctor', 'Patient Details', 'Schedule Appointment'];

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search doctors, specialties, or hospitals..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Specialty</InputLabel>
                  <Select
                    value={selectedSpecialty}
                    onChange={(e) => setSelectedSpecialty(e.target.value)}
                    label="Specialty"
                  >
                    {specialties.map((specialty) => (
                      <MenuItem key={specialty} value={specialty}>
                        {specialty}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Grid container spacing={3}>
              {filteredDoctors.map((doctor) => (
                <Grid item xs={12} md={6} lg={4} key={doctor.id}>
                  <Card 
                    sx={{ 
                      cursor: 'pointer',
                      border: selectedDoctor?.id === doctor.id ? '2px solid #1976d2' : '1px solid #e0e0e0'
                    }}
                    onClick={() => {
                      setSelectedDoctor(doctor);
                      setAppointmentForm(prev => ({ ...prev, doctorId: doctor.id }));
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Avatar src={doctor.image} sx={{ mr: 2, width: 60, height: 60 }} />
                        <Box>
                          <Typography variant="h6" gutterBottom>
                            {doctor.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {doctor.specialty}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Rating value={doctor.rating} precision={0.1} size="small" readOnly />
                            <Typography variant="body2" sx={{ ml: 1 }}>
                              {doctor.rating}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                      
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <LocationOn sx={{ mr: 1, fontSize: 16 }} />
                          {doctor.hospital}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {doctor.experience} experience
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Consultation: {doctor.consultationFee}
                        </Typography>
                      </Box>

                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" gutterBottom>
                          Languages:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {doctor.languages.map((language) => (
                            <Chip
                              key={language}
                              label={language}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                          Next Available: {doctor.nextAvailable}
                        </Typography>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDoctor(doctor);
                            setShowDoctorDetails(true);
                          }}
                        >
                          View Details
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Patient Name"
                value={appointmentForm.patientName}
                onChange={(e) => setAppointmentForm(prev => ({ ...prev, patientName: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={appointmentForm.patientEmail}
                onChange={(e) => setAppointmentForm(prev => ({ ...prev, patientEmail: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={appointmentForm.patientPhone}
                onChange={(e) => setAppointmentForm(prev => ({ ...prev, patientPhone: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Reason for Visit"
                value={appointmentForm.reason}
                onChange={(e) => setAppointmentForm(prev => ({ ...prev, reason: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Symptoms (Optional)"
                multiline
                rows={3}
                value={appointmentForm.symptoms}
                onChange={(e) => setAppointmentForm(prev => ({ ...prev, symptoms: e.target.value }))}
                placeholder="Describe your symptoms..."
              />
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
                value={appointmentForm.appointmentDate}
                onChange={(e) => setAppointmentForm(prev => ({ ...prev, appointmentDate: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Preferred Time"
                type="time"
                value={appointmentForm.appointmentTime}
                onChange={(e) => setAppointmentForm(prev => ({ ...prev, appointmentTime: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            {selectedDoctor && (
              <Grid item xs={12}>
                <Alert severity="info">
                  <Typography variant="body2">
                    <strong>Selected Doctor:</strong> {selectedDoctor.name} - {selectedDoctor.specialty}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Hospital:</strong> {selectedDoctor.hospital}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Consultation Fee:</strong> {selectedDoctor.consultationFee}
                  </Typography>
                </Alert>
              </Grid>
            )}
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
          Doctor Appointments
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Book appointments with qualified doctors in your area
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
                disabled={!appointmentForm.doctorId || !appointmentForm.patientName || !appointmentForm.patientEmail}
              >
                Schedule Appointment
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={
                  (activeStep === 0 && !selectedDoctor) ||
                  (activeStep === 1 && (!appointmentForm.patientName || !appointmentForm.patientEmail))
                }
              >
                Next
              </Button>
            )}
          </Box>
        </Paper>

        {/* Doctor Details Dialog */}
        <Dialog
          open={showDoctorDetails}
          onClose={() => setShowDoctorDetails(false)}
          maxWidth="md"
          fullWidth
        >
          {selectedDoctor && (
            <>
              <DialogTitle>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar src={selectedDoctor.image} sx={{ mr: 2, width: 60, height: 60 }} />
                  <Box>
                    <Typography variant="h6">{selectedDoctor.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedDoctor.specialty}
                    </Typography>
                  </Box>
                </Box>
              </DialogTitle>
              <DialogContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="h6" gutterBottom>Contact Information</Typography>
                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Phone sx={{ mr: 1, fontSize: 16 }} />
                      {selectedDoctor.phone}
                    </Typography>
                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Email sx={{ mr: 1, fontSize: 16 }} />
                      {selectedDoctor.email}
                    </Typography>
                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <LocationOn sx={{ mr: 1, fontSize: 16 }} />
                      {selectedDoctor.address}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="h6" gutterBottom>Professional Details</Typography>
                    <Typography variant="body2" paragraph>
                      <strong>Experience:</strong> {selectedDoctor.experience}
                    </Typography>
                    <Typography variant="body2" paragraph>
                      <strong>Education:</strong> {selectedDoctor.education}
                    </Typography>
                    <Typography variant="body2" paragraph>
                      <strong>Rating:</strong> {selectedDoctor.rating}/5
                    </Typography>
                    <Typography variant="body2" paragraph>
                      <strong>Consultation Fee:</strong> {selectedDoctor.consultationFee}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>Languages</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {selectedDoctor.languages.map((language) => (
                        <Chip key={language} label={language} />
                      ))}
                    </Box>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setShowDoctorDetails(false)}>Close</Button>
                <Button
                  variant="contained"
                  onClick={() => {
                    setShowDoctorDetails(false);
                    setActiveStep(1);
                  }}
                >
                  Book Appointment
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Box>
    </Container>
  );
};

export default DoctorAppointment; 