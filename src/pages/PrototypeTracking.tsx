import React from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, Container, Paper } from '@mui/material';
import CombinedTrackingResponse from '../components/CombinedTrackingResponse';

const PrototypeTracking: React.FC = () => {
  const { emergencyId } = useParams<{ emergencyId: string }>();

  if (!emergencyId) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h5" color="error" gutterBottom>
            Invalid Emergency ID
          </Typography>
          <Typography variant="body1">
            No emergency ID provided. Please access this page through the SOS system.
          </Typography>
        </Paper>
      </Container>
    );
  }

  return (
    <Box sx={{ height: '100vh', overflow: 'hidden' }}>
      <CombinedTrackingResponse emergencyId={emergencyId} />
    </Box>
  );
};

export default PrototypeTracking;
