import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import DirectionsIcon from '@mui/icons-material/Directions';
import MapIcon from '@mui/icons-material/Map';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import EmergencyIcon from '@mui/icons-material/Warning';
import { Hospital } from '../services/HospitalService';

interface HospitalCardProps {
  hospital: Hospital;
  onViewOnMap: (hospital: Hospital) => void;
}

const HospitalCard: React.FC<HospitalCardProps> = ({ hospital, onViewOnMap }) => {
  const formatDistance = (distance: number): string => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)} m`;
    }
    return `${distance.toFixed(1)} km`;
  };

  const getDirectionsUrl = (): string => {
    return `https://www.google.com/maps/dir/?api=1&destination=${hospital.latitude},${hospital.longitude}`;
  };

  return (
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
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'visible',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: (theme) => theme.shadows[6],
        },
      }}
    >
      {/* Distance Badge */}
      <Box
        sx={{
          position: 'absolute',
          top: -8,
          right: 16,
          zIndex: 1,
        }}
      >
        <Chip
          label={formatDistance(hospital.distance)}
          color="primary"
          size="small"
          sx={{
            fontWeight: 700,
            fontSize: '0.8rem',
            px: 1,
            boxShadow: '0 2px 8px rgba(25, 118, 210, 0.3)',
          }}
        />
      </Box>

      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 2.5 }}>
        {/* Header: Icon + Name */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
          <LocalHospitalIcon
            sx={{ fontSize: 36, color: 'primary.main', mr: 1.5, flexShrink: 0, mt: 0.3 }}
          />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              variant="h6"
              component="h3"
              sx={{
                fontWeight: 600,
                fontSize: '1.05rem',
                lineHeight: 1.3,
                wordBreak: 'break-word',
              }}
            >
              {hospital.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mt: 0.3 }}>
              <MyLocationIcon sx={{ fontSize: 13 }} />
              {hospital.latitude.toFixed(5)}, {hospital.longitude.toFixed(5)}
            </Typography>
          </Box>
        </Box>

        {/* Address */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 0.5,
            mb: 0.8,
            lineHeight: 1.4,
          }}
        >
          <LocationOnIcon sx={{ fontSize: 18, flexShrink: 0, mt: 0.2, color: 'action.active' }} />
          <span>{hospital.address}</span>
        </Typography>

        {/* Opening Hours */}
        {hospital.openingHours && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mb: 0.8 }}
          >
            <AccessTimeIcon sx={{ fontSize: 18, flexShrink: 0, mt: 0.2, color: 'action.active' }} />
            <span style={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>
              {hospital.openingHours}
            </span>
          </Typography>
        )}

        {/* Emergency Tag */}
        {hospital.emergency === 'yes' && (
          <Box sx={{ mb: 1 }}>
            <Chip
              icon={<EmergencyIcon sx={{ fontSize: 16 }} />}
              label="Emergency Department"
              color="error"
              size="small"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
          </Box>
        )}

        {/* Tags row */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
          {hospital.type && (
            <Chip
              label={hospital.type.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
              size="small"
              variant="outlined"
              color="default"
              sx={{ fontSize: '0.7rem' }}
            />
          )}
          {hospital.distance < 2 && (
            <Chip
              label="Very Near"
              size="small"
              color="success"
              sx={{ fontSize: '0.7rem', fontWeight: 600 }}
            />
          )}
        </Box>

        <Divider sx={{ my: 1.5 }} />

        {/* Action Buttons */}
        <Box sx={{ mt: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {/* Call Button */}
            {hospital.phone && (
              <Tooltip title={`Call ${hospital.phone}`}>
                <IconButton
                  component="a"
                  href={`tel:${hospital.phone}`}
                  size="small"
                  color="primary"
                  sx={{
                    border: '1px solid',
                    borderColor: 'primary.light',
                    borderRadius: 2,
                    width: 40,
                    height: 40,
                  }}
                >
                  <PhoneIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}

            {/* View on Map Button */}
            <Tooltip title="View on Map">
              <IconButton
                onClick={() => onViewOnMap(hospital)}
                size="small"
                color="secondary"
                sx={{
                  border: '1px solid',
                  borderColor: 'secondary.light',
                  borderRadius: 2,
                  width: 40,
                  height: 40,
                }}
              >
                <MapIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Get Directions Button */}
          <Button
            variant="contained"
            color="primary"
            size="small"
            fullWidth
            startIcon={<DirectionsIcon />}
            href={getDirectionsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              borderRadius: 2,
              py: 0.8,
              fontWeight: 600,
              textTransform: 'none',
            }}
          >
            Get Directions
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default HospitalCard;

