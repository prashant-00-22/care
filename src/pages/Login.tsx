import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {

  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Alert,
  Avatar,
  Divider,
  Grid
} from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);

      // Redirect based on authenticated user role
      // (User is available from AuthContext once login succeeds)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const authUser = (window as any).__authUser;

      if (!authUser) {
        // Fallback: go to home if user info isn't available
        navigate('/');
        return;
      }

      switch (authUser.userType) {
        case 'patient':
          navigate('/');
          break;
        case 'hospital':
          navigate('/hospital-dashboard');
          break;
        case 'ambulance':
          navigate('/ambulance-routes');
          break;
        case 'admin':
          navigate('/admin-dashboard');
          break;
        default:
          navigate('/');
          break;
      }
    } catch (error: any) {
      setError(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 4,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Particle Background */}
      <Box className="particles-container">
        <Box className="particle" />
        <Box className="particle" />
        <Box className="particle" />
        <Box className="particle" />
        <Box className="particle" />
        <Box className="particle" />
        <Box className="particle" />
        <Box className="particle" />
        <Box className="particle" />
      </Box>

      {/* Decorative Elements */}
      <Box sx={{
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: 200,
        height: 200,
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.1)',
        filter: 'blur(40px)',
        animation: 'float 6s ease-in-out infinite',
      }} />
      <Box sx={{
        position: 'absolute',
        bottom: '10%',
        right: '10%',
        width: 150,
        height: 150,
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.08)',
        filter: 'blur(30px)',
        animation: 'float 8s ease-in-out infinite reverse',
      }} />

      <Container maxWidth="sm">
        <Paper
          elevation={8}
          className="glass-card-strong"
          sx={{
            p: 6,
            width: '100%',
            borderRadius: 4,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            animation: 'slide-in-up 0.8s ease-out',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'linear-gradient(90deg, #667eea, #764ba2)',
            },
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                mx: 'auto',
                mb: 2,
                background: 'linear-gradient(45deg, #2563eb 30%, #1d4ed8 90%)',
                boxShadow: '0 4px 8px rgba(37, 99, 235, 0.3)',
                animation: 'pulse-glow 2s ease-in-out infinite',
              }}
            >
              <LockIcon />
            </Avatar>
            <Typography
              variant="h4"
              component="h1"
              gutterBottom
              className="gradient-text-primary"
              sx={{
                fontWeight: 700,
                mb: 1,
              }}
            >
              Welcome Back
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mb: 3 }}
            >
              Sign in to your Care Circle account
            </Typography>
          </Box>

          {error && (
            <Alert
              severity="error"
              sx={{
                mb: 3,
                borderRadius: 2,
                '& .MuiAlert-icon': {
                  fontSize: 20,
                },
              }}
            >
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              label="Email Address"
              type="email"
              fullWidth
              margin="normal"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="username"
              required
              className="input-focus"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#3b82f6',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#2563eb',
                    borderWidth: '2px',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: '#64748b',
                  transition: 'all 0.3s ease',
                },
              }}
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              margin="normal"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="input-focus"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#3b82f6',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#2563eb',
                    borderWidth: '2px',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: '#64748b',
                  transition: 'all 0.3s ease',
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              className="btn-advanced"
              sx={{
                mt: 4,
                mb: 3,
                py: 1.5,
                borderRadius: 2,
                background: 'linear-gradient(45deg, #2563eb 30%, #1d4ed8 90%)',
                boxShadow: '0 4px 8px rgba(37, 99, 235, 0.3)',
                fontWeight: 600,
                fontSize: '1rem',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1d4ed8 30%, #1e40af 90%)',
                  boxShadow: '0 6px 12px rgba(37, 99, 235, 0.4)',
                  transform: 'translateY(-2px)',
                },
                '&:disabled': {
                  background: '#e5e7eb',
                  color: '#9ca3af',
                },
              }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Don't have an account?
            </Typography>
            <Button
              onClick={() => navigate('/register')}
              sx={{
                color: '#2563eb',
                fontWeight: 600,
                textTransform: 'none',
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: 'rgba(37, 99, 235, 0.08)',
                  textDecoration: 'underline',
                  transform: 'translateY(-1px)',
                },
              }}
            >
              Create a patient account
            </Button>
          </Box>

          <Divider sx={{ my: 3 }}>
            <Typography variant="body2" color="text.secondary">
              OR
            </Typography>
          </Divider>

          <Typography variant="h6" sx={{ textAlign: 'center', mb: 3, color: '#374151' }}>
            Register as Service Provider
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Button
                variant="outlined"
                fullWidth
                size="large"
                startIcon={<LocalHospitalIcon />}
                onClick={() => navigate('/register-hospital')}
                className="btn-advanced"
                sx={{
                  py: 2,
                  borderRadius: 2,
                  borderColor: '#10b981',
                  color: '#10b981',
                  fontWeight: 600,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: '#059669',
                    backgroundColor: 'rgba(16, 185, 129, 0.08)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 8px rgba(16, 185, 129, 0.2)',
                  },
                }}
              >
                Register Hospital
              </Button>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button
                variant="outlined"
                fullWidth
                size="large"
                startIcon={<DirectionsCarIcon />}
                onClick={() => navigate('/register-ambulance')}
                className="btn-advanced"
                sx={{
                  py: 2,
                  borderRadius: 2,
                  borderColor: '#f59e0b',
                  color: '#f59e0b',
                  fontWeight: 600,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: '#d97706',
                    backgroundColor: 'rgba(245, 158, 11, 0.08)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 8px rgba(245, 158, 11, 0.2)',
                  },
                }}
              >
                Register Ambulance
              </Button>
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Demo credentials: demo@carecircle.com / password123
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
