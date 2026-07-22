import type { CSSProperties, ReactNode } from 'react';

import { weight } from '../tokens.js';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'money'
  | 'warning'
  | 'danger'
  | 'verified';

export interface BadgeProps {
  children?: ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
  icon?: ReactNode;
  size?: 'sm' | 'md';
  style?: CSSProperties;
}

const TONES: Record<BadgeTone, { bg: string; fg: string; dc: string }> = {
  neutral: { bg: 'var(--surface-sunken)', fg: 'var(--text-body)', dc: 'var(--neutral-400)' },
  accent: { bg: 'var(--accent-soft)', fg: 'var(--text-accent)', dc: 'var(--accent)' },
  success: { bg: 'var(--green-50)', fg: 'var(--green-700)', dc: 'var(--green-500)' },
  money: { bg: 'var(--money-bg)', fg: 'var(--money)', dc: 'var(--green-500)' },
  warning: { bg: 'var(--amber-50)', fg: 'var(--amber-600)', dc: 'var(--amber-500)' },
  danger: { bg: 'var(--red-50)', fg: 'var(--red-600)', dc: 'var(--red-500)' },
  verified: { bg: 'var(--cyan-50)', fg: 'var(--cyan-600)', dc: 'var(--cyan-500)' },
};

/**
 * Relay Badge — small status pill.
 * `verified` (cyan) is the ledger trust cue; `money` (green) is earnings.
 */
export function Badge({ children, tone = 'neutral', dot = false, icon = null, size = 'md', style }: BadgeProps) {
  const t = TONES[tone];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: size === 'sm' ? '3px 8px' : '5px 11px',
        background: t.bg,
        color: t.fg,
        borderRadius: 'var(--radius-pill)',
        fontFamily: 'var(--font-sans)',
        fontSize: size === 'sm' ? 'var(--text-2xs)' : 'var(--text-xs)',
        fontWeight: weight.semibold,
        letterSpacing: 'var(--tracking-snug)',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {dot && (
        <span
          aria-hidden="true"
          style={{ width: 6, height: 6, borderRadius: '50%', background: t.dc }}
        />
      )}
      {icon}
      {children}
    </span>
  );
}
