export interface LatLng {
  lat: number;
  lng: number;
}

export interface Place extends LatLng {
  /** Human-readable address as resolved by the geocoder. */
  address: string;
  /** What the user actually typed, kept for display and for the receipt. */
  query: string;
  source: 'mapbox' | 'nominatim' | 'local' | 'cache';
}

const EARTH_RADIUS_KM = 6371.0088;

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in kilometres. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Streets are not straight lines. When we only have two points and no routing
 * engine, inflate the straight-line distance by a typical urban detour factor.
 */
export const URBAN_DETOUR_FACTOR = 1.32;

/** Average door-to-door city speed in km/h, including lights and traffic. */
export const CITY_SPEED_KMH = 24;

export interface RouteEstimate {
  distanceKm: number;
  durationMin: number;
  /** True when a real routing engine produced this, false when estimated. */
  routed: boolean;
}

/** Fallback route estimate for when no routing engine is available. */
export function estimateRoute(a: LatLng, b: LatLng): RouteEstimate {
  const straight = haversineKm(a, b);
  const distanceKm = straight * URBAN_DETOUR_FACTOR;
  const durationMin = (distanceKm / CITY_SPEED_KMH) * 60;
  return {
    distanceKm: Math.round(distanceKm * 100) / 100,
    durationMin: Math.max(1, Math.round(durationMin)),
    routed: false,
  };
}
