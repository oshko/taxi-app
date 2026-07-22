import type { CSSProperties, ReactNode } from 'react';

import { weight } from '../tokens.js';

export interface ListRowProps {
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  value?: ReactNode;
  valueSub?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
  divider?: boolean;
  style?: CSSProperties;
}

/**
 * Relay ListRow — the workhorse for trip history, ledger rows, and settings.
 */
export function ListRow({
  leading = null,
  title,
  subtitle,
  value,
  valueSub,
  trailing = null,
  onClick,
  divider = true,
  style,
}: ListRowProps) {
  const clickable = Boolean(onClick);
  return (
    <div
      onClick={onClick}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '14px 4px',
        cursor: clickable ? 'pointer' : 'default',
        borderBottom: divider ? '1px solid var(--border-subtle)' : 'none',
        fontFamily: 'var(--font-sans)',
        ...style,
      }}
    >
      {leading && <span style={{ display: 'flex', flexShrink: 0 }}>{leading}</span>}
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span
          style={{
            fontSize: 'var(--text-md)',
            fontWeight: weight.semibold,
            color: 'var(--text-strong)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </span>
        {subtitle && (
          <span
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--text-muted)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {subtitle}
          </span>
        )}
      </span>
      {(value || valueSub) && (
        <span
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 2,
            flexShrink: 0,
          }}
        >
          {value && (
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-md)',
                fontWeight: weight.bold,
                color: 'var(--text-strong)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {value}
            </span>
          )}
          {valueSub && (
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{valueSub}</span>
          )}
        </span>
      )}
      {trailing}
    </div>
  );
}
