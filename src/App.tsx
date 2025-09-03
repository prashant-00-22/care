import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, CircularProgress } from '@mui/material';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Emergency from './pages/Emergency';
import Hospitals from './pages/Hospitals';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import AmbulanceBooking from './pages/AmbulanceBooking';
import EmergencyTracking from './pages/EmergencyTracking';
import EmergencyHistory from './pages/EmergencyHistory';
import BloodDonation from './pages/BloodDonation';
import DoctorAppointment from './pages/DoctorAppointment';
import BloodBank from './pages/BloodBank';
import RegisterHospital from './pages/RegisterHospital';
import RegisterAmbulance from './pages/RegisterAmbulance';
import HospitalDashboard from './pages/HospitalDashboard';
import AmbulanceDashboard from './pages/AmbulanceDashboard';
import AmbulanceRequestDashboard from './pages/AmbulanceRequestDashboard';
import AmbulanceRouteDashboard from './pages/AmbulanceRouteDashboard';

const theme = createTheme({
  palette: {
    primary: {
      main: '#2563eb', // Modern blue
      light: '#3b82f6',
      dark: '#1d4ed8',
    },
    secondary: {
      main: '#dc2626', // Emergency red
      light: '#ef4444',
      dark: '#b91c1c',
    },
    background: {
      default: '#f8fafc', // Light gray
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 800,
      fontSize: '2.5rem',
      lineHeight: 1.2,
    },
    h2: {
      fontWeight: 700,
      fontSize: '2rem',
      lineHeight: 1.3,
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.4,
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 24px',
          fontSize: '0.875rem',
          fontWeight: 600,
          textTransform: 'none',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          '&:hover': {
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            transform: 'translateY(-1px)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          '&:hover': {
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            transform: 'translateY(-2px)',
            transition: 'all 0.3s ease-in-out',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#3b82f6',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#2563eb',
              borderWidth: '2px',
            },
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        },
      },
    },
  },
});

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }
  
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={
              <>
                <Navbar />
                <Home />
              </>
            } />
            <Route path="/emergency" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <Emergency />
                </>
              </ProtectedRoute>
            } />
            <Route path="/hospitals" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <Hospitals />
                </>
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <Profile />
                </>
              </ProtectedRoute>
            } />
            <Route path="/ambulance" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <AmbulanceBooking />
                </>
              </ProtectedRoute>
            } />
            <Route path="/tracking" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <EmergencyTracking />
                </>
              </ProtectedRoute>
            } />
            <Route path="/tracking/:emergencyId" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <EmergencyTracking />
                </>
              </ProtectedRoute>
            } />
            <Route path="/history" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <EmergencyHistory />
                </>
              </ProtectedRoute>
            } />
            <Route path="/blood-donation" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <BloodDonation />
                </>
              </ProtectedRoute>
            } />
            <Route path="/doctor-appointment" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <DoctorAppointment />
                </>
              </ProtectedRoute>
            } />
            <Route path="/blood-bank" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <BloodBank />
                </>
              </ProtectedRoute>
            } />
            <Route path="/register-hospital" element={<RegisterHospital />} />
            <Route path="/register-ambulance" element={<RegisterAmbulance />} />
            <Route path="/hospital-dashboard" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <HospitalDashboard />
                </>
              </ProtectedRoute>
            } />
                         <Route path="/ambulance-dashboard" element={
               <ProtectedRoute>
                 <>
                   <Navbar />
                   <AmbulanceDashboard />
                 </>
               </ProtectedRoute>
             } />
             <Route path="/ambulance-requests" element={
               <ProtectedRoute>
                 <>
                   <Navbar />
                   <AmbulanceRequestDashboard />
                 </>
               </ProtectedRoute>
             } />
             <Route path="/ambulance-routes" element={
               <ProtectedRoute>
                 <>
                   <Navbar />
                   <AmbulanceRouteDashboard />
                 </>
               </ProtectedRoute>
             } />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App; 