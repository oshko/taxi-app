import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

import { weight } from '../tokens.js';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

const SIZES: Record<ButtonSize, { h: number; px: number; fs: string; gap: number; r: string }> = {
  sm: { h: 36, px: 14, fs: 'var(--text-sm)', gap: 6, r: 'var(--radius-sm)' },
  md: { h: 46, px: 20, fs: 'var(--text-md)', gap: 8, r: 'var(--radius-md)' },
  lg: { h: 56, px: 26, fs: 'var(--text-lg)', gap: 10, r: 'var(--radius-lg)' },
};

const VARIANTS: Record<ButtonVariant, CSSProperties> = {
  primary: {
    background: 'var(--accent)',
    color: 'var(--text-on-accent)',
    border: '1px solid transparent',
    boxShadow: 'var(--shadow-accent)',
  },
  secondary: {
    background: 'var(--surface-card)',
    color: 'var(--text-strong)',
    border: '1px solid var(--border-strong)',
    boxShadow: 'var(--shadow-xs)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-strong)',
    border: '1px solid transparent',
  },
  inverse: {
    background: 'var(--surface-inverse)',
    color: 'var(--text-inverse)',
    // The handoff pairs this variant with primary on the dark hero, where a
    // transparent border left it indistinguishable from the background. A
    // hairline keeps the intended near-black fill and still reads as a button.
    border: '1px solid color-mix(in srgb, #fff 20%, transparent)',
  },
  danger: {
    background: 'var(--danger)',
    color: '#fff',
    border: '1px solid transparent',
  },
};

/**
 * Relay Button — the primary action control.
 *
 * Press scales to 0.97, hover darkens to 94% brightness. Both effects are
 * applied imperatively (as in the design prototypes) rather than via CSS
 * pseudo-classes, because the whole system is inline-styled.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  leadingIcon = null,
  trailingIcon = null,
  type = 'button',
  style,
  ...rest
}: ButtonProps) {
  const s = SIZES[size];
  const v = VARIANTS[variant];
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: s.gap,
        height: s.h,
        padding: `0 ${s.px}px`,
        width: fullWidth ? '100%' : 'auto',
        fontFamily: 'var(--font-sans)',
        fontSize: s.fs,
        fontWeight: weight.semibold,
        letterSpacing: 'var(--tracking-snug)',
        lineHeight: 1,
        borderRadius: s.r,
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.5 : 1,
        transition:
          'transform var(--dur-1) var(--ease-out), filter var(--dur-2) var(--ease-out), box-shadow var(--dur-2) var(--ease-out)',
        WebkitTapHighlightColor: 'transparent',
        ...v,
        ...style,
      }}
      onMouseDown={(e) => {
        if (!isDisabled) e.currentTarget.style.transform = 'scale(0.97)';
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
      onMouseEnter={(e) => {
        if (!isDisabled) e.currentTarget.style.filter = 'brightness(0.94)';
      }}
      onMouseLeave={(e) => {
        // The prototype never cleared the filter, so buttons stayed dimmed
        // after the pointer left. Reset both here.
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.filter = 'none';
      }}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            border: '2px solid currentColor',
            borderTopColor: 'transparent',
            display: 'inline-block',
            animation: 'relay-spin 0.7s linear infinite',
          }}
        />
      ) : (
        leadingIcon
      )}
      {children}
      {!loading && trailingIcon}
    </button>
  );
}
