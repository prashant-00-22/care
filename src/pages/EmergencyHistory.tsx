import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
} from '@mui/material';
import {
  LocalHospital,
  DirectionsCar,
  AccessTime,
  LocationOn,
  Visibility,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface EmergencyHistory {
  id: string;
  type: string;
  severity: string;
  status: string;
  description: string;
  createdAt: string;
  resolvedAt?: string;
  assignedHospital?: {
    name: string;
    address: {
      street: string;
      city: string;
    };
  };
  assignedAmbulance?: {
    vehicleNumber: string;
    driver: {
      name: string;
    };
  };
  outcome?: {
    disposition: string;
    diagnosis: string;
  };
}

const EmergencyHistory = () => {
  const navigate = useNavigate();
  const [emergencies, setEmergencies] = useState<EmergencyHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEmergencyHistory();
  }, []);

  const fetchEmergencyHistory = async () => {
    try {
      // Mock emergency history data - for demo purposes
      const mockEmergencies: EmergencyHistory[] = [
        {
          id: 'EMG-1234567890',
          type: 'Medical Emergency',
          severity: 'high',
          status: 'completed',
          description: 'Chest pain and shortness of breath',
          createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          resolvedAt: new Date(Date.now() - 82800000).toISOString(), // 23 hours ago
          assignedHospital: {
            name: 'City General Hospital',
            address: {
              street: '456 Medical Center Drive',
              city: 'New York, NY'
            }
          },
          assignedAmbulance: {
            vehicleNumber: 'AMB-001',
            driver: {
              name: 'John Smith'
            }
          },
          outcome: {
            disposition: 'Discharged',
            diagnosis: 'Angina - Stable condition'
          }
        },
        {
          id: 'EMG-1234567891',
          type: 'Accident',
          severity: 'medium',
          status: 'completed',
          description: 'Minor car accident with whiplash',
          createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
          resolvedAt: new Date(Date.now() - 169200000).toISOString(), // 1 day 23 hours ago
          assignedHospital: {
            name: 'St. Mary\'s Medical Center',
            address: {
              street: '789 Health Avenue',
              city: 'New York, NY'
            }
          },
          assignedAmbulance: {
            vehicleNumber: 'AMB-002',
            driver: {
              name: 'Lisa Chen'
            }
          },
          outcome: {
            disposition: 'Discharged',
            diagnosis: 'Whiplash - Minor injury'
          }
        },
        {
          id: 'EMG-1234567892',
          type: 'Fall',
          severity: 'low',
          status: 'completed',
          description: 'Fall from stairs, minor bruising',
          createdAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
          resolvedAt: new Date(Date.now() - 255600000).toISOString(), // 2 days 23 hours ago
          assignedHospital: {
            name: 'Community Health Hospital',
            address: {
              street: '123 Care Street',
              city: 'New York, NY'
            }
          },
          assignedAmbulance: {
            vehicleNumber: 'AMB-003',
            driver: {
              name: 'Robert Taylor'
            }
          },
          outcome: {
            disposition: 'Discharged',
            diagnosis: 'Minor bruising - No serious injury'
          }
        }
      ];
      
      setEmergencies(mockEmergencies);
    } catch (error: any) {
      setError('Failed to fetch emergency history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'error';
      case 'dispatched':
        return 'warning';
      case 'en-route':
        return 'info';
      case 'arrived':
        return 'info';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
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

  const formatDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    const diffMs = end.getTime() - start.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays} day(s)`;
    } else if (diffHours > 0) {
      return `${diffHours} hour(s)`;
    } else {
      return `${diffMins} minute(s)`;
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 4 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 8, mb: 6 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Emergency History
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          View your past emergency incidents and their outcomes
        </Typography>

        {emergencies.length === 0 ? (
          <Alert severity="info">
            No emergency history found. You haven't reported any emergencies yet.
          </Alert>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date & Time</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Severity</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Hospital</TableCell>
                  <TableCell>Ambulance</TableCell>
                  <TableCell>Duration</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {emergencies.map((emergency) => (
                  <TableRow key={emergency.id}>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">
                          {new Date(emergency.createdAt).toLocaleDateString()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(emergency.createdAt).toLocaleTimeString()}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                        {emergency.type}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={emergency.severity.toUpperCase()}
                        color={getSeverityColor(emergency.severity)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={emergency.status.toUpperCase()}
                        color={getStatusColor(emergency.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {emergency.assignedHospital ? (
                        <Box>
                          <Typography variant="body2">
                            {emergency.assignedHospital.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {emergency.assignedHospital.address.city}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Not assigned
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {emergency.assignedAmbulance ? (
                        <Box>
                          <Typography variant="body2">
                            {emergency.assignedAmbulance.vehicleNumber}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {emergency.assignedAmbulance.driver.name}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Not assigned
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDuration(emergency.createdAt, emergency.resolvedAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Visibility />}
                        onClick={() => navigate(`/tracking/${emergency.id}`)}
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Summary Statistics */}
        {emergencies.length > 0 && (
          <Grid container spacing={3} sx={{ mt: 4 }}>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h4" color="primary">
                    {emergencies.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Emergencies
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h4" color="success.main">
                    {emergencies.filter(e => e.status === 'completed').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completed
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h4" color="warning.main">
                    {emergencies.filter(e => e.severity === 'high' || e.severity === 'critical').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    High/Critical Severity
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h4" color="info.main">
                    {emergencies.filter(e => e.assignedAmbulance).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Ambulance Responses
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
    </Container>
  );
};

export default EmergencyHistory; 