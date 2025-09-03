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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  LocationOn,
  Phone,
  Email,
  AccessTime,
  Favorite,
  Bloodtype,
  Warning,
  CheckCircle,
} from '@mui/icons-material';

interface BloodBank {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  distance: string;
  operatingHours: string;
  bloodInventory: {
    [key: string]: {
      available: number;
      critical: boolean;
    };
  };
  services: string[];
  emergencyContact: string;
}

interface BloodRequest {
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  bloodType: string;
  units: number;
  urgency: string;
  hospital: string;
  reason: string;
  requiredBy: string;
}

const BloodBank = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedBloodType, setSelectedBloodType] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBank, setSelectedBank] = useState<BloodBank | null>(null);
  const [showRequestDialog, setShowRequestDialog] = useState(false);
  const [requestForm, setRequestForm] = useState<BloodRequest>({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    bloodType: '',
    units: 1,
    urgency: 'normal',
    hospital: '',
    reason: '',
    requiredBy: '',
  });
  const [success, setSuccess] = useState('');

  // Mock blood banks data
  const bloodBanks: BloodBank[] = [
    {
      id: '1',
      name: 'City Blood Bank',
      address: '123 Medical Center Drive, New York, NY',
      phone: '+1 (555) 123-4567',
      email: 'info@citybloodbank.com',
      distance: '2.1 km',
      operatingHours: 'Mon-Fri: 8AM-6PM, Sat: 9AM-4PM',
      bloodInventory: {
        'A+': { available: 45, critical: false },
        'A-': { available: 12, critical: true },
        'B+': { available: 38, critical: false },
        'B-': { available: 8, critical: true },
        'AB+': { available: 15, critical: false },
        'AB-': { available: 5, critical: true },
        'O+': { available: 62, critical: false },
        'O-': { available: 18, critical: true },
      },
      services: ['Blood Donation', 'Blood Testing', 'Emergency Supply', 'Mobile Collection'],
      emergencyContact: '+1 (555) 123-4567',
    },
    {
      id: '2',
      name: 'Community Blood Center',
      address: '456 Health Avenue, New York, NY',
      phone: '+1 (555) 234-5678',
      email: 'donate@communityblood.org',
      distance: '3.5 km',
      operatingHours: 'Mon-Sat: 7AM-7PM, Sun: 9AM-3PM',
      bloodInventory: {
        'A+': { available: 52, critical: false },
        'A-': { available: 15, critical: false },
        'B+': { available: 41, critical: false },
        'B-': { available: 11, critical: true },
        'AB+': { available: 18, critical: false },
        'AB-': { available: 6, critical: true },
        'O+': { available: 68, critical: false },
        'O-': { available: 22, critical: false },
      },
      services: ['Blood Donation', 'Blood Testing', 'Emergency Supply', 'Plasma Collection'],
      emergencyContact: '+1 (555) 234-5678',
    },
    {
      id: '3',
      name: 'Red Cross Blood Services',
      address: '789 Care Street, New York, NY',
      phone: '+1 (555) 345-6789',
      email: 'donations@redcross.org',
      distance: '4.2 km',
      operatingHours: 'Mon-Fri: 8AM-8PM, Sat-Sun: 9AM-5PM',
      bloodInventory: {
        'A+': { available: 78, critical: false },
        'A-': { available: 25, critical: false },
        'B+': { available: 55, critical: false },
        'B-': { available: 18, critical: false },
        'AB+': { available: 28, critical: false },
        'AB-': { available: 9, critical: false },
        'O+': { available: 95, critical: false },
        'O-': { available: 32, critical: false },
      },
      services: ['Blood Donation', 'Blood Testing', 'Emergency Supply', 'Mobile Collection', 'Plasma Collection'],
      emergencyContact: '+1 (555) 345-6789',
    },
  ];

  const bloodTypes = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const filteredBanks = bloodBanks.filter(bank => {
    const matchesBloodType = selectedBloodType === 'All' || 
      (selectedBloodType && bank.bloodInventory[selectedBloodType]?.available > 0);
    const matchesSearch = bank.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         bank.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesBloodType && matchesSearch;
  });

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async () => {
    setSuccess('Blood request submitted successfully! You will be contacted shortly.');
    setShowRequestDialog(false);
    setRequestForm({
      patientName: '',
      patientEmail: '',
      patientPhone: '',
      bloodType: '',
      units: 1,
      urgency: 'normal',
      hospital: '',
      reason: '',
      requiredBy: '',
    });
  };

  const getInventoryStatus = (available: number, critical: boolean) => {
    if (critical) return { color: 'error', icon: <Warning />, text: 'Critical' };
    if (available < 10) return { color: 'warning', icon: <Warning />, text: 'Low' };
    return { color: 'success', icon: <CheckCircle />, text: 'Available' };
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 8, mb: 6 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Blood Banks
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Find nearby blood banks and check blood availability
        </Typography>

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search blood banks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Blood Type</InputLabel>
              <Select
                value={selectedBloodType}
                onChange={(e) => setSelectedBloodType(e.target.value)}
                label="Blood Type"
              >
                {bloodTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {filteredBanks.map((bank) => (
            <Grid item xs={12} md={6} lg={4} key={bank.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {bank.name}
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocationOn sx={{ mr: 1, fontSize: 16 }} />
                      {bank.address}
                    </Typography>
                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Phone sx={{ mr: 1, fontSize: 16 }} />
                      {bank.phone}
                    </Typography>
                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Email sx={{ mr: 1, fontSize: 16 }} />
                      {bank.email}
                    </Typography>
                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <AccessTime sx={{ mr: 1, fontSize: 16 }} />
                      {bank.operatingHours}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Distance: {bank.distance}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" gutterBottom>
                      Services:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {bank.services.map((service) => (
                        <Chip
                          key={service}
                          label={service}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" gutterBottom>
                      Blood Inventory:
                    </Typography>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Type</TableCell>
                            <TableCell>Available</TableCell>
                            <TableCell>Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {Object.entries(bank.bloodInventory).map(([type, data]) => {
                            const status = getInventoryStatus(data.available, data.critical);
                            return (
                              <TableRow key={type}>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Bloodtype sx={{ mr: 1, fontSize: 16 }} />
                                    {type}
                                  </Box>
                                </TableCell>
                                <TableCell>{data.available} units</TableCell>
                                <TableCell>
                                  <Chip
                                    icon={status.icon}
                                    label={status.text}
                                    color={status.color as any}
                                    size="small"
                                  />
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained"
                      color="primary"
                      size="small"
                      startIcon={<Favorite />}
                      onClick={() => {
                        setSelectedBank(bank);
                        setShowRequestDialog(true);
                      }}
                    >
                      Request Blood
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => {
                        setSelectedBank(bank);
                        // Navigate to donation page
                      }}
                    >
                      Donate Blood
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Blood Request Dialog */}
        <Dialog
          open={showRequestDialog}
          onClose={() => setShowRequestDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6">
              Request Blood from {selectedBank?.name}
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Patient Name"
                  value={requestForm.patientName}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, patientName: e.target.value }))}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={requestForm.patientEmail}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, patientEmail: e.target.value }))}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={requestForm.patientPhone}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, patientPhone: e.target.value }))}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Blood Type</InputLabel>
                  <Select
                    value={requestForm.bloodType}
                    onChange={(e) => setRequestForm(prev => ({ ...prev, bloodType: e.target.value }))}
                    label="Blood Type"
                  >
                    {bloodTypes.slice(1).map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Units Required"
                  type="number"
                  value={requestForm.units}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, units: parseInt(e.target.value) }))}
                  inputProps={{ min: 1, max: 10 }}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Urgency</InputLabel>
                  <Select
                    value={requestForm.urgency}
                    onChange={(e) => setRequestForm(prev => ({ ...prev, urgency: e.target.value }))}
                    label="Urgency"
                  >
                    <MenuItem value="normal">Normal</MenuItem>
                    <MenuItem value="urgent">Urgent</MenuItem>
                    <MenuItem value="emergency">Emergency</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Hospital"
                  value={requestForm.hospital}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, hospital: e.target.value }))}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Required By"
                  type="date"
                  value={requestForm.requiredBy}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, requiredBy: e.target.value }))}
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reason for Request"
                  multiline
                  rows={3}
                  value={requestForm.reason}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, reason: e.target.value }))}
                  required
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowRequestDialog(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={!requestForm.patientName || !requestForm.patientEmail || !requestForm.bloodType}
            >
              Submit Request
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default BloodBank; 