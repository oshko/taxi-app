import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type CardElevation = 'flat' | 'raised' | 'overlay';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  elevation?: CardElevation;
  padding?: CardPadding;
}

const PADS: Record<CardPadding, string | number> = {
  none: 0,
  sm: 'var(--space-3)',
  md: 'var(--space-4)',
  lg: 'var(--space-6)',
};

const ELEVATIONS: Record<CardElevation, CSSProperties> = {
  flat: {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    boxShadow: 'none',
  },
  raised: {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    boxShadow: 'var(--shadow-md)',
  },
  overlay: {
    background: 'var(--surface-card)',
    border: 'none',
    borderRadius: 'var(--radius-2xl) var(--radius-2xl) 0 0',
    boxShadow: '0 -8px 40px rgba(17,17,16,0.14)',
  },
};

/**
 * Relay Card — surface container.
 * `overlay` is the bottom sheet that floats over the map in the mobile apps.
 */
export function Card({
  children,
  elevation = 'raised',
  padding = 'lg',
  onClick,
  style,
  ...rest
}: CardProps) {
  const clickable = Boolean(onClick);
  return (
    <div
      onClick={onClick}
      // A clickable card is a control: give it a role and keyboard access.
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                (e.currentTarget as HTMLDivElement).click();
              }
            }
          : undefined
      }
      style={{
        borderRadius: 'var(--radius-card)',
        padding: PADS[padding],
        cursor: clickable ? 'pointer' : 'default',
        ...ELEVATIONS[elevation],
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
