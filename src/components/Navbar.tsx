import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Menu, MenuItem, IconButton, Chip } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import WarningIcon from '@mui/icons-material/Warning';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import HistoryIcon from '@mui/icons-material/History';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PersonIcon from '@mui/icons-material/Person';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';

import RouteIcon from '@mui/icons-material/Route';
import SecurityIcon from '@mui/icons-material/Security';
import { useAuth } from '../contexts/AuthContext';


 export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    handleClose();
  };

  return (
    <AppBar position="static" elevation={2} sx={{ backgroundColor: 'primary.main' }}>
      <Toolbar sx={{ px: 3, py: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mr: 4 }}>
          <LocalHospitalIcon sx={{ mr: 1, fontSize: 32, color: 'white' }} />
          <Typography
            variant="h5"
            component="div"
            sx={{
              fontWeight: 700,
              color: 'white',
            }}
          >
            Care Circle
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexGrow: 1 }}>
          <Button
            color="inherit"
            component={RouterLink}
            to="/"
            sx={{
              borderRadius: 2,
              px: 2,
              py: 1,
              '&:hover': {
                backgroundColor: 'rgba(66, 66, 66, 0.1)',
                transform: 'translateY(-1px)',
              },
            }}
          >
            Home
          </Button>
          
          {/* Patient-specific navigation */}
          {user?.userType === 'patient' && (
            <>
              <Button
                color="inherit"
                component={RouterLink}
                to="/hospitals"
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Hospitals
              </Button>
              <Button
                color="inherit"
                startIcon={<DirectionsCarIcon />}
                component={RouterLink}
                to="/ambulance"
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Ambulance
              </Button>
              <Button
                color="inherit"
                startIcon={<FavoriteIcon />}
                component={RouterLink}
                to="/blood-donation"
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Blood Donation
              </Button>
              <Button
                color="inherit"
                startIcon={<PersonIcon />}
                component={RouterLink}
                to="/doctor-appointment"
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Doctor Appointment
              </Button>
              <Button
                color="inherit"
                startIcon={<BloodtypeIcon />}
                component={RouterLink}
                to="/blood-bank"
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Blood Bank
              </Button>
              <Button
                color="inherit"
                startIcon={<RouteIcon />}
                component={RouterLink}
                to="/live-tracking-test"
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Track Response
              </Button>
              <Button
                color="inherit"
                startIcon={<HistoryIcon />}
                component={RouterLink}
                to="/history"
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                History
              </Button>
              <Button
                color="inherit"
                startIcon={<SecurityIcon />}
                component={RouterLink}
                to="/advanced-security"
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Advanced Security
              </Button>
              <Button
                color="inherit"
                startIcon={<SecurityIcon />}
                component={RouterLink}
                to="/enterprise-security"
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Enterprise Security
              </Button>
            </>
          )}
          
          {/* Hospital-specific navigation */}
          {user?.userType === 'hospital' && (
            <Button
              color="inherit"
              startIcon={<LocalHospitalIcon />}
              component={RouterLink}
              to="/hospital-dashboard"
              sx={{
                borderRadius: 2,
                px: 2,
                py: 1,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  transform: 'translateY(-1px)',
                },
              }}
            >
              Dashboard
            </Button>
          )}
          
                     {/* Ambulance driver-specific navigation */}
           {user?.userType === 'ambulance' && (
             <>
               <Button
                 color="inherit"
                 startIcon={<DirectionsCarIcon />}
                 component={RouterLink}
                 to="/ambulance-dashboard"
                 sx={{
                   borderRadius: 2,
                   px: 2,
                   py: 1,
                   '&:hover': {
                     backgroundColor: 'rgba(255, 255, 255, 0.1)',
                     transform: 'translateY(-1px)',
                   },
                 }}
               >
                 Dashboard
               </Button>
               <Button
                 color="inherit"
                 startIcon={<WarningIcon />}
                 component={RouterLink}
                 to="/ambulance-requests"
                 sx={{
                   borderRadius: 2,
                   px: 2,
                   py: 1,
                   '&:hover': {
                     backgroundColor: 'rgba(255, 255, 255, 0.1)',
                     transform: 'translateY(-1px)',
                   },
                 }}
               >
                 Emergency Requests
               </Button>
               <Button
                 color="inherit"
                 startIcon={<RouteIcon />}
                 component={RouterLink}
                 to="/ambulance-routes"
                 sx={{
                   borderRadius: 2,
                   px: 2,
                   py: 1,
                   '&:hover': {
                     backgroundColor: 'rgba(255, 255, 255, 0.1)',
                     transform: 'translateY(-1px)',
                   },
                 }}
               >
                 Route Dashboard
               </Button>
             </>
           )}
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            variant="contained"
            color="error"
            startIcon={<WarningAmberIcon />}
            component={RouterLink}
            to="/emergency"
            sx={{
              borderRadius: 3,
              px: 3,
              py: 1.5,
              fontWeight: 600,
              boxShadow: '0 4px 6px rgba(211, 47, 47, 0.3)',
              '&:hover': {
                boxShadow: '0 6px 12px rgba(211, 47, 47, 0.4)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            SOS
          </Button>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<WarningIcon />}
            component={RouterLink}
            to="/emergency-shortcut"
            sx={{
              borderRadius: 3,
              px: 2,
              py: 1,
              fontWeight: 500,
              borderColor: 'rgba(255, 255, 255, 0.5)',
              '&:hover': {
                borderColor: 'rgba(255, 255, 255, 0.8)',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            Install SOS
          </Button>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {user && (
              <Chip
                label={`${user.firstName} ${user.lastName}`}
                size="small"
                sx={{
                  background: 'rgba(0, 212, 255, 0.1)',
                  border: '1px solid rgba(0, 212, 255, 0.3)',
                  color: '#00d4ff',
                  fontWeight: 600,
                  textShadow: '0 0 5px #00d4ff',
                  '&:hover': {
                    background: 'rgba(0, 212, 255, 0.2)',
                    border: '1px solid rgba(0, 212, 255, 0.5)',
                    boxShadow: '0 0 10px rgba(0, 212, 255, 0.3)',
                  },
                }}
              />
            )}
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleMenu}
              sx={{
                color: '#00d4ff',
                background: 'rgba(0, 212, 255, 0.1)',
                border: '1px solid rgba(0, 212, 255, 0.3)',
                '&:hover': {
                  background: 'rgba(0, 212, 255, 0.2)',
                  border: '1px solid rgba(0, 212, 255, 0.5)',
                  boxShadow: '0 0 15px rgba(0, 212, 255, 0.3)',
                  transform: 'scale(1.05)',
                },
              }}
            >
              <AccountCircleIcon />
            </IconButton>
          </Box>
          
          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            PaperProps={{
              sx: {
                mt: 1,
                borderRadius: 2,
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
              },
            }}
          >
            <MenuItem 
              onClick={() => { navigate('/profile'); handleClose(); }}
              sx={{
                borderRadius: 1,
                mx: 1,
                my: 0.5,
                '&:hover': {
                  backgroundColor: '#f3f4f6',
                },
              }}
            >
              Profile
            </MenuItem>
            <MenuItem 
              onClick={handleLogout}
              sx={{
                borderRadius: 1,
                mx: 1,
                my: 0.5,
                color: '#dc2626',
                '&:hover': {
                  backgroundColor: '#fef2f2',
                },
              }}
            >
              Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
