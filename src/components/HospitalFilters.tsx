import React from 'react';
import { Box, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';

export type RadiusOption = 2 | 5 | 10;

interface HospitalFiltersProps {
  radius: RadiusOption;
  onRadiusChange: (radius: RadiusOption) => void;
  totalHospitals: number;
  disabled?: boolean;
}

const HospitalFilters: React.FC<HospitalFiltersProps> = ({
  radius,
  onRadiusChange,
  totalHospitals,
  disabled = false,
}) => {
  const handleChange = (_: React.MouseEvent<HTMLElement>, newRadius: RadiusOption | null) => {
    if (newRadius !== null) {
      onRadiusChange(newRadius);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'stretch', sm: 'center' },
        justifyContent: 'space-between',
        gap: 2,
        mb: 2,
        px: 1,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <MyLocationIcon color="primary" sx={{ fontSize: 20 }} />
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          Search Radius:
        </Typography>
        <ToggleButtonGroup
          value={radius}
          exclusive
          onChange={handleChange}
          size="small"
          disabled={disabled}
          sx={{
            '& .MuiToggleButton-root': {
              px: 2,
              py: 0.5,
              borderRadius: '20px !important',
              border: '1px solid',
              borderColor: 'divider',
              mx: 0.3,
              fontWeight: 600,
              fontSize: '0.8rem',
              textTransform: 'none',
              color: 'text.secondary',
              '&.Mui-selected': {
                backgroundColor: 'primary.main',
                color: 'white',
                borderColor: 'primary.main',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
              },
            },
          }}
        >
          <ToggleButton value={2}>2 km</ToggleButton>
          <ToggleButton value={5}>5 km</ToggleButton>
          <ToggleButton value={10}>10 km</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          fontWeight: 600,
          textAlign: { xs: 'left', sm: 'right' },
          whiteSpace: 'nowrap',
        }}
      >
        {totalHospitals} hospital{totalHospitals !== 1 ? 's' : ''} found
        <Typography
          component="span"
          variant="caption"
          color="text.disabled"
          sx={{ ml: 0.5, fontWeight: 400 }}
        >
          within {radius} km
        </Typography>
      </Typography>
    </Box>
  );
};

export default HospitalFilters;

