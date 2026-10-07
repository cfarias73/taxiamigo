/**
 * OpenStreetMap & Nominatim Geocoding Services
 * Uses standard OpenStreetMap Nominatim for address geocoding and reverse geocoding.
 * Uses OSRM open routing engine for driving paths between taxi & service points.
 * Completely free, zero API keys required.
 */

export interface GeocodingResult {
  place_id: number;
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    road?: string;
    suburb?: string;
    city_district?: string;
    city?: string;
    state?: string;
    postcode?: string;
  };
}

export interface RouteInfo {
  coordinates: [number, number][]; // [lat, lng] array
  distanceKm: number;
  durationMinutes: number;
}

/**
 * Search addresses using OpenStreetMap Nominatim
 */
export async function searchAddressOSM(query: string, cityFocus: string = 'Ciudad de México'): Promise<GeocodingResult[]> {
  if (!query || query.trim().length < 3) return [];

  const fullQuery = query.toLowerCase().includes('méxico') || query.toLowerCase().includes('cdmx')
    ? query
    : `${query}, ${cityFocus}`;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullQuery)}&countrycodes=mx&limit=6&addressdetails=1`;
    const response = await fetch(url, {
      headers: {
        'Accept-Language': 'es',
      },
    });

    if (!response.ok) {
      throw new Error('Error al conectar con OpenStreetMap Nominatim');
    }

    const data: GeocodingResult[] = await response.json();
    return data;
  } catch (err) {
    console.warn('Fallo en búsqueda OSM Nominatim, usando fallback:', err);
    return [];
  }
}

/**
 * Reverse geocode coordinates to get friendly address
 */
export async function reverseGeocodeOSM(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
    const response = await fetch(url, {
      headers: {
        'Accept-Language': 'es',
      },
    });

    if (!response.ok) throw new Error('Error en reverse geocoding');
    const data = await response.json();
    return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  } catch (err) {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
}

/**
 * Calculate distance in km between two lat/lng coordinates (Haversine formula)
 */
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

/**
 * Fetch realistic driving route between two points using OSRM with automatic straight-line fallback
 */
export async function fetchDrivingRouteOSM(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number
): Promise<RouteInfo> {
  const directDistance = calculateDistanceKm(startLat, startLng, endLat, endLng);
  const fallbackEta = Math.max(2, Math.round(directDistance * 3)); // approx 20 km/h in city

  try {
    // OSRM expects coordinates in lng,lat format
    const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        // Convert GeoJSON [lng, lat] to Leaflet [lat, lng]
        const coordinates: [number, number][] = route.geometry.coordinates.map(
          (c: [number, number]) => [c[1], c[0]]
        );
        const distanceKm = parseFloat((route.distance / 1000).toFixed(2));
        const durationMinutes = Math.max(1, Math.round(route.duration / 60));
        return { coordinates, distanceKm, durationMinutes };
      }
    }
  } catch (e) {
    console.warn('OSRM router no disponible, usando interpolación de ruta:', e);
  }

  // Fallback: Generate stepped waypoints for a nice curved route
  const steps = 8;
  const coordinates: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const fraction = i / steps;
    const midLat = startLat + (endLat - startLat) * fraction;
    // slight curve for street-like effect
    const curveOffset = Math.sin(fraction * Math.PI) * 0.002;
    const midLng = startLng + (endLng - startLng) * fraction + curveOffset;
    coordinates.push([midLat, midLng]);
  }

  return {
    coordinates,
    distanceKm: directDistance,
    durationMinutes: fallbackEta,
  };
}

/**
 * Map tile layers for Leaflet (100% Free OpenStreetMap - No API Key, No Registration)
 */
export const MAP_TILE_PROVIDERS = {
  dark: {
    name: 'Modo Oscuro (OpenStreetMap)',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> colaboradores (Libre / Sin API Key)',
    subdomains: 'abc',
    maxZoom: 19,
    paneClass: 'dark-osm-tiles',
  },
  osm: {
    name: 'OpenStreetMap Estándar',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> colaboradores',
    subdomains: 'abc',
    maxZoom: 19,
    paneClass: '',
  },
  hot: {
    name: 'OpenStreetMap Humanitario (Color)',
    url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &amp; Humanitarian team',
    subdomains: 'abc',
    maxZoom: 19,
    paneClass: '',
  },
};
