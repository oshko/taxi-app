import type { CSSProperties, ReactNode } from 'react';

import { formatCents, formatCentsNegative, type Cents } from '@relay/shared';

import { weight } from '../tokens.js';

export interface FareSplitProps {
  fareCents: Cents;
  feeCents: Cents;
  driverCents: Cents;
  feeBps: number;
  /** Label for the fare line, e.g. "Relay X fare" or just "Est. fare". */
  fareLabel?: ReactNode;
  /** Renders on a sunken chip (hero teaser, receipt) rather than bare. */
  sunken?: boolean;
  size?: 'sm' | 'md';
  style?: CSSProperties;
}

/**
 * The transparent fare split — the single most repeated element in the brand.
 * It appears on the marketing hero, the booking summary, the receipt, and the
 * driver's ride request, so it lives here rather than being rewritten per screen.
 *
 * Always mono, always tabular, and the driver's number is always the green one.
 */
export function FareSplit({
  fareCents,
  feeCents,
  driverCents,
  feeBps,
  fareLabel = 'Est. fare',
  sunken = false,
  size = 'md',
  style,
}: FareSplitProps) {
  const feePct = (feeBps / 100).toFixed(feeBps % 100 === 0 ? 0 : 1);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: size === 'sm' ? 8 : 10,
        fontFamily: 'var(--font-mono)',
        fontSize: size === 'sm' ? 13 : 14,
        fontVariantNumeric: 'tabular-nums',
        ...(sunken
          ? {
              background: 'var(--surface-sunken)',
              borderRadius: 'var(--radius-md)',
              padding: size === 'sm' ? '14px 16px' : '16px 20px',
            }
          : null),
        ...style,
      }}
    >
      <Row label={fareLabel} value={formatCents(fareCents)} />
      <Row label={`Relay fee (${feePct}%)`} value={formatCentsNegative(feeCents)} muted />
      <div style={{ height: 1, background: 'var(--border-strong)' }} />
      <Row label="Driver keeps" value={formatCents(driverCents)} money />
    </div>
  );
}

function Row({
  label,
  value,
  muted,
  money,
}: {
  label: ReactNode;
  value: string;
  muted?: boolean;
  money?: boolean;
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: 12,
        color: money ? 'var(--money)' : muted ? 'var(--text-muted)' : 'var(--text-body)',
        fontWeight: money ? weight.bold : weight.regular,
      }}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
