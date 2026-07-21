import React from 'react';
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
import AILab from './pages/AILab';
import AdvancedSecurity from './pages/AdvancedSecurity';
import EnterpriseSecurity from './pages/EnterpriseSecurity';
import PrototypeTracking from './pages/PrototypeTracking';
import LiveTrackingTest from './pages/LiveTrackingTest';
import EmergencyShortcut from './pages/EmergencyShortcut';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2', // Professional blue
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#388e3c', // Healthcare green
      light: '#4caf50',
      dark: '#2e7d32',
    },
    background: {
      default: '#f8f9fa', // Clean light gray
      paper: '#ffffff',
    },
    text: {
      primary: '#212121',
      secondary: '#616161',
    },
    error: {
      main: '#d32f2f', // Medical red
      light: '#ef5350',
      dark: '#c62828',
    },
    warning: {
      main: '#f57c00', // Alert orange
      light: '#ffb74d',
      dark: '#ef6c00',
    },
    success: {
      main: '#2e7d32', // Success green
      light: '#4caf50',
      dark: '#1b5e20',
    },
    info: {
      main: '#0288d1', // Info blue
      light: '#4fc3f7',
      dark: '#01579b',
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
          fontSize: '0.9rem',
          fontWeight: 500,
          textTransform: 'none',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          '&:hover': {
            boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
            transform: 'translateY(-1px)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          background: '#ffffff',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          background: '#ffffff',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            transform: 'translateY(-2px)',
            transition: 'all 0.2s ease-in-out',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            background: '#ffffff',
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#424242',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#424242',
              borderWidth: '2px',
            },
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: '#ffffff',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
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
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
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
            <Route path="/ai-lab" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <AILab />
                </>
              </ProtectedRoute>
            } />
            <Route path="/advanced-security" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <AdvancedSecurity />
                </>
              </ProtectedRoute>
            } />
            <Route path="/enterprise-security" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <EnterpriseSecurity />
                </>
              </ProtectedRoute>
            } />
            <Route path="/live-tracking-test" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <LiveTrackingTest />
                </>
              </ProtectedRoute>
            } />
            <Route path="/emergency-shortcut" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <EmergencyShortcut />
                </>
              </ProtectedRoute>
            } />
            <Route path="/track-response" element={
              <ProtectedRoute>
                <>
                  <Navbar />
                  <LiveTrackingTest />
                </>
              </ProtectedRoute>
            } />
            <Route path="/register-hospital" element={<RegisterHospital />} />
            <Route path="/register-ambulance" element={<RegisterAmbulance />} />
            <Route path="/tracking/:emergencyId" element={
              <ProtectedRoute>
                <PrototypeTracking />
              </ProtectedRoute>
            } />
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