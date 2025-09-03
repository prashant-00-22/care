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
      <Box sx={{ mt: 8, mb: 6 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Nearby Hospitals
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Find the closest medical facilities in your area
        </Typography>

        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search hospitals or specialties..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ mb: 4 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />

        <Grid container spacing={3}>
          {filteredHospitals.map((hospital, index) => (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <LocalHospitalIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                    <Typography variant="h5" component="h2">
                      {hospital.name}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" color="primary">
                      {hospital.distance} away
                    </Typography>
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

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Specialties:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {hospital.specialties.map((specialty, idx) => (
                        <Typography
                          key={idx}
                          variant="body2"
                          sx={{
                            backgroundColor: 'primary.light',
                            color: 'primary.contrastText',
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                          }}
                        >
                          {specialty}
                        </Typography>
                      ))}
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Emergency Room Capacity: {hospital.capacity}
                    </Typography>
                    <Button
                      variant="contained"
                      color="primary"
                      size="small"
                    >
                      Get Directions
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Container>
  );
};

export default Hospitals; 