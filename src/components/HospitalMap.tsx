import React, { useEffect, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  Box,
  Chip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import L from 'leaflet';
// Load Leaflet CSS via public/index.html to avoid TypeScript module declaration issues
import { Hospital } from '../services/HospitalService';

// Fix Leaflet default marker icon issue with webpack
// Instead of importing PNGs (which causes TS errors), we use inline SVG icons
const defaultIcon = L.divIcon({
  className: 'default-marker-icon',
  html: '<div style="background:#1976d2;color:white;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid white;font-size:12px;font-weight:bold;">📍</div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});
L.Marker.prototype.options.icon = defaultIcon;

interface HospitalMapProps {
  open: boolean;
  onClose: () => void;
  hospitals: Hospital[];
  userLocation: { latitude: number; longitude: number } | null;
  selectedHospital: Hospital | null;
}

const HospitalMap: React.FC<HospitalMapProps> = ({
  open,
  onClose,
  hospitals,
  userLocation,
  selectedHospital,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polylineRef = useRef<L.Polyline | null>(null);
  const selectedHospitalMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!open || !mapRef.current) return;

    const initMap = () => {
      // If map already exists, just invalidate size to fix rendering
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
        return;
      }

      const container = mapRef.current;
      if (!container) return;

      // Default center
      const centerLat = userLocation?.latitude || 20.5937;
      const centerLng = userLocation?.longitude || 78.9629;

      const map = L.map(container, {
        center: [centerLat, centerLng],
        zoom: 12,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      // OpenStreetMap tiles (no API key required)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    };

    // Small delay to ensure dialog is rendered
    const timer = setTimeout(initMap, 150);

    return () => {
      clearTimeout(timer);
    };
  }, [open, userLocation]);

  // Update markers when data changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !open) return;

    // Clear existing markers and polylines
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }
    if (selectedHospitalMarkerRef.current) {
      selectedHospitalMarkerRef.current.remove();
      selectedHospitalMarkerRef.current = null;
    }

    const bounds = L.latLngBounds([]);

    // User marker (blue circle + divIcon label)
    if (userLocation) {
      const userLatLng = L.latLng(userLocation.latitude, userLocation.longitude);
      bounds.extend(userLatLng);

      // Blue circle under the marker
      L.circleMarker(userLatLng, {
        radius: 12,
        fillColor: '#1976d2',
        color: '#ffffff',
        weight: 3,
        opacity: 1,
        fillOpacity: 0.9,
      }).addTo(map);

      // User div icon marker
      const userIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div style="
            background: #1976d2;
            color: white;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 3px solid white;
            box-shadow: 0 2px 10px rgba(25,118,210,0.5);
            font-size: 11px;
            font-weight: bold;
            animation: pulse-blue 2s infinite;
          ">You</div>
          <style>
            @keyframes pulse-blue {
              0% { box-shadow: 0 0 0 0 rgba(25,118,210,0.5); }
              70% { box-shadow: 0 0 0 12px rgba(25,118,210,0); }
              100% { box-shadow: 0 0 0 0 rgba(25,118,210,0); }
            }
          </style>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const userMarker = L.marker(userLatLng, { icon: userIcon }).addTo(map);
      userMarker.bindPopup('<b>Your Location</b>');
      markersRef.current.push(userMarker);
    }

    // Hospital markers (red)
    hospitals.forEach((hospital) => {
      const hospitalLatLng = L.latLng(hospital.latitude, hospital.longitude);
      bounds.extend(hospitalLatLng);

      const isSelected = selectedHospital?.id === hospital.id;

      const hospitalIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div style="
            background: ${isSelected ? '#d32f2f' : '#e53935'};
            color: white;
            width: ${isSelected ? 40 : 34}px;
            height: ${isSelected ? 40 : 34}px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: ${isSelected ? '3px' : '2px'} solid white;
            box-shadow: 0 2px 12px rgba(0,0,0,0.3);
            font-size: ${isSelected ? '18' : '16'}px;
            cursor: pointer;
          ">🏥</div>
        `,
        iconSize: [isSelected ? 40 : 34, isSelected ? 40 : 34],
        iconAnchor: [isSelected ? 20 : 17, isSelected ? 20 : 17],
      });

      const marker = L.marker(hospitalLatLng, { icon: hospitalIcon }).addTo(map);

      marker.bindPopup(`
        <div style="font-family: Arial, sans-serif; min-width: 180px;">
          <b style="font-size: 14px;">${hospital.name}</b><br>
          <span style="color: #666; font-size: 12px;">📍 ${hospital.address}</span><br>
          <span style="color: #1976d2; font-weight: bold;">📏 ${hospital.distance.toFixed(1)} km away</span>
          ${hospital.phone ? `<br><span style="font-size: 12px;">📞 ${hospital.phone}</span>` : ''}
          ${hospital.openingHours ? `<br><span style="font-size: 12px;">🕐 ${hospital.openingHours}</span>` : ''}
        </div>
      `);

      markersRef.current.push(marker);

      // Store selected hospital marker reference
      if (isSelected) {
        selectedHospitalMarkerRef.current = marker;
        // Open popup for selected hospital
        setTimeout(() => marker.openPopup(), 300);
      }
    });

    // Draw route from user to selected hospital
    if (selectedHospital && userLocation) {
      const waypoints: L.LatLngTuple[] = [
        [userLocation.latitude, userLocation.longitude],
        [selectedHospital.latitude, selectedHospital.longitude],
      ];

      polylineRef.current = L.polyline(waypoints, {
        color: '#1976d2',
        weight: 4,
        opacity: 0.8,
        dashArray: '10, 10',
      }).addTo(map);

      // Add distance label in the middle of the route
      const midPoint: L.LatLngTuple = [
        (userLocation.latitude + selectedHospital.latitude) / 2,
        (userLocation.longitude + selectedHospital.longitude) / 2,
      ];

      const distanceLabel = L.divIcon({
        className: 'distance-label',
        html: `
          <div style="
            background: white;
            border: 2px solid #1976d2;
            color: #1976d2;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: bold;
            box-shadow: 0 2px 6px rgba(0,0,0,0.15);
          ">${selectedHospital.distance.toFixed(1)} km</div>
        `,
        iconSize: [60, 24],
        iconAnchor: [30, 12],
      });

      L.marker(midPoint, { icon: distanceLabel }).addTo(map);
    }

    // Fit bounds to show all markers
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
    }
  }, [hospitals, userLocation, selectedHospital, open]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
          maxHeight: { xs: '90vh', md: '85vh' },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 1.5,
          px: 2.5,
          backgroundColor: 'primary.main',
          color: 'white',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }}>
            Nearby Hospitals Map
          </Typography>
          <Chip
            label={`${hospitals.length} hospitals`}
            size="small"
            sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}
            variant="outlined"
          />
        </Box>
        <IconButton onClick={onClose} sx={{ color: 'white' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 0, position: 'relative' }}>
        {/* Legend */}
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 1000,
            backgroundColor: 'rgba(255,255,255,0.95)',
            borderRadius: 2,
            p: 1.2,
            boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.3 }}>
            Legend
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#1976d2', flexShrink: 0 }} />
            <Typography variant="caption">Your Location</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#e53935', flexShrink: 0 }} />
            <Typography variant="caption">Hospital</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <Box sx={{ width: 20, height: 3, backgroundColor: '#1976d2', borderRadius: 1, flexShrink: 0 }} />
            <Typography variant="caption">Route (Dashed)</Typography>
          </Box>
        </Box>

        {/* Map Container */}
        <div
          ref={mapRef}
          style={{
            width: '100%',
            height: '70vh',
            minHeight: '400px',
          }}
        />
      </DialogContent>
    </Dialog>
  );
};

export default HospitalMap;

