import type { Cents, OwnershipTierId } from './money.js';
import type { ServiceTierId } from './services.js';
import type { FieldErrors } from './validation.js';
import type { Place } from './geo.js';

/** Every error the API returns has this shape. */
export interface ApiError {
  error: {
    code:
      | 'validation_failed'
      | 'unauthorized'
      | 'forbidden'
      | 'not_found'
      | 'conflict'
      | 'rate_limited'
      | 'geocode_failed'
      | 'internal';
    message: string;
    /** Present when code === 'validation_failed'. */
    fields?: FieldErrors;
  };
}

export type BookingStatus =
  | 'requested'
  | 'scheduled'
  | 'matching'
  | 'assigned'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface BookingSummary {
  id: string;
  /** Short human-quotable code, e.g. "RLY-8F2K". */
  reference: string;
  status: BookingStatus;
  service: ServiceTierId;
  serviceName: string;
  contactName: string;
  contactPhone: string;
  pickup: Place;
  dropoff: Place;
  scheduledAt: string;
  passengers: number;
  passengersLabel: string;
  distanceKm: number;
  durationMin: number;
  fareCents: Cents;
  feeCents: Cents;
  driverCents: Cents;
  feeBps: number;
  incumbentDriverCents: Cents;
  sharesEarned: number;
  createdAt: string;
}

export interface QuoteResponse {
  service: ServiceTierId;
  serviceName: string;
  pickup: Place;
  dropoff: Place;
  distanceKm: number;
  durationMin: number;
  routed: boolean;
  fareCents: Cents;
  feeCents: Cents;
  driverCents: Cents;
  feeBps: number;
  incumbentDriverCents: Cents;
}

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: 'rider' | 'driver' | 'admin';
  shares: number;
  ownershipTier: OwnershipTierId;
  feeBps: number;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: PublicUser;
}

/** A row of the public ledger. Anyone can read these; nothing is hidden. */
export interface LedgerEntry {
  id: string;
  bookingReference: string;
  kind: 'fare_charged' | 'platform_fee' | 'driver_payout' | 'shares_minted' | 'dividend';
  amountCents: Cents;
  /** For shares_minted this is a share count, not money. */
  units: number | null;
  memo: string;
  createdAt: string;
}

export interface NetworkStats {
  totalTrips: number;
  totalFaresCents: Cents;
  totalDriverCents: Cents;
  totalFeeCents: Cents;
  /** Realised average fee across every completed trip, in bps. */
  effectiveFeeBps: number;
  driverSharePct: number;
  averageRating: number;
  sharesMinted: number;
}
