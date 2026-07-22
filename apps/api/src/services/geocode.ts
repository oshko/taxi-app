import { estimateRoute, type Place, type RouteEstimate, type LatLng } from '@relay/shared';

import { env } from '../env.js';
import { query } from '../db/pool.js';
import { localGeocode, normaliseQuery } from './gazetteer.js';

/**
 * Address → coordinates, with three providers:
 *
 *   nominatim  real OpenStreetMap geocoding, no API key (the default)
 *   mapbox     real, needs MAPBOX_TOKEN
 *   local      the offline gazetteer, no network at all
 *
 * Every lookup is cached in Postgres by normalised query. Nominatim's usage
 * policy asks for caching and a identifying User-Agent, and both are honoured.
 * If a live provider errors or times out we fall back to the gazetteer rather
 * than failing the booking — a rider should never lose their form to a flaky
 * third party.
 */

const TIMEOUT_MS = 4000;

interface GeoHit {
  address: string;
  lat: number;
  lng: number;
  provider: Place['source'];
}

async function fromCache(norm: string): Promise<GeoHit | null> {
  const { rows } = await query<{ address: string; lat: number; lng: number; provider: string }>(
    'SELECT address, lat, lng, provider FROM geocode_cache WHERE query_norm = $1',
    [norm],
  );
  const row = rows[0];
  if (!row) return null;
  return { address: row.address, lat: row.lat, lng: row.lng, provider: 'cache' };
}

async function toCache(norm: string, hit: GeoHit): Promise<void> {
  await query(
    `INSERT INTO geocode_cache (query_norm, address, lat, lng, provider)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (query_norm) DO NOTHING`,
    [norm, hit.address, hit.lat, hit.lng, hit.provider],
  );
}

async function fetchWithTimeout(url: string, headers: Record<string, string> = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { headers, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function nominatimGeocode(q: string): Promise<GeoHit | null> {
  const url =
    'https://nominatim.openstreetmap.org/search' +
    `?q=${encodeURIComponent(q)}&format=jsonv2&limit=1&addressdetails=0`;

  const res = await fetchWithTimeout(url, {
    'User-Agent': env.GEO_USER_AGENT,
    Accept: 'application/json',
  });
  if (!res.ok) return null;

  const body = (await res.json()) as Array<{ display_name?: string; lat?: string; lon?: string }>;
  const hit = body[0];
  if (!hit?.lat || !hit.lon) return null;

  return {
    address: hit.display_name ?? q,
    lat: Number.parseFloat(hit.lat),
    lng: Number.parseFloat(hit.lon),
    provider: 'nominatim',
  };
}

async function mapboxGeocode(q: string): Promise<GeoHit | null> {
  const url =
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(q)}.json` +
    `?limit=1&access_token=${env.MAPBOX_TOKEN}`;

  const res = await fetchWithTimeout(url);
  if (!res.ok) return null;

  const body = (await res.json()) as {
    features?: Array<{ place_name?: string; center?: [number, number] }>;
  };
  const feature = body.features?.[0];
  if (!feature?.center) return null;

  const [lng, lat] = feature.center;
  return { address: feature.place_name ?? q, lat, lng, provider: 'mapbox' };
}

/** Resolve one address. Never throws — worst case it returns a local guess. */
export async function geocode(rawQuery: string): Promise<Place> {
  const q = rawQuery.trim();
  const norm = normaliseQuery(q);

  const cached = await fromCache(norm).catch(() => null);
  if (cached) return { ...cached, query: q, source: 'cache' };

  let hit: GeoHit | null = null;
  if (env.GEO_PROVIDER !== 'local') {
    try {
      hit = env.GEO_PROVIDER === 'mapbox' ? await mapboxGeocode(q) : await nominatimGeocode(q);
    } catch (err) {
      console.warn(`[geocode] ${env.GEO_PROVIDER} lookup failed for ${JSON.stringify(q)}:`, err);
    }
  }

  if (!hit) {
    const local = localGeocode(q);
    hit = { ...local, provider: 'local' };
  }

  // Cache real provider results only — a local guess is not worth persisting.
  if (hit.provider !== 'local') await toCache(norm, hit).catch(() => undefined);

  return { address: hit.address, lat: hit.lat, lng: hit.lng, query: q, source: hit.provider };
}

/**
 * Distance and duration between two points.
 *
 * Uses OSRM's public routing service (keyless, real road network) or Mapbox
 * Directions when a token is configured. Falls back to a straight-line estimate
 * with an urban detour factor, flagged as `routed: false` so callers can say so.
 */
export async function route(from: LatLng, to: LatLng): Promise<RouteEstimate> {
  if (env.GEO_PROVIDER === 'local') return estimateRoute(from, to);

  try {
    const url =
      env.GEO_PROVIDER === 'mapbox'
        ? `https://api.mapbox.com/directions/v5/mapbox/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false&access_token=${env.MAPBOX_TOKEN}`
        : `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false`;

    const res = await fetchWithTimeout(url, { 'User-Agent': env.GEO_USER_AGENT });
    if (res.ok) {
      const body = (await res.json()) as {
        routes?: Array<{ distance?: number; duration?: number }>;
      };
      const r = body.routes?.[0];
      if (r?.distance != null && r.duration != null) {
        return {
          distanceKm: Math.round((r.distance / 1000) * 100) / 100,
          durationMin: Math.max(1, Math.round(r.duration / 60)),
          routed: true,
        };
      }
    }
  } catch (err) {
    console.warn('[route] routing lookup failed, estimating instead:', err);
  }

  return estimateRoute(from, to);
}

/** Geocode both ends of a trip and route between them. */
export async function resolveTrip(
  pickupQuery: string,
  dropoffQuery: string,
): Promise<{ pickup: Place; dropoff: Place; route: RouteEstimate }> {
  const [pickup, dropoff] = await Promise.all([geocode(pickupQuery), geocode(dropoffQuery)]);
  const leg = await route(pickup, dropoff);
  return { pickup, dropoff, route: leg };
}
