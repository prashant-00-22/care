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
  Alert,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
} from '@mui/material';
import {
  DirectionsCar as AmbulanceIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Visibility as ViewIcon,
  Update as UpdateIcon,
  Warning as WarningIcon,
  MyLocation as LiveLocationIcon,
  Route as RouteIcon,
} from '@mui/icons-material';
import LiveLocationUpdater from '../components/LiveLocationUpdater';

interface EmergencyRequest {
  id: string;
  patientName: string;
  emergencyType: string;
  location: string;
  hospitalName: string;
  hospitalAddress: string;
  status: 'pending' | 'accepted' | 'en-route' | 'on-scene' | 'transporting' | 'completed';
  requestTime: string;
  estimatedArrival: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  patientPhone: string;
  patientAge: number;
  patientGender: string;
  symptoms: string;
}

interface AmbulanceStats {
  totalCalls: number;
  completedCalls: number;
  averageResponseTime: number;
  currentStatus: string;
  vehicleStatus: string;
  fuelLevel: number;
  mileage: number;
}

const AmbulanceDashboard = () => {
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [stats, setStats] = useState<AmbulanceStats>({
    totalCalls: 45,
    completedCalls: 42,
    averageResponseTime: 8,
    currentStatus: 'available',
    vehicleStatus: 'operational',
    fuelLevel: 85,
    mileage: 12500,
  });
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<EmergencyRequest | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('available');
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    // Mock data - in real app, this would fetch from API
    const mockRequests: EmergencyRequest[] = [
      {
        id: '1',
        patientName: 'John Doe',
        emergencyType: 'Cardiac Arrest',
        location: '123 Main St, City',
        hospitalName: 'City General Hospital',
        hospitalAddress: '456 Medical Center Dr',
        status: 'en-route',
        requestTime: '2024-01-15 14:30',
        estimatedArrival: '2024-01-15 14:45',
        priority: 'critical',
        patientPhone: '+1-555-0123',
        patientAge: 65,
        patientGender: 'Male',
        symptoms: 'Chest pain, shortness of breath, unconscious',
      },
      {
        id: '2',
        patientName: 'Jane Smith',
        emergencyType: 'Trauma',
        location: '456 Oak Ave, City',
        hospitalName: 'Trauma Center',
        hospitalAddress: '789 Emergency Way',
        status: 'completed',
        requestTime: '2024-01-15 14:00',
        estimatedArrival: '2024-01-15 14:15',
        priority: 'high',
        patientPhone: '+1-555-0456',
        patientAge: 28,
        patientGender: 'Female',
        symptoms: 'Multiple injuries from car accident',
      },
      {
        id: '3',
        patientName: 'Bob Johnson',
        emergencyType: 'Stroke',
        location: '789 Pine Rd, City',
        hospitalName: 'Neurological Institute',
        hospitalAddress: '321 Brain Blvd',
        status: 'pending',
        requestTime: '2024-01-15 14:35',
        estimatedArrival: '2024-01-15 14:50',
        priority: 'high',
        patientPhone: '+1-555-0789',
        patientAge: 72,
        patientGender: 'Male',
        symptoms: 'Facial drooping, slurred speech, weakness on one side',
      },
    ];

    setRequests(mockRequests);
    setLoading(false);
  }, []);

  const handleAcceptRequest = (requestId: string) => {
    setRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'en-route' as const } : req
      )
    );
  };

  const handleRejectRequest = (requestId: string) => {
    setRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'completed' as const } : req
      )
    );
  };

  const handleUpdateStatus = (requestId: string, newStatus: string) => {
    setRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: newStatus as any } : req
      )
    );
  };

  const handleViewRequest = (request: EmergencyRequest) => {
    setSelectedRequest(request);
    setDialogOpen(true);
  };

  const handleUpdateVehicleStatus = () => {
    setStats(prev => ({
      ...prev,
      currentStatus: newStatus,
    }));
    setStatusDialogOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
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
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <AmbulanceIcon sx={{ mr: 2, color: '#f59e0b' }} />
          Ambulance Driver Dashboard
        </Typography>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(45deg, #f59e0b 30%, #d97706 90%)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Total Calls
                </Typography>
                <Typography variant="h4">
                  {stats.totalCalls}
                </Typography>
                <Typography variant="body2">
                  {stats.completedCalls} completed
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(45deg, #10b981 30%, #059669 90%)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Avg Response Time
                </Typography>
                <Typography variant="h4">
                  {stats.averageResponseTime}m
                </Typography>
                <Typography variant="body2">
                  Minutes to scene
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(45deg, #3b82f6 30%, #2563eb 90%)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Vehicle Status
                </Typography>
                <Typography variant="h4">
                  {stats.vehicleStatus}
                </Typography>
                <Typography variant="body2">
                  {stats.fuelLevel}% fuel
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(45deg, #ef4444 30%, #dc2626 90%)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Current Status
                </Typography>
                <Typography variant="h4">
                  {stats.currentStatus}
                </Typography>
                <Typography variant="body2">
                  {stats.mileage} miles
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs for different views */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab icon={<AmbulanceIcon />} label="Emergency Requests" />
            <Tab icon={<LiveLocationIcon />} label="Live Location" />
            <Tab icon={<RouteIcon />} label="Route Tracking" />
          </Tabs>
        </Box>

        {/* Emergency Requests Tab */}
        {activeTab === 0 && (
          <>
            {/* Action Buttons */}
        <Box sx={{ mb: 3 }}>
          <Button
            variant="contained"
            startIcon={<UpdateIcon />}
            onClick={() => setStatusDialogOpen(true)}
            sx={{ mr: 2, background: 'linear-gradient(45deg, #f59e0b 30%, #d97706 90%)' }}
          >
            Update Status
          </Button>
        </Box>

        {/* Emergency Requests Table */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <WarningIcon sx={{ mr: 1, color: '#ef4444' }} />
            Emergency Requests
          </Typography>
          
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Patient</TableCell>
                  <TableCell>Emergency Type</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Hospital</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>Status</TableCell>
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
                    <TableCell>{request.emergencyType}</TableCell>
                    <TableCell>{request.location}</TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {request.hospitalName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {request.hospitalAddress}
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
                      <Chip
                        label={request.status.toUpperCase()}
                        color={getStatusColor(request.status) as any}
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
                      {request.status === 'pending' && (
                        <>
                          <IconButton
                            size="small"
                            onClick={() => handleAcceptRequest(request.id)}
                            color="success"
                          >
                            <CheckIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleRejectRequest(request.id)}
                            color="error"
                          >
                            <CancelIcon />
                          </IconButton>
                        </>
                      )}
                      {request.status === 'en-route' && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleUpdateStatus(request.id, 'on-scene')}
                          sx={{ ml: 1 }}
                        >
                          Arrived
                        </Button>
                      )}
                      {request.status === 'on-scene' && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleUpdateStatus(request.id, 'transporting')}
                          sx={{ ml: 1 }}
                        >
                          Transport
                        </Button>
                      )}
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
                    label={selectedRequest.status.toUpperCase()}
                    color={getStatusColor(selectedRequest.status) as any}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Request Time
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.requestTime}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Estimated Arrival
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.estimatedArrival}
                  </Typography>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Status Update Dialog */}
        <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)}>
          <DialogTitle>Update Vehicle Status</DialogTitle>
          <DialogContent>
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                label="Status"
              >
                <MenuItem value="available">Available</MenuItem>
                <MenuItem value="en-route">En Route</MenuItem>
                <MenuItem value="on-scene">On Scene</MenuItem>
                <MenuItem value="transporting">Transporting</MenuItem>
                <MenuItem value="at-hospital">At Hospital</MenuItem>
                <MenuItem value="maintenance">Maintenance</MenuItem>
                <MenuItem value="offline">Offline</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateVehicleStatus} variant="contained">
              Update
            </Button>
          </DialogActions>
        </Dialog>
          </>
        )}

        {/* Live Location Tab */}
        {activeTab === 1 && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <LiveLocationUpdater
                ambulanceId="ambulance-123"
                emergencyId={selectedRequest?.id}
                onLocationUpdate={(location) => {
                  console.log('Location updated:', location);
                }}
              />
            </Grid>
          </Grid>
        )}

        {/* Route Tracking Tab */}
        {activeTab === 2 && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    <RouteIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Route Tracking & History
                  </Typography>
                  <Alert severity="info">
                    Route tracking features will be available when you have an active emergency assignment.
                    Your location history and route data will be displayed here.
                  </Alert>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
    </Container>
  );
};

export default AmbulanceDashboard; 