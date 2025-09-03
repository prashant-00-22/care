import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [userData, setUserData] = useState({
    name: 'John Doe',
    phone: '(555) 123-4567',
    email: 'john.doe@example.com',
    address: '123 Main Street, City, State',
    bloodType: 'O+',
    allergies: ['Penicillin', 'Peanuts'],
    medications: ['Lisinopril', 'Metformin'],
  });

  const [emergencyContacts, setEmergencyContacts] = useState([
    {
      name: 'Jane Doe',
      relationship: 'Spouse',
      phone: '(555) 234-5678',
    },
    {
      name: 'Dr. Smith',
      relationship: 'Primary Care Physician',
      phone: '(555) 345-6789',
    },
  ]);

  const handleEdit = () => {
    setIsEditing(!isEditing);
  };

  const handleSave = () => {
    setIsEditing(false);
    // Here you would typically save the data to a backend
  };

  const handleAddContact = () => {
    setEmergencyContacts([
      ...emergencyContacts,
      {
        name: 'New Contact',
        relationship: 'Family',
        phone: '(555) 000-0000',
      },
    ]);
  };

  const handleDeleteContact = (index: number) => {
    setEmergencyContacts(emergencyContacts.filter((_, i) => i !== index));
  };

  const handleUserDataChange = (field: string, value: string | string[]) => {
    setUserData({
      ...userData,
      [field]: value,
    });
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, mb: 6 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          My Profile
        </Typography>

        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5">Personal Information</Typography>
              <IconButton onClick={handleEdit} color="primary">
                <EditIcon />
              </IconButton>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Full Name"
                  value={userData.name}
                  onChange={(e) => handleUserDataChange('name', e.target.value)}
                  disabled={!isEditing}
                  InputProps={{
                    startAdornment: (
                      <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={userData.phone}
                  onChange={(e) => handleUserDataChange('phone', e.target.value)}
                  disabled={!isEditing}
                  InputProps={{
                    startAdornment: (
                      <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email"
                  value={userData.email}
                  onChange={(e) => handleUserDataChange('email', e.target.value)}
                  disabled={!isEditing}
                  InputProps={{
                    startAdornment: (
                      <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Address"
                  value={userData.address}
                  onChange={(e) => handleUserDataChange('address', e.target.value)}
                  disabled={!isEditing}
                  InputProps={{
                    startAdornment: (
                      <LocationOnIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    ),
                  }}
                />
              </Grid>
            </Grid>

            {isEditing && (
              <Box sx={{ mt: 3, textAlign: 'right' }}>
                <Button variant="contained" color="primary" onClick={handleSave}>
                  Save Changes
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>

        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Medical Information
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Blood Type"
                  value={userData.bloodType}
                  onChange={(e) => handleUserDataChange('bloodType', e.target.value)}
                  disabled={!isEditing}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Allergies"
                  value={userData.allergies.join(', ')}
                  onChange={(e) => handleUserDataChange('allergies', e.target.value.split(',').map(item => item.trim()))}
                  disabled={!isEditing}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Current Medications"
                  value={userData.medications.join(', ')}
                  onChange={(e) => handleUserDataChange('medications', e.target.value.split(',').map(item => item.trim()))}
                  disabled={!isEditing}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5">Emergency Contacts</Typography>
              <IconButton color="primary" onClick={handleAddContact}>
                <AddIcon />
              </IconButton>
            </Box>

            <List>
              {emergencyContacts.map((contact, index) => (
                <React.Fragment key={index}>
                  <ListItem
                    secondaryAction={
                      <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteContact(index)}>
                        <DeleteIcon />
                      </IconButton>
                    }
                  >
                    <ListItemText
                      primary={contact.name}
                      secondary={`${contact.relationship} • ${contact.phone}`}
                    />
                  </ListItem>
                  {index < emergencyContacts.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default Profile; 