/**
 * HospitalService.ts
 * Fetches real nearby hospitals from OpenStreetMap Overpass API.
 * No API key required.
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface UserLocation {
  coordinates: Coordinates;
  timestamp: number;
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance: number; // in km from user
  phone?: string;
  website?: string;
  openingHours?: string;
  rating?: number;
  emergency?: string;
  type?: string;
}

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: {
    name?: string;
    'addr:street'?: string;
    'addr:housenumber'?: string;
    'addr:city'?: string;
    'addr:state'?: string;
    'addr:postcode'?: string;
    phone?: string;
    website?: string;
    'opening_hours'?: string;
    rating?: string;
    emergency?: string;
    amenity?: string;
    'healthcare'?: string;
    'healthcare:speciality'?: string;
    beds?: string;
    operator?: string;
    'contact:phone'?: string;
    'contact:website'?: string;
    'addr:full'?: string;
  };
}

interface OverpassResponse {
  elements: OverpassElement[];
}

/**
 * Calculate distance in km between two coordinates using Haversine formula.
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Round to 1 decimal
}

/**
 * Build a human-readable address from OSM tags.
 */
function buildAddress(tags: OverpassElement['tags']): string {
  if (!tags) return 'Address not available';
  const parts: string[] = [];
  if (tags['addr:housenumber']) parts.push(tags['addr:housenumber']);
  if (tags['addr:street']) parts.push(tags['addr:street']);
  if (tags['addr:city']) parts.push(tags['addr:city']);
  if (tags['addr:state']) parts.push(tags['addr:state']);
  if (tags['addr:postcode']) parts.push(tags['addr:postcode']);
  if (tags['addr:full']) return tags['addr:full'];
  return parts.length > 0 ? parts.join(', ') : 'Address not available';
}

/**
 * Extract phone number from various possible OSM tag keys.
 */
function extractPhone(tags: OverpassElement['tags']): string | undefined {
  return tags?.phone || tags?.['contact:phone'] || undefined;
}

/**
 * Fetch nearby hospitals using OpenStreetMap Overpass API.
 *
 * @param latitude - User's current latitude
 * @param longitude - User's current longitude
 * @param radiusKm - Search radius in kilometers (default 5)
 * @returns Promise<Hospital[]> - Array of nearby hospitals
 */
export async function fetchNearbyHospitals(
  latitude: number,
  longitude: number,
  radiusKm: number = 5
): Promise<Hospital[]> {
  const radiusMeters = radiusKm * 1000;

  // Overpass QL query: find hospitals within the bounding box
  const overpassQuery = `
    [out:json][timeout:25];
    (
      node["amenity"="hospital"](around:${radiusMeters},${latitude},${longitude});
      way["amenity"="hospital"](around:${radiusMeters},${latitude},${longitude});
      relation["amenity"="hospital"](around:${radiusMeters},${latitude},${longitude});
    );
    out center;
  `;

  const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Overpass API request failed: ${response.status} ${response.statusText}`);
  }

  const data: OverpassResponse = await response.json();

  if (!data.elements || data.elements.length === 0) {
    return [];
  }

  // Map Overpass response to our Hospital interface
  const hospitals: Hospital[] = data.elements
    .filter((el) => el.tags?.name) // Only include hospitals with a name
    .map((el) => {
      // Get coordinates: direct for nodes, center for ways/relations
      const hospitalLat = el.lat ?? el.center?.lat ?? latitude;
      const hospitalLon = el.lon ?? el.center?.lon ?? longitude;

      const distance = calculateDistance(latitude, longitude, hospitalLat, hospitalLon);

      const tags = el.tags!;

      return {
        id: `${el.type}-${el.id}`,
        name: tags.name || 'Unknown Hospital',
        address: buildAddress(tags),
        latitude: hospitalLat,
        longitude: hospitalLon,
        distance,
        phone: extractPhone(tags),
        website: tags.website || tags['contact:website'],
        openingHours: tags.opening_hours,
        emergency: tags.emergency,
        type: tags.healthcare || tags.amenity,
      };
    })
    .sort((a, b) => a.distance - b.distance); // Sort by nearest first

  return hospitals;
}

