import type { CSSProperties, ReactNode } from 'react';

import { weight } from '../tokens.js';

export interface SwitchProps {
  checked?: boolean;
  onChange?: (next: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  label?: ReactNode;
  /** Accessible name when no visible label is given. */
  ariaLabel?: string;
  style?: CSSProperties;
}

const DIMS = {
  sm: { w: 40, h: 24, k: 18 },
  md: { w: 50, h: 30, k: 24 },
} as const;

/** Relay Switch — track goes blue with a glow when on; knob springs across. */
export function Switch({
  checked = false,
  onChange,
  disabled = false,
  size = 'md',
  label,
  ariaLabel,
  style,
}: SwitchProps) {
  const d = DIMS[size];
  const pad = (d.h - d.k) / 2;
  const toggle = () => {
    if (!disabled) onChange?.(!checked);
  };

  const control = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ? undefined : ariaLabel}
      disabled={disabled}
      onClick={toggle}
      style={{
        position: 'relative',
        display: 'inline-block',
        width: d.w,
        height: d.h,
        flexShrink: 0,
        padding: 0,
        border: 'none',
        borderRadius: 'var(--radius-pill)',
        background: checked ? 'var(--accent)' : 'var(--neutral-300)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'background var(--dur-2) var(--ease-out)',
        boxShadow: checked ? 'var(--shadow-accent)' : 'inset 0 1px 2px rgba(17,17,16,0.12)',
        ...(label ? undefined : style),
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: pad,
          left: checked ? d.w - d.k - pad : pad,
          width: d.k,
          height: d.k,
          borderRadius: '50%',
          background: '#fff',
          boxShadow: '0 1px 3px rgba(17,17,16,0.25)',
          transition: 'left var(--dur-2) var(--ease-spring)',
        }}
      />
    </button>
  );

  if (!label) return control;

  return (
    <label
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'var(--font-sans)',
        ...style,
      }}
    >
      {control}
      <span
        style={{
          fontSize: 'var(--text-md)',
          fontWeight: weight.medium,
          color: 'var(--text-body)',
        }}
      >
        {label}
      </span>
    </label>
  );
}
