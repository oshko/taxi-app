import type {
  ApiError,
  AuthResponse,
  BookingSummary,
  FieldErrors,
  LedgerEntry,
  NetworkStats,
  QuoteResponse,
  ServiceTierId,
} from '@relay/shared';

/**
 * Thin fetch wrapper. In dev, Vite proxies /api to the API server, so every
 * path here is relative and the same code works in production behind one origin.
 */

const BASE = import.meta.env.VITE_API_URL ?? '';
const TOKEN_KEY = 'relay.token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Private browsing with storage disabled — the session just won't persist.
  }
}

/** An API error carrying the per-field messages a form needs. */
export class ApiRequestError extends Error {
  readonly code: ApiError['error']['code'];
  readonly fields: FieldErrors;
  readonly status: number;

  constructor(status: number, body: ApiError['error']) {
    super(body.message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = body.code;
    this.fields = body.fields ?? {};
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  let res: Response;

  try {
    res = await fetch(`${BASE}/api${path}`, {
      ...init,
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    // Network-level failure: no response at all.
    throw new ApiRequestError(0, {
      code: 'internal',
      message: 'Could not reach Relay. Check your connection and try again.',
    });
  }

  if (res.status === 204) return undefined as T;

  const body: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const err = (body as ApiError | null)?.error;
    throw new ApiRequestError(
      res.status,
      err ?? { code: 'internal', message: `Request failed (${res.status}).` },
    );
  }

  return body as T;
}

export interface ServiceCatalogue {
  feeCapBps: number;
  referenceTrip: { distanceKm: number; durationMin: number };
  bookable: ServiceTierId[];
  services: Array<{
    id: ServiceTierId;
    name: string;
    icon: string;
    description: string;
    tone: 'accent' | 'success';
    seats: number;
    fromCents: number;
    bookable: boolean;
    example: {
      fareCents: number;
      feeCents: number;
      driverCents: number;
      incumbentDriverCents: number;
    };
  }>;
}

export interface BookingRequest {
  service: string;
  name: string;
  phone: string;
  pickup: string;
  dropoff: string;
  date: string;
  time: string;
  passengers: string;
}

export const api = {
  health: () => request<{ ok: boolean; database: string }>('/health'),

  services: () => request<ServiceCatalogue>('/services'),

  stats: () => request<NetworkStats>('/ledger/stats'),

  ledger: (limit = 50) =>
    request<{ entries: LedgerEntry[]; limit: number; offset: number }>(`/ledger?limit=${limit}`),

  quote: (service: string, pickup: string, dropoff: string, signal?: AbortSignal) =>
    request<QuoteResponse>(
      `/bookings/quote?service=${encodeURIComponent(service)}` +
        `&pickup=${encodeURIComponent(pickup)}&dropoff=${encodeURIComponent(dropoff)}`,
      signal ? { signal } : {},
    ),

  book: (body: BookingRequest) =>
    request<BookingSummary>('/bookings', { method: 'POST', body: JSON.stringify(body) }),

  booking: (reference: string) => request<BookingSummary>(`/bookings/${reference}`),

  contact: (body: { name: string; email: string; message: string }) =>
    request<{ id: string; receivedAt: string }>('/contact', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => request<{ user: AuthResponse['user'] }>('/auth/me'),
};
