import type { LatLng } from '@relay/shared';

/**
 * A small offline gazetteer, used when GEO_PROVIDER=local and as the fallback
 * when a live geocoder is unreachable. Relay's pilot city is San Francisco, so
 * these are the places a demo actually types.
 */
export const KNOWN_PLACES: Array<{ match: string[]; address: string } & LatLng> = [
  { match: ['sfo', 'sfo airport', 'san francisco international'], address: 'San Francisco International Airport (SFO)', lat: 37.6213, lng: -122.379 },
  { match: ['oak', 'oakland airport'], address: 'Oakland International Airport (OAK)', lat: 37.7126, lng: -122.2197 },
  { match: ['sjc', 'san jose airport'], address: 'San Jose Mineta International Airport (SJC)', lat: 37.3639, lng: -121.9289 },
  { match: ['ferry building'], address: 'Ferry Building, San Francisco', lat: 37.7955, lng: -122.3937 },
  { match: ['oracle park', 'at&t park', 'giants stadium'], address: 'Oracle Park, San Francisco', lat: 37.7786, lng: -122.3893 },
  { match: ['union square'], address: 'Union Square, San Francisco', lat: 37.7879, lng: -122.4075 },
  { match: ['golden gate park'], address: 'Golden Gate Park, San Francisco', lat: 37.7694, lng: -122.4862 },
  { match: ['golden gate bridge'], address: 'Golden Gate Bridge, San Francisco', lat: 37.8199, lng: -122.4783 },
  { match: ['fishermans wharf', "fisherman's wharf"], address: "Fisherman's Wharf, San Francisco", lat: 37.808, lng: -122.4177 },
  { match: ['mission district', 'the mission'], address: 'Mission District, San Francisco', lat: 37.7599, lng: -122.4148 },
  { match: ['soma', 'south of market'], address: 'SoMa, San Francisco', lat: 37.7785, lng: -122.4056 },
  { match: ['chinatown'], address: 'Chinatown, San Francisco', lat: 37.7941, lng: -122.4078 },
  { match: ['castro'], address: 'The Castro, San Francisco', lat: 37.7609, lng: -122.435 },
  { match: ['haight', 'haight ashbury'], address: 'Haight-Ashbury, San Francisco', lat: 37.77, lng: -122.4469 },
  { match: ['nob hill'], address: 'Nob Hill, San Francisco', lat: 37.7931, lng: -122.4161 },
  { match: ['presidio'], address: 'Presidio of San Francisco', lat: 37.7989, lng: -122.4662 },
  { match: ['salesforce tower', 'salesforce transit center'], address: 'Salesforce Tower, San Francisco', lat: 37.7897, lng: -122.3972 },
  { match: ['caltrain', '4th and king', 'caltrain station'], address: 'San Francisco Caltrain Station', lat: 37.7765, lng: -122.3946 },
  { match: ['ucsf', 'ucsf mission bay'], address: 'UCSF Mission Bay, San Francisco', lat: 37.7679, lng: -122.3915 },
  { match: ['500 market', '500 market st'], address: '500 Market St, San Francisco', lat: 37.7903, lng: -122.3996 },
  { match: ['berkeley'], address: 'Berkeley, CA', lat: 37.8715, lng: -122.273 },
  { match: ['oakland'], address: 'Oakland, CA', lat: 37.8044, lng: -122.2712 },
  { match: ['palo alto'], address: 'Palo Alto, CA', lat: 37.4419, lng: -122.143 },
  { match: ['san jose'], address: 'San Jose, CA', lat: 37.3382, lng: -121.8863 },
];

/** Roughly the San Francisco city bounding box. */
const SF_BOUNDS = { minLat: 37.708, maxLat: 37.812, minLng: -122.513, maxLng: -122.357 };

function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function normaliseQuery(q: string): string {
  return q.trim().toLowerCase().replace(/[.,]/g, '').replace(/\s+/g, ' ');
}

/**
 * Resolve a query offline.
 *
 * Known landmarks resolve to their real coordinates. Anything else is mapped
 * deterministically into the SF bounding box — the same input always yields the
 * same point, so fares are stable and testable, but the address is echoed back
 * as typed rather than pretending we recognised it.
 */
export function localGeocode(query: string): { address: string; lat: number; lng: number } {
  const norm = normaliseQuery(query);

  for (const place of KNOWN_PLACES) {
    if (place.match.some((m) => norm === m || norm.includes(m))) {
      return { address: place.address, lat: place.lat, lng: place.lng };
    }
  }

  const h = hash32(norm);
  const latSpan = SF_BOUNDS.maxLat - SF_BOUNDS.minLat;
  const lngSpan = SF_BOUNDS.maxLng - SF_BOUNDS.minLng;
  return {
    address: query.trim(),
    lat: +(SF_BOUNDS.minLat + ((h & 0xffff) / 0xffff) * latSpan).toFixed(6),
    lng: +(SF_BOUNDS.minLng + (((h >>> 16) & 0xffff) / 0xffff) * lngSpan).toFixed(6),
  };
}
