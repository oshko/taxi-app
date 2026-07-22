import type { CSSProperties, ReactNode } from 'react';

import { weight } from '../tokens.js';

export type DeltaTone = 'money' | 'up' | 'down' | 'neutral';

export interface StatTileProps {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  delta?: ReactNode;
  deltaTone?: DeltaTone;
  icon?: ReactNode;
  /** Dark inverse hero tile. */
  emphasis?: boolean;
  style?: CSSProperties;
}

const DELTA_COLORS: Record<DeltaTone, string> = {
  money: 'var(--money)',
  up: 'var(--green-600)',
  down: 'var(--danger)',
  neutral: 'var(--text-muted)',
};

/** Relay StatTile — headline metric in the display font, tabular figures. */
export function StatTile({
  label,
  value,
  unit,
  delta,
  deltaTone = 'money',
  icon = null,
  emphasis = false,
  style,
}: StatTileProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: 'var(--space-5)',
        background: emphasis ? 'var(--surface-inverse)' : 'var(--surface-card)',
        color: emphasis ? 'var(--text-inverse)' : 'var(--text-strong)',
        border: emphasis ? 'none' : '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: emphasis ? 'var(--shadow-md)' : 'none',
        fontFamily: 'var(--font-sans)',
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        {icon && (
          <span style={{ display: 'flex', color: emphasis ? 'var(--blue-300)' : 'var(--text-muted)' }}>
            {icon}
          </span>
        )}
        <span
          style={{
            fontSize: 'var(--text-xs)',
            fontWeight: weight.semibold,
            letterSpacing: 'var(--tracking-caps)',
            textTransform: 'uppercase',
            color: emphasis ? 'var(--neutral-400)' : 'var(--text-muted)',
          }}
        >
          {label}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-4xl)',
            fontWeight: weight.bold,
            letterSpacing: 'var(--tracking-tight)',
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value}
        </span>
        {unit && (
          <span
            style={{
              fontSize: 'var(--text-md)',
              fontWeight: weight.semibold,
              color: emphasis ? 'var(--neutral-400)' : 'var(--text-muted)',
            }}
          >
            {unit}
          </span>
        )}
      </div>
      {delta && (
        <span
          style={{
            fontSize: 'var(--text-sm)',
            fontWeight: weight.semibold,
            color: DELTA_COLORS[deltaTone],
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {delta}
        </span>
      )}
    </div>
  );
}
