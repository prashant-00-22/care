import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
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
  Badge,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  LocalHospital as HospitalIcon,
  DirectionsCar as AmbulanceIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
} from '@mui/icons-material';

interface AmbulanceRequest {
  id: string;
  patientName: string;
  emergencyType: string;
  location: string;
  ambulanceId: string;
  driverName: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  requestTime: string;
  estimatedArrival: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

interface HospitalStats {
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  pendingRequests: number;
  activeEmergencies: number;
  averageResponseTime: number;
}

const HospitalDashboard = () => {
  const [requests, setRequests] = useState<AmbulanceRequest[]>([]);
  const [stats, setStats] = useState<HospitalStats>({
    totalBeds: 150,
    occupiedBeds: 120,
    availableBeds: 30,
    pendingRequests: 5,
    activeEmergencies: 8,
    averageResponseTime: 12,
  });
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<AmbulanceRequest | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [capacityDialogOpen, setCapacityDialogOpen] = useState(false);
  const [newCapacity, setNewCapacity] = useState({
    totalBeds: 150,
    occupiedBeds: 120,
  });

  useEffect(() => {
    // Mock data - in real app, this would fetch from API
    const mockRequests: AmbulanceRequest[] = [
      {
        id: '1',
        patientName: 'John Doe',
        emergencyType: 'Cardiac Arrest',
        location: '123 Main St, City',
        ambulanceId: 'AMB-001',
        driverName: 'Mike Johnson',
        status: 'pending',
        requestTime: '2024-01-15 14:30',
        estimatedArrival: '2024-01-15 14:45',
        priority: 'critical',
      },
      {
        id: '2',
        patientName: 'Jane Smith',
        emergencyType: 'Trauma',
        location: '456 Oak Ave, City',
        ambulanceId: 'AMB-002',
        driverName: 'Sarah Wilson',
        status: 'accepted',
        requestTime: '2024-01-15 14:25',
        estimatedArrival: '2024-01-15 14:40',
        priority: 'high',
      },
      {
        id: '3',
        patientName: 'Bob Johnson',
        emergencyType: 'Stroke',
        location: '789 Pine Rd, City',
        ambulanceId: 'AMB-003',
        driverName: 'Tom Davis',
        status: 'completed',
        requestTime: '2024-01-15 14:00',
        estimatedArrival: '2024-01-15 14:15',
        priority: 'high',
      },
    ];

    setRequests(mockRequests);
    setLoading(false);
  }, []);

  const handleAcceptRequest = (requestId: string) => {
    setRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'accepted' as const } : req
      )
    );
  };

  const handleRejectRequest = (requestId: string) => {
    setRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'rejected' as const } : req
      )
    );
  };

  const handleViewRequest = (request: AmbulanceRequest) => {
    setSelectedRequest(request);
    setDialogOpen(true);
  };

  const handleUpdateCapacity = () => {
    setStats(prev => ({
      ...prev,
      totalBeds: newCapacity.totalBeds,
      occupiedBeds: newCapacity.occupiedBeds,
      availableBeds: newCapacity.totalBeds - newCapacity.occupiedBeds,
    }));
    setCapacityDialogOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'accepted':
        return 'info';
      case 'rejected':
        return 'error';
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
          <HospitalIcon sx={{ mr: 2, color: '#10b981' }} />
          Hospital Dashboard
        </Typography>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(45deg, #10b981 30%, #059669 90%)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Total Beds
                </Typography>
                <Typography variant="h4">
                  {stats.totalBeds}
                </Typography>
                <Typography variant="body2">
                  {stats.availableBeds} available
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(45deg, #f59e0b 30%, #d97706 90%)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Pending Requests
                </Typography>
                <Typography variant="h4">
                  {stats.pendingRequests}
                </Typography>
                <Typography variant="body2">
                  Awaiting response
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(45deg, #ef4444 30%, #dc2626 90%)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Active Emergencies
                </Typography>
                <Typography variant="h4">
                  {stats.activeEmergencies}
                </Typography>
                <Typography variant="body2">
                  Currently being treated
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(45deg, #3b82f6 30%, #2563eb 90%)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Avg Response Time
                </Typography>
                <Typography variant="h4">
                  {stats.averageResponseTime}m
                </Typography>
                <Typography variant="body2">
                  Minutes to arrival
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Action Buttons */}
        <Box sx={{ mb: 3 }}>
          <Button
            variant="contained"
            startIcon={<EditIcon />}
            onClick={() => setCapacityDialogOpen(true)}
            sx={{ mr: 2, background: 'linear-gradient(45deg, #10b981 30%, #059669 90%)' }}
          >
            Update Capacity
          </Button>
        </Box>

        {/* Ambulance Requests Table */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <AmbulanceIcon sx={{ mr: 1, color: '#f59e0b' }} />
            Ambulance Requests
          </Typography>
          
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Patient</TableCell>
                  <TableCell>Emergency Type</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Ambulance</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Request Time</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {requests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>{request.patientName}</TableCell>
                    <TableCell>{request.emergencyType}</TableCell>
                    <TableCell>{request.location}</TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {request.ambulanceId}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {request.driverName}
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
                    Ambulance ID
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.ambulanceId}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Driver Name
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedRequest.driverName}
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

        {/* Capacity Update Dialog */}
        <Dialog open={capacityDialogOpen} onClose={() => setCapacityDialogOpen(false)}>
          <DialogTitle>Update Hospital Capacity</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Total Beds"
                  type="number"
                  value={newCapacity.totalBeds}
                  onChange={(e) => setNewCapacity(prev => ({
                    ...prev,
                    totalBeds: parseInt(e.target.value) || 0
                  }))}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Occupied Beds"
                  type="number"
                  value={newCapacity.occupiedBeds}
                  onChange={(e) => setNewCapacity(prev => ({
                    ...prev,
                    occupiedBeds: parseInt(e.target.value) || 0
                  }))}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCapacityDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateCapacity} variant="contained">
              Update
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default HospitalDashboard; 