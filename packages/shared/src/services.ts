import type { Cents } from './money.js';
import { FEE_CAP_BPS, splitFare, type FareSplit } from './money.js';

/**
 * Relay's ride tiers. Prices are per-tier rate cards, not flat prices — the
 * design prototypes hard-coded a single fare per service, which was really the
 * fare for one reference trip. That trip is REFERENCE_TRIP below, and the rate
 * cards are tuned so it still produces the exact headline numbers the design
 * shows ($18.40 / −$1.84 / $16.56 for Relay X).
 */
export interface ServiceTier {
  id: ServiceTierId;
  name: string;
  /** Lucide glyph name. */
  icon: string;
  description: string;
  baseCents: Cents;
  perKmCents: Cents;
  perMinCents: Cents;
  minimumCents: Cents;
  /** Green uses the money-toned icon chip rather than the accent one. */
  tone: 'accent' | 'success';
  /** Shown on the marketing site as "from $8". */
  fromCents: Cents;
  seats: number;
}

export type ServiceTierId = 'relay_x' | 'comfort' | 'green' | 'xl' | 'airport' | 'send';

export const SERVICE_TIERS: Record<ServiceTierId, ServiceTier> = {
  relay_x: {
    id: 'relay_x',
    name: 'Relay X',
    icon: 'car-front',
    description: 'Everyday rides at a fair price. The default for getting around town.',
    baseCents: 310,
    perKmCents: 125,
    perMinCents: 35,
    minimumCents: 800,
    tone: 'accent',
    fromCents: 800,
    seats: 4,
  },
  comfort: {
    id: 'comfort',
    name: 'Comfort',
    icon: 'car',
    description: 'Newer cars, top-rated drivers, extra legroom for the longer trips.',
    baseCents: 430,
    perKmCents: 165,
    perMinCents: 44,
    minimumCents: 1400,
    tone: 'accent',
    fromCents: 1400,
    seats: 4,
  },
  green: {
    id: 'green',
    name: 'Relay Green',
    icon: 'leaf',
    description: 'Electric and hybrid vehicles only. Same fair split, lower emissions.',
    baseCents: 360,
    perKmCents: 130,
    perMinCents: 38,
    minimumCents: 1000,
    tone: 'success',
    fromCents: 1000,
    seats: 4,
  },
  xl: {
    id: 'xl',
    name: 'Relay XL',
    icon: 'users',
    description: 'Six seats for groups, luggage, or a night out with friends.',
    baseCents: 550,
    perKmCents: 175,
    perMinCents: 55,
    minimumCents: 1800,
    tone: 'accent',
    fromCents: 1800,
    seats: 6,
  },
  airport: {
    id: 'airport',
    name: 'Airport',
    icon: 'plane',
    description: 'Flat, upfront airport fares with flight tracking and meet-at-curb.',
    baseCents: 1200,
    perKmCents: 145,
    perMinCents: 30,
    minimumCents: 3200,
    tone: 'accent',
    fromCents: 3200,
    seats: 4,
  },
  send: {
    id: 'send',
    name: 'Relay Send',
    icon: 'package',
    description: 'Same-network couriers for packages and documents across the city.',
    baseCents: 250,
    perKmCents: 95,
    perMinCents: 22,
    minimumCents: 600,
    tone: 'accent',
    fromCents: 600,
    seats: 1,
  },
};

/** The four tiers the booking form offers, in the design's order. */
export const BOOKABLE_TIER_IDS: ServiceTierId[] = ['relay_x', 'comfort', 'green', 'xl'];

export const ALL_TIER_IDS = Object.keys(SERVICE_TIERS) as ServiceTierId[];

export function isServiceTierId(v: unknown): v is ServiceTierId {
  return typeof v === 'string' && v in SERVICE_TIERS;
}

/**
 * The trip the design's headline numbers describe: a ~7.2 km, 18 minute city
 * ride. Used for "from" pricing previews before a real route is known.
 */
export const REFERENCE_TRIP = { distanceKm: 7.2, durationMin: 18 } as const;

export interface QuoteInput {
  tier: ServiceTierId;
  distanceKm: number;
  durationMin: number;
  /** Ownership discount, in bps. Capped at 10% regardless. */
  feeBps?: number;
}

export interface Quote extends FareSplit {
  tier: ServiceTierId;
  distanceKm: number;
  durationMin: number;
  /** Fare before the tier minimum was applied — useful for showing why. */
  meteredCents: Cents;
  minimumApplied: boolean;
  /** What the driver would have kept on an incumbent platform. */
  incumbentDriverCents: Cents;
}

export function quote({ tier, distanceKm, durationMin, feeBps = FEE_CAP_BPS }: QuoteInput): Quote {
  const t = SERVICE_TIERS[tier];
  const km = Math.max(0, distanceKm);
  const min = Math.max(0, durationMin);

  const metered = Math.round(t.baseCents + km * t.perKmCents + min * t.perMinCents);
  const fareCents = Math.max(metered, t.minimumCents);
  const split = splitFare(fareCents, feeBps);

  return {
    ...split,
    tier,
    distanceKm: Math.round(km * 100) / 100,
    durationMin: Math.round(min),
    meteredCents: metered,
    minimumApplied: metered < t.minimumCents,
    incumbentDriverCents: Math.round((fareCents * 5200) / 10_000),
  };
}

/** The "from $8"-style preview price for a tier, with no route known yet. */
export function referenceQuote(tier: ServiceTierId, feeBps = FEE_CAP_BPS): Quote {
  return quote({ tier, ...REFERENCE_TRIP, feeBps });
}
