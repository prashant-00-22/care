import React, { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  TextField,
  InputAdornment,
  Chip,
  LinearProgress,
  Divider,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';

const Hospitals = () => {
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for hospitals
  const hospitals = [
    {
      name: 'City General Hospital',
      distance: '2.5 km',
      address: '123 Medical Center Drive',
      phone: '(555) 123-4567',
      specialties: ['Emergency', 'Cardiology', 'Neurology'],
      capacity: '85%',
    },
    {
      name: 'St. Mary\'s Medical Center',
      distance: '3.8 km',
      address: '456 Health Avenue',
      phone: '(555) 234-5678',
      specialties: ['Pediatrics', 'Orthopedics', 'Emergency'],
      capacity: '65%',
    },
    {
      name: 'Community Health Hospital',
      distance: '4.2 km',
      address: '789 Care Street',
      phone: '(555) 345-6789',
      specialties: ['Family Medicine', 'Emergency', 'Dermatology'],
      capacity: '45%',
    },
  ];

  const filteredHospitals = hospitals.filter(hospital =>
    hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    hospital.specialties.some(specialty =>
      specialty.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 6, mb: 6 }}>
        <Box
          sx={{
            px: 3,
            py: 6,
            mb: 4,
            borderRadius: 4,
            background: 'linear-gradient(135deg, rgba(25,118,210,0.12) 0%, rgba(156,39,176,0.10) 100%)',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h3" component="h1" sx={{ fontWeight: 700 }} gutterBottom>
            Nearby Hospitals
          </Typography>
          <Typography variant="h6" color="text.secondary" paragraph>
            Discover trusted medical facilities around you. Search by name or specialty.
          </Typography>

          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search hospitals or specialties..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              mt: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: 3,
                boxShadow: (theme) => theme.shadows[1],
                backgroundColor: 'background.paper',
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Grid container spacing={3}>
          {filteredHospitals.map((hospital, index) => {
            const capacityNumber = Number(hospital.capacity.replace('%', ''));
            const capacityColor = capacityNumber > 80 ? 'error' : capacityNumber > 60 ? 'warning' : 'success';
            return (
              <Grid item xs={12} md={6} lg={4} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'rgba(255,255,255,0.7)',
                    backdropFilter: 'blur(8px)',
                    transition: 'transform 220ms ease, box-shadow 220ms ease',
                    boxShadow: (theme) => theme.shadows[1],
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      boxShadow: (theme) => theme.shadows[6],
                    },
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <LocalHospitalIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                      <Box>
                        <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
                          {hospital.name}
                        </Typography>
                        <Typography variant="subtitle2" color="primary">{hospital.distance} away</Typography>
                      </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <LocationOnIcon sx={{ mr: 1, fontSize: 20 }} />
                        {hospital.address}
                      </Typography>
                      <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
                        <PhoneIcon sx={{ mr: 1, fontSize: 20 }} />
                        {hospital.phone}
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Specialties
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {hospital.specialties.map((specialty, idx) => (
                          <Chip key={idx} label={specialty} color="primary" variant="outlined" size="small" />
                        ))}
                      </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        Emergency Room Capacity
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={capacityNumber}
                        color={capacityColor as any}
                        sx={{ mt: 0.5, height: 8, borderRadius: 999 }}
                      />
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {hospital.capacity} occupied
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Button variant="contained" color="primary" size="small">
                        Get Directions
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Box>
    </Container>
  );
};

export default Hospitals; 