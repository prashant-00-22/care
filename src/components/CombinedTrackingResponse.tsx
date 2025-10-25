import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
} from '@mui/material';
import {
  TrackChanges as TrackIcon,
} from '@mui/icons-material';
import PrototypeLiveTracking from './PrototypeLiveTracking';
import LiveTrackingTester from './LiveTrackingTester';

interface CombinedTrackingResponseProps {
  emergencyId: string;
}

const CombinedTrackingResponse: React.FC<CombinedTrackingResponseProps> = ({ emergencyId }) => {
  const [showTracking, setShowTracking] = useState(false);

  const handleTrackResponse = () => {
    setShowTracking(true);
  };

  if (!showTracking) {
    return (
      <Box
        sx={{
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
      >
        <Card sx={{ maxWidth: 500, width: '90%', textAlign: 'center', boxShadow: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <TrackIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
            <Typography variant="h4" gutterBottom color="primary">
              Track Response
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Combine prototype tracking and live tracking test to monitor emergency response in real-time.
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<TrackIcon />}
              onClick={handleTrackResponse}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                borderRadius: 2,
                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                boxShadow: '0 3px 5px 2px rgba(33, 203, 243, .3)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1976D2 30%, #00BCD4 90%)',
                }
              }}
            >
              Start Tracking Response
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ p: 2, mb: 2, backgroundColor: 'primary.main', color: 'white' }}>
        <Typography variant="h5" align="center">
          🚑 Combined Tracking & Testing Response
        </Typography>
        <Typography variant="body2" align="center" sx={{ opacity: 0.9 }}>
          Emergency ID: {emergencyId} | Live Tracking + Test Suite
        </Typography>
      </Paper>

      {/* Combined View */}
      <Grid container spacing={2} sx={{ flex: 1, overflow: 'hidden' }}>
        {/* Live Tracking Section */}
        <Grid item xs={12} md={8}>
          <Box sx={{ height: '100%', overflow: 'hidden' }}>
            <PrototypeLiveTracking emergencyId={emergencyId} />
          </Box>
        </Grid>

        {/* Test Suite Section */}
        <Grid item xs={12} md={4}>
          <Box sx={{ height: '100%', overflow: 'auto', p: 1 }}>
            <LiveTrackingTester />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CombinedTrackingResponse;
