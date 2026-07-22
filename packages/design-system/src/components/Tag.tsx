import type { CSSProperties, ReactNode } from 'react';

import { weight } from '../tokens.js';

export interface TagProps {
  children?: ReactNode;
  icon?: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  /** Rendered as a radio when part of a single-choice group (e.g. passengers). */
  role?: 'button' | 'radio';
  style?: CSSProperties;
}

/** Relay Tag — selectable chip. Selected inverts to dark ink. */
export function Tag({ children, icon = null, selected = false, onClick, role = 'button', style }: TagProps) {
  const interactive = Boolean(onClick);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!interactive}
      role={role === 'radio' ? 'radio' : undefined}
      aria-checked={role === 'radio' ? selected : undefined}
      aria-pressed={role === 'button' && interactive ? selected : undefined}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        padding: '9px 15px',
        background: selected ? 'var(--surface-inverse)' : 'var(--surface-card)',
        color: selected ? 'var(--text-inverse)' : 'var(--text-body)',
        border: `1px solid ${selected ? 'transparent' : 'var(--border-strong)'}`,
        borderRadius: 'var(--radius-pill)',
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-sm)',
        fontWeight: weight.semibold,
        letterSpacing: 'var(--tracking-snug)',
        cursor: interactive ? 'pointer' : 'default',
        whiteSpace: 'nowrap',
        transition: 'all var(--dur-2) var(--ease-out)',
        ...style,
      }}
    >
      {icon}
      {children}
    </button>
  );
}
