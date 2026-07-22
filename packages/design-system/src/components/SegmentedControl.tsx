import type { CSSProperties, ReactNode } from 'react';

import { weight } from '../tokens.js';

export interface SegmentOption<T extends string = string> {
  value: T;
  label: ReactNode;
}

export interface SegmentedControlProps<T extends string = string> {
  options: ReadonlyArray<SegmentOption<T>>;
  value: T;
  onChange?: (value: T) => void;
  size?: 'sm' | 'md';
  /** Accessible name for the group, e.g. "Service". */
  label?: string;
  style?: CSSProperties;
}

/**
 * Relay SegmentedControl — 2–4 options with a spring-sliding white indicator on
 * a sunken track. Rendered as a radiogroup so it is keyboard operable; the
 * prototype used bare buttons.
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  size = 'md',
  label,
  style,
}: SegmentedControlProps<T>) {
  const idx = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const h = size === 'sm' ? 36 : 44;

  return (
    <div
      role="radiogroup"
      aria-label={label}
      style={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: `repeat(${options.length}, 1fr)`,
        padding: 4,
        height: h,
        background: 'var(--surface-sunken)',
        borderRadius: 'var(--radius-pill)',
        fontFamily: 'var(--font-sans)',
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 4,
          bottom: 4,
          left: `calc(4px + ${idx} * ((100% - 8px) / ${options.length}))`,
          width: `calc((100% - 8px) / ${options.length})`,
          background: 'var(--surface-card)',
          borderRadius: 'var(--radius-pill)',
          boxShadow: 'var(--shadow-sm)',
          transition: 'left var(--dur-3) var(--ease-spring)',
        }}
      />
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange?.(o.value)}
            style={{
              position: 'relative',
              zIndex: 1,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              fontSize: size === 'sm' ? 'var(--text-sm)' : 'var(--text-md)',
              fontWeight: weight.semibold,
              letterSpacing: 'var(--tracking-snug)',
              color: active ? 'var(--text-strong)' : 'var(--text-muted)',
              transition: 'color var(--dur-2) var(--ease-out)',
              borderRadius: 'var(--radius-pill)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
