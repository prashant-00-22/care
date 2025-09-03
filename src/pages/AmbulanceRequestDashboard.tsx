import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Badge,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
} from '@mui/material';
import {
  DirectionsCar as AmbulanceIcon,
  CheckCircle as AcceptIcon,
  Cancel as RejectIcon,
  Visibility as ViewIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  LocalHospital as HospitalIcon,
  Warning as WarningIcon,
  Notifications as NotificationIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Map as MapIcon,
} from '@mui/icons-material';

interface EmergencyRequest {
  id: string;
  patientName: string;
  emergencyType: string;
  location: string;
  hospitalName: string;
  hospitalAddress: string;
  status: 'new' | 'pending' | 'accepted' | 'en-route' | 'on-scene' | 'transporting' | 'completed' | 'rejected';
  requestTime: string;
  estimatedArrival: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  patientPhone: string;
  patientAge: number;
  patientGender: string;
  symptoms: string;
  distance: number;
  eta: number;
}

interface AmbulanceDriver {
  id: string;
  name: string;
  status: 'available' | 'busy' | 'offline';
  currentLocation: string;
  vehicleType: string;
  vehicleNumber: string;
  experience: number;
  rating: number;
}

const AmbulanceRequestDashboard = () => {
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [driver, setDriver] = useState<AmbulanceDriver>({
    id: '1',
    name: 'John Driver',
    status: 'available',
    currentLocation: 'Central District',
    vehicleType: 'Advanced Life Support',
    vehicleNumber: 'AMB-001',
    experience: 5,
    rating: 4.8,
  });
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<EmergencyRequest | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [acceptDialogOpen, setAcceptDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [newRequestsCount, setNewRequestsCount] = useState(0);

  useEffect(() => {
    // Mock data - in real app, this would fetch from API
    const mockRequests: EmergencyRequest[] = [
      {
        id: '1',
        patientName: 'Sarah Wilson',
        emergencyType: 'Cardiac Arrest',
        location: '123 Oak Street, Downtown',
        hospitalName: 'City General Hospital',
        hospitalAddress: '456 Medical Center Dr',
        status: 'new',
        requestTime: '2024-01-15 15:30',
        estimatedArrival: '2024-01-15 15:45',
        priority: 'critical',
        patientPhone: '+1-555-0123',
        patientAge: 58,
        patientGender: 'Female',
        symptoms: 'Chest pain, shortness of breath, unconscious',
        distance: 2.5,
        eta: 8,
      },
      {
        id: '2',
        patientName: 'Mike Johnson',
        emergencyType: 'Trauma',
        location: '789 Pine Avenue, Westside',
        hospitalName: 'Trauma Center',
        hospitalAddress: '789 Emergency Way',
        status: 'new',
        requestTime: '2024-01-15 15:25',
        estimatedArrival: '2024-01-15 15:40',
        priority: 'high',
        patientPhone: '+1-555-0456',
        patientAge: 32,
        patientGender: 'Male',
        symptoms: 'Multiple injuries from motorcycle accident',
        distance: 3.2,
        eta: 12,
      },
      {
        id: '3',
        patientName: 'Emily Davis',
        emergencyType: 'Stroke',
        location: '456 Elm Road, Eastside',
        hospitalName: 'Neurological Institute',
        hospitalAddress: '321 Brain Blvd',
        status: 'pending',
        requestTime: '2024-01-15 15:20',
        estimatedArrival: '2024-01-15 15:35',
        priority: 'high',
        patientPhone: '+1-555-0789',
        patientAge: 67,
        patientGender: 'Female',
        symptoms: 'Facial drooping, slurred speech, weakness on left side',
        distance: 1.8,
        eta: 6,
      },
      {
        id: '4',
        patientName: 'Robert Chen',
        emergencyType: 'Respiratory Distress',
        location: '321 Maple Lane, Northside',
        hospitalName: 'Pulmonary Center',
        hospitalAddress: '654 Breath Street',
        status: 'accepted',
        requestTime: '2024-01-15 15:15',
        estimatedArrival: '2024-01-15 15:30',
        priority: 'medium',
        patientPhone: '+1-555-0321',
        patientAge: 45,
        patientGender: 'Male',
        symptoms: 'Difficulty breathing, wheezing, chest tightness',
        distance: 4.1,
        eta: 15,
      },
    ];

    setRequests(mockRequests);
    setNewRequestsCount(mockRequests.filter(r => r.status === 'new').length);
    setLoading(false);
  }, []);

  const handleAcceptRequest = (requestId: string) => {
    setRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'accepted' as const } : req
      )
    );
    setAcceptDialogOpen(false);
    setNewRequestsCount(prev => Math.max(0, prev - 1));
  };

  const handleRejectRequest = (requestId: string) => {
    setRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'rejected' as const } : req
      )
    );
    setRejectDialogOpen(false);
    setRejectReason('');
    setNewRequestsCount(prev => Math.max(0, prev - 1));
  };

  const handleViewRequest = (request: EmergencyRequest) => {
    setSelectedRequest(request);
    setDialogOpen(true);
  };

  const handleAcceptClick = (request: EmergencyRequest) => {
    setSelectedRequest(request);
    setAcceptDialogOpen(true);
  };

  const handleRejectClick = (request: EmergencyRequest) => {
    setSelectedRequest(request);
    setRejectDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'error';
      case 'pending':
        return 'warning';
      case 'accepted':
        return 'info';
      case 'en-route':
        return 'primary';
      case 'on-scene':
        return 'secondary';
      case 'transporting':
        return 'info';
      case 'completed':
        return 'success';
      case 'rejected':
        return 'error';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'new':
        return 'NEW REQUEST';
      case 'pending':
        return 'PENDING';
      case 'accepted':
        return 'ACCEPTED';
      case 'en-route':
        return 'EN ROUTE';
      case 'on-scene':
        return 'ON SCENE';
      case 'transporting':
        return 'TRANSPORTING';
      case 'completed':
        return 'COMPLETED';
      case 'rejected':
        return 'REJECTED';
      default:
        return status.toUpperCase();
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center' }}>
            <AmbulanceIcon sx={{ mr: 2, color: '#f59e0b' }} />
            Emergency Request Dashboard
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip
              label={`${driver.status.toUpperCase()}`}
              color={driver.status === 'available' ? 'success' : 'warning'}
              icon={<AmbulanceIcon />}
            />
            <Badge badgeContent={newRequestsCount} color="error">
              <IconButton color="primary">
                <NotificationIcon />
              </IconButton>
            </Badge>
          </Box>
        </Box>

        {/* Driver Info Card */}
        <Card sx={{ mb: 4, background: 'linear-gradient(45deg, #3b82f6 30%, #2563eb 90%)', color: 'white' }}>
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Driver Information
                </Typography>
                <Typography variant="body1">
                  <strong>Name:</strong> {driver.name}
                </Typography>
                <Typography variant="body1">
                  <strong>Vehicle:</strong> {driver.vehicleType} ({driver.vehicleNumber})
                </Typography>
                <Typography variant="body1">
                  <strong>Location:</strong> {driver.currentLocation}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Performance
                </Typography>
                <Typography variant="body1">
                  <strong>Experience:</strong> {driver.experience} years
                </Typography>
                <Typography variant="body1">
                  <strong>Rating:</strong> {driver.rating}/5.0
                </Typography>
                <Typography variant="body1">
                  <strong>Status:</strong> {driver.status}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* New Requests Section */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <WarningIcon sx={{ mr: 1, color: '#ef4444' }} />
            New Emergency Requests ({requests.filter(r => r.status === 'new').length})
          </Typography>
          
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Patient</TableCell>
                  <TableCell>Emergency</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Distance</TableCell>
                  <TableCell>ETA</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {requests.filter(r => r.status === 'new').map((request) => (
                  <TableRow key={request.id} sx={{ backgroundColor: '#fef2f2' }}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {request.patientName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {request.patientAge} years, {request.patientGender}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {request.emergencyType}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {request.symptoms.substring(0, 50)}...
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {request.location}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {request.hospitalName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {request.distance} km
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {request.eta} min
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={request.priority.toUpperCase()}
                        color={getPriorityColor(request.priority) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton
                          size="small"
                          onClick={() => handleViewRequest(request)}
                          color="primary"
                        >
                          <ViewIcon />
                        </IconButton>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<AcceptIcon />}
                          onClick={() => handleAcceptClick(request)}
                          sx={{ 
                            backgroundColor: '#10b981',
                            '&:hover': { backgroundColor: '#059669' }
                          }}
                        >
                          Accept
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<RejectIcon />}
                          onClick={() => handleRejectClick(request)}
                          color="error"
                        >
                          Reject
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* All Requests Section */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <AmbulanceIcon sx={{ mr: 1, color: '#f59e0b' }} />
            All Requests
          </Typography>
          
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Patient</TableCell>
                  <TableCell>Emergency</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>Request Time</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {requests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <Typography variant="body2">
                        {request.patientName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {request.patientAge} years, {request.patientGender}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {request.emergencyType}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {request.symptoms.substring(0, 40)}...
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {request.location}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {request.hospitalName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusText(request.status)}
                        color={getStatusColor(request.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={request.priority.toUpperCase()}
                        color={getPriorityColor(request.priority) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{request.requestTime}</TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => handleViewRequest(request)}
                        color="primary"
                      >
                        <ViewIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Request Details Dialog */}
        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            Emergency Request Details
          </DialogTitle>
          <DialogContent>
            {selectedRequest && (
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Patient Name
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.patientName}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Emergency Type
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.emergencyType}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Location
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.location}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Hospital
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.hospitalName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedRequest.hospitalAddress}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Patient Contact
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.patientPhone}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Symptoms
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.symptoms}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Distance
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.distance} km
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Estimated Arrival
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.eta} minutes
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Priority
                  </Typography>
                  <Chip
                    label={selectedRequest.priority.toUpperCase()}
                    color={getPriorityColor(selectedRequest.priority) as any}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Status
                  </Typography>
                  <Chip
                    label={getStatusText(selectedRequest.status)}
                    color={getStatusColor(selectedRequest.status) as any}
                    size="small"
                  />
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Accept Request Dialog */}
        <Dialog open={acceptDialogOpen} onClose={() => setAcceptDialogOpen(false)}>
          <DialogTitle>Accept Emergency Request</DialogTitle>
          <DialogContent>
            {selectedRequest && (
              <Box>
                <Alert severity="info" sx={{ mb: 2 }}>
                  You are about to accept this emergency request. Please confirm your availability.
                </Alert>
                <Typography variant="body1" gutterBottom>
                  <strong>Patient:</strong> {selectedRequest.patientName}
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>Emergency:</strong> {selectedRequest.emergencyType}
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>Location:</strong> {selectedRequest.location}
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>Distance:</strong> {selectedRequest.distance} km
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>ETA:</strong> {selectedRequest.eta} minutes
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>Priority:</strong> {selectedRequest.priority.toUpperCase()}
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAcceptDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={() => handleAcceptRequest(selectedRequest?.id || '')} 
              variant="contained"
              sx={{ backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' } }}
            >
              Accept Request
            </Button>
          </DialogActions>
        </Dialog>

        {/* Reject Request Dialog */}
        <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)}>
          <DialogTitle>Reject Emergency Request</DialogTitle>
          <DialogContent>
            {selectedRequest && (
              <Box>
                <Alert severity="warning" sx={{ mb: 2 }}>
                  Please provide a reason for rejecting this request.
                </Alert>
                <Typography variant="body1" gutterBottom>
                  <strong>Patient:</strong> {selectedRequest.patientName}
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>Emergency:</strong> {selectedRequest.emergencyType}
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>Location:</strong> {selectedRequest.location}
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={() => handleRejectRequest(selectedRequest?.id || '')} 
              variant="contained"
              color="error"
            >
              Reject Request
            </Button>
          </DialogActions>
        </Dialog>

        {/* Floating Action Button */}
        <Fab
          color="primary"
          aria-label="refresh"
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            backgroundColor: '#f59e0b',
            '&:hover': { backgroundColor: '#d97706' }
          }}
        >
          <RefreshIcon />
        </Fab>
      </Box>
    </Container>
  );
};

export default AmbulanceRequestDashboard; 