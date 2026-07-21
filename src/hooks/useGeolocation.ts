import { useState, useEffect } from 'react';

export interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  loading: boolean;
}

/**
 * useGeolocation - Custom React hook that wraps the browser Geolocation API.
 *
 * Uses `navigator.geolocation.getCurrentPosition()` to request the user's
 * current position. Handles permission denied, timeout, and other errors.
 *
 * @returns {GeolocationState} { latitude, longitude, error, loading }
 */
export function useGeolocation(): GeolocationState {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      setState({
        latitude: null,
        longitude: null,
        error: 'Geolocation is not supported by your browser.',
        loading: false,
      });
      return;
    }

    // Success callback
    const onSuccess = (position: GeolocationPosition) => {
      setState({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        error: null,
        loading: false,
      });
    };

    // Error callback
    const onError = (error: GeolocationPositionError) => {
      let errorMessage: string;

      switch (error.code) {
        case error.PERMISSION_DENIED:
          errorMessage =
            'Location permission denied. Please enable location access in your browser settings to find nearby hospitals.';
          break;
        case error.POSITION_UNAVAILABLE:
          errorMessage = 'Location information is unavailable. Please try again.';
          break;
        case error.TIMEOUT:
          errorMessage = 'The request to get your location timed out. Please try again.';
          break;
        default:
          errorMessage = 'An unknown error occurred while fetching your location.';
          break;
      }

      setState({
        latitude: null,
        longitude: null,
        error: errorMessage,
        loading: false,
      });
    };

    // Request position with high accuracy for best results
    navigator.geolocation.getCurrentPosition(onSuccess, onError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000, // Cache for 1 minute
    });
  }, []); // Empty deps = run once on mount

  return state;
}

