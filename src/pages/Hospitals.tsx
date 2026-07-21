import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Container,
  Typography,
  Grid,
  Box,
  Skeleton,
  Alert,
  AlertTitle,
  Button,
  Chip,
} from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import RefreshIcon from '@mui/icons-material/Refresh';
import GpsOffIcon from '@mui/icons-material/GpsOff';
import SignalWifiOffIcon from '@mui/icons-material/SignalWifiOff';
import HospitalSearchOffIcon from '@mui/icons-material/SearchOff';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import SearchOffIcon from '@mui/icons-material/SearchOff';

import { useGeolocation } from '../hooks/useGeolocation';
import { fetchNearbyHospitals, Hospital } from '../services/HospitalService';
import HospitalCard from '../components/HospitalCard';
import HospitalFilters, { RadiusOption } from '../components/HospitalFilters';
import SearchBar from '../components/SearchBar';
import HospitalMap from '../components/HospitalMap';

// Skeleton card for loading state
const HospitalSkeleton: React.FC = () => (
  <Box sx={{ height: '100%', borderRadius: 3, overflow: 'hidden' }}>
    <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 3, mb: 1 }} />
    <Box sx={{ px: 2, pb: 2 }}>
      <Skeleton variant="text" width="60%" height={28} />
      <Skeleton variant="text" width="80%" height={20} />
      <Skeleton variant="text" width="40%" height={20} />
      <Skeleton variant="text" width="70%" height={20} />
      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
        <Skeleton variant="rounded" width={60} height={28} />
        <Skeleton variant="rounded" width={80} height={28} />
      </Box>
    </Box>
  </Box>
);

const Hospitals: React.FC = () => {
  const { latitude, longitude, error: geoError, loading: geoLoading } = useGeolocation();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [radius, setRadius] = useState<RadiusOption>(5);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);

  // Ref for auto-refresh interval
  const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load hospitals
  const loadHospitals = useCallback(async () => {
    if (latitude === null || longitude === null) return;

    setLoading(true);
    setFetchError(null);

    try {
      const data = await fetchNearbyHospitals(latitude, longitude, radius);
      setHospitals(data);
      setLastUpdated(new Date());
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to fetch nearby hospitals. Please try again.';
      setFetchError(message);
      setHospitals([]);
    } finally {
      setLoading(false);
    }
  }, [latitude, longitude, radius]);

  // Initial load
  useEffect(() => {
    loadHospitals();
  }, [loadHospitals]);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    if (latitude === null || longitude === null) return;

    refreshIntervalRef.current = setInterval(() => {
      loadHospitals();
    }, 60000); // 60 seconds

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [latitude, longitude, loadHospitals]);

  // Filter hospitals based on search query
  const filteredHospitals = hospitals.filter(
    (hospital) =>
      hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hospital.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle radius change
  const handleRadiusChange = useCallback((newRadius: RadiusOption) => {
    setRadius(newRadius);
    setSearchQuery('');
  }, []);

  // Handle search
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  // Handle "View on Map"
  const handleViewOnMap = useCallback((hospital: Hospital) => {
    setSelectedHospital(hospital);
    setMapOpen(true);
  }, []);

  // Handle retry location
  const handleRetryLocation = () => {
    window.location.reload();
  };

  // Handle retry fetch
  const handleRetryFetch = () => {
    loadHospitals();
  };

  // Format last updated time
  const formatLastUpdated = (date: Date): string => {
    return date.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  // ===== RENDER STATES =====

  // Case 1: Getting user location
  if (geoLoading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 6, mb: 6 }}>
          <Box sx={{ px: 3, py: 6, mb: 4, borderRadius: 4, bgcolor: 'action.hover', textAlign: 'center' }}>
            <MyLocationIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2, animation: 'pulse 1.5s ease-in-out infinite' }} />
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
              Getting your location...
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Please allow location access when prompted by your browser.
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {[1, 2, 3].map((i) => (
              <Grid item xs={12} md={6} lg={4} key={i}>
                <HospitalSkeleton />
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    );
  }

  // Case 2: Location error (permission denied, unavailable, etc.)
  if (geoError) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 6, mb: 6 }}>
          <Box sx={{ px: 3, py: 6, mb: 4, borderRadius: 4, bgcolor: 'action.hover', textAlign: 'center' }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
              Nearby Hospitals
            </Typography>
            <Box sx={{ maxWidth: 500, mx: 'auto', mt: 3 }}>
              <Alert severity="warning" icon={<GpsOffIcon fontSize="inherit" />}>
                <AlertTitle>Location Unavailable</AlertTitle>
                {geoError}
              </Alert>
              <Button
                variant="outlined"
                startIcon={<MyLocationIcon />}
                onClick={handleRetryLocation}
                sx={{ mt: 2 }}
              >
                Retry Location
              </Button>
            </Box>
          </Box>
        </Box>
      </Container>
    );
  }

  // Case 3: Fetching hospitals
  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 6, mb: 6 }}>
          <Box sx={{ px: 3, py: 6, mb: 4, borderRadius: 4, background: 'linear-gradient(135deg, rgba(25,118,210,0.12) 0%, rgba(156,39,176,0.10) 100%)', border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h3" sx={{ fontWeight: 700 }} gutterBottom>
              Nearby Hospitals
            </Typography>
            <Typography variant="h6" color="text.secondary" paragraph>
              Discover trusted medical facilities near your current location.
            </Typography>
            {latitude && longitude && (
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 0.5, borderRadius: 2, bgcolor: 'success.light', color: 'success.contrastText', mb: 2 }}>
                <MyLocationIcon fontSize="small" />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {latitude.toFixed(4)}, {longitude.toFixed(4)}
                </Typography>
              </Box>
            )}
            <Skeleton variant="rounded" height={48} sx={{ mt: 2, borderRadius: 3 }} />
          </Box>
          <Skeleton variant="text" width={200} height={24} sx={{ mb: 2 }} />
          <Grid container spacing={3}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Grid item xs={12} md={6} lg={4} key={i}>
                <HospitalSkeleton />
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    );
  }

  // Case 4: Fetch error
  if (fetchError) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 6, mb: 6 }}>
          <Box sx={{ px: 3, py: 6, mb: 4, borderRadius: 4, bgcolor: 'action.hover', textAlign: 'center' }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
              Nearby Hospitals
            </Typography>
            <Box sx={{ maxWidth: 500, mx: 'auto', mt: 3 }}>
              <Alert severity="error" icon={<SignalWifiOffIcon fontSize="inherit" />}>
                <AlertTitle>Error Fetching Hospitals</AlertTitle>
                {fetchError}
              </Alert>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleRetryFetch}
                sx={{ mt: 2, mr: 1 }}
              >
                Retry
              </Button>
            </Box>
          </Box>
        </Box>
      </Container>
    );
  }

  // Case 5: No hospitals found
  if (hospitals.length === 0) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 6, mb: 6 }}>
          <Box sx={{ px: 3, py: 6, mb: 4, borderRadius: 4, background: 'linear-gradient(135deg, rgba(25,118,210,0.12) 0%, rgba(156,39,176,0.10) 100%)', border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h3" sx={{ fontWeight: 700 }} gutterBottom>
              Nearby Hospitals
            </Typography>
            {latitude && longitude && (
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 0.5, borderRadius: 2, bgcolor: 'success.light', color: 'success.contrastText', mb: 2 }}>
                <MyLocationIcon fontSize="small" />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {latitude.toFixed(4)}, {longitude.toFixed(4)}
                </Typography>
              </Box>
            )}
            <HospitalFilters
              radius={radius}
              onRadiusChange={handleRadiusChange}
              totalHospitals={0}
            />
            <Box sx={{ maxWidth: 500, mx: 'auto', mt: 3 }}>
              <Alert severity="info" icon={<HospitalSearchOffIcon fontSize="inherit" />}>
                <AlertTitle>No Hospitals Found</AlertTitle>
                No hospitals were found within {radius} km of your location. Try expanding your search radius.
              </Alert>
            </Box>
          </Box>
        </Box>
      </Container>
    );
  }

  // Case 6: Data loaded - show hospitals
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 6, mb: 6 }}>
        {/* Hero Section */}
        <Box
          sx={{
            px: { xs: 2, sm: 3 },
            py: { xs: 4, sm: 6 },
            mb: 4,
            borderRadius: 4,
            background:
              'linear-gradient(135deg, rgba(25,118,210,0.12) 0%, rgba(156,39,176,0.10) 100%)',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h3" component="h1" sx={{ fontWeight: 700 }} gutterBottom>
            Nearby Hospitals
          </Typography>
          <Typography variant="h6" color="text.secondary" paragraph>
            Discover trusted medical facilities near your current location.
          </Typography>

          {/* Location & Status Bar */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center', mb: 2 }}>
            {latitude && longitude && (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.8,
                  px: 1.5,
                  py: 0.4,
                  borderRadius: 2,
                  bgcolor: 'success.light',
                  color: 'success.contrastText',
                }}
              >
                <MyLocationIcon fontSize="small" />
                <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                  {latitude.toFixed(4)}, {longitude.toFixed(4)}
                </Typography>
              </Box>
            )}
            {lastUpdated && (
              <Chip
                icon={<RefreshIcon sx={{ fontSize: 15 }} />}
                label={`Updated ${formatLastUpdated(lastUpdated)}`}
                size="small"
                variant="outlined"
                color="default"
                sx={{ fontSize: '0.75rem' }}
              />
            )}
            <Button
              size="small"
              variant="text"
              startIcon={<RefreshIcon />}
              onClick={handleRetryFetch}
              disabled={loading}
              sx={{ textTransform: 'none', fontSize: '0.8rem' }}
            >
              Refresh
            </Button>
          </Box>

          {/* Search Bar */}
          <SearchBar onSearch={handleSearch} disabled={loading} />

          {/* Filters */}
          <Box sx={{ mt: 2 }}>
            <HospitalFilters
              radius={radius}
              onRadiusChange={handleRadiusChange}
              totalHospitals={filteredHospitals.length}
              disabled={loading}
            />
          </Box>
        </Box>

        {/* Hospital Cards Grid */}
        {filteredHospitals.length > 0 ? (
          <Grid container spacing={3}>
            {filteredHospitals.map((hospital) => (
              <Grid item xs={12} md={6} lg={4} key={hospital.id}>
                <HospitalCard hospital={hospital} onViewOnMap={handleViewOnMap} />
              </Grid>
            ))}
          </Grid>
        ) : (
          /* No results match filter */
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <SearchOffIcon sx={{ fontSize: 60, color: 'action.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No hospitals match your search
            </Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mb: 2 }}>
              No hospitals found matching "{searchQuery}" within {radius} km.
            </Typography>
            <Button
              variant="outlined"
              color="primary"
              onClick={() => setSearchQuery('')}
            >
              Clear Search
            </Button>
          </Box>
        )}

        {/* Disclaimer */}
        <Box
          sx={{
            mt: 4,
            p: 2,
            borderRadius: 2,
            bgcolor: 'warning.lighter',
            border: '1px solid',
            borderColor: 'warning.light',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1,
          }}
        >
          <WarningAmberIcon color="warning" sx={{ fontSize: 20, flexShrink: 0, mt: 0.2 }} />
          <Typography variant="caption" color="text.secondary">
            Hospital data is sourced from OpenStreetMap and may not be complete or up-to-date.
            Always verify hospital information by calling before visiting. Data refreshes automatically every 60 seconds.
          </Typography>
        </Box>
      </Box>

      {/* Hospital Map Modal */}
      <HospitalMap
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        hospitals={filteredHospitals}
        userLocation={latitude && longitude ? { latitude, longitude } : null}
        selectedHospital={selectedHospital}
      />
    </Container>
  );
};

export default Hospitals;

