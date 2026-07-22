/**
 * Money is integer cents everywhere in Relay — never floats.
 * Fares, fees and driver take-home are split so the parts always sum to the
 * whole; the ledger depends on that being exactly true, not nearly true.
 */

export type Cents = number;

/** Basis points: 1000 bps = 10%. The Relay fee cap. */
export const FEE_CAP_BPS = 1000;

/**
 * What a driver keeps on the big platforms, used for the honest comparison the
 * brand leans on. 48% taken → 52% kept.
 */
export const INCUMBENT_DRIVER_SHARE_BPS = 5200;

/** Ownership tiers. More contribution to the network → a smaller fee. */
export const OWNERSHIP_TIERS = {
  contributor: { id: 'contributor', label: 'Contributor', feeBps: 1000, minShares: 0 },
  partner: { id: 'partner', label: 'Partner', feeBps: 800, minShares: 1000 },
  co_owner: { id: 'co_owner', label: 'Co-owner', feeBps: 600, minShares: 5000 },
} as const;

export type OwnershipTierId = keyof typeof OWNERSHIP_TIERS;

export function tierForShares(shares: number): OwnershipTierId {
  if (shares >= OWNERSHIP_TIERS.co_owner.minShares) return 'co_owner';
  if (shares >= OWNERSHIP_TIERS.partner.minShares) return 'partner';
  return 'contributor';
}

export interface FareSplit {
  /** Total charged to the rider. */
  fareCents: Cents;
  /** Relay's cut. Never more than FEE_CAP_BPS of the fare. */
  feeCents: Cents;
  /** What the driver keeps. Always fareCents - feeCents. */
  driverCents: Cents;
  /** The rate actually applied, after any ownership discount. */
  feeBps: number;
}

/**
 * Split a fare between Relay and the driver.
 *
 * The fee rate is capped at 10% no matter what is passed in — the cap is the
 * product promise, so it is enforced here rather than trusted at the call site.
 *
 * The fee is FLOORED, not rounded: on a $18.45 fare, half-up rounding would
 * bill $1.85 — a hair over 10% — so the stray half-cent goes to the driver.
 * The database enforces the same invariant (fee_cents * 10 <= fare_cents).
 */
export function splitFare(fareCents: Cents, feeBps: number = FEE_CAP_BPS): FareSplit {
  const cappedBps = Math.max(0, Math.min(feeBps, FEE_CAP_BPS));
  const fare = Math.max(0, Math.round(fareCents));
  const feeCents = Math.floor((fare * cappedBps) / 10_000);
  return {
    fareCents: fare,
    feeCents,
    driverCents: fare - feeCents,
    feeBps: cappedBps,
  };
}

/** What the same driver would have kept on an incumbent platform. */
export function incumbentDriverTake(fareCents: Cents): Cents {
  return Math.round((fareCents * INCUMBENT_DRIVER_SHARE_BPS) / 10_000);
}

export function formatCents(cents: Cents, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

/** "−$1.84" — the typographic minus the design uses, not a hyphen. */
export function formatCentsNegative(cents: Cents, currency = 'USD'): string {
  return `−${formatCents(Math.abs(cents), currency)}`;
}
