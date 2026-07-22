import type { CSSProperties, InputHTMLAttributes, ReactNode } from 'react';
import { useId } from 'react';

import { weight } from '../tokens.js';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'style'> {
  label?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  hint?: ReactNode;
  /**
   * Accepts `false`/`undefined` as well as a string so callers can write the
   * idiomatic `error={touched.name && errors.name}` without a cast.
   */
  error?: string | false | null;
  style?: CSSProperties;
}

/**
 * Relay Input — 52px tall, 1.5px border, focus ring on the wrapper rather than
 * the inner <input> so the adornments sit inside the ring.
 */
export function Input({
  label,
  leading = null,
  trailing = null,
  hint,
  error,
  disabled = false,
  style,
  id,
  ...rest
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedById = `${inputId}-desc`;
  const hasError = Boolean(error);
  const borderColor = hasError ? 'var(--danger)' : 'var(--border-strong)';

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 6, fontFamily: 'var(--font-sans)', ...style }}
    >
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: 'var(--text-sm)',
            fontWeight: weight.semibold,
            color: 'var(--text-body)',
            letterSpacing: 'var(--tracking-snug)',
          }}
        >
          {label}
        </label>
      )}
      <span
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          height: 52,
          padding: '0 16px',
          background: disabled ? 'var(--surface-sunken)' : 'var(--surface-card)',
          border: `1.5px solid ${borderColor}`,
          borderRadius: 'var(--radius-md)',
          transition:
            'border-color var(--dur-2) var(--ease-out), box-shadow var(--dur-2) var(--ease-out)',
        }}
        onFocusCapture={(e) => {
          if (!hasError) {
            e.currentTarget.style.borderColor = 'var(--accent)';
            e.currentTarget.style.boxShadow = 'var(--shadow-focus)';
          }
        }}
        onBlurCapture={(e) => {
          e.currentTarget.style.borderColor = borderColor;
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        {leading && <span style={{ display: 'flex', color: 'var(--text-muted)' }}>{leading}</span>}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={hint || error ? describedById : undefined}
          style={{
            flex: 1,
            minWidth: 0,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-md)',
            fontWeight: weight.medium,
            color: 'var(--text-strong)',
          }}
          {...rest}
        />
        {trailing && <span style={{ display: 'flex', color: 'var(--text-muted)' }}>{trailing}</span>}
      </span>
      {(hint || error) && (
        <span
          id={describedById}
          role={hasError ? 'alert' : undefined}
          style={{
            fontSize: 'var(--text-xs)',
            color: hasError ? 'var(--danger)' : 'var(--text-muted)',
          }}
        >
          {error || hint}
        </span>
      )}
    </div>
  );
}
