import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

export type IconButtonVariant = 'solid' | 'soft' | 'ghost' | 'inverse';

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  children?: ReactNode;
  /** Required — an icon-only control needs an accessible name. */
  label: string;
  variant?: IconButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'rounded';
}

const SIZES = { sm: 36, md: 44, lg: 52 } as const;

const VARIANTS: Record<IconButtonVariant, CSSProperties> = {
  solid: {
    background: 'var(--accent)',
    color: 'var(--text-on-accent)',
    boxShadow: 'var(--shadow-accent)',
  },
  soft: {
    background: 'var(--surface-card)',
    color: 'var(--text-strong)',
    border: '1px solid var(--border-subtle)',
    boxShadow: 'var(--shadow-sm)',
  },
  ghost: { background: 'transparent', color: 'var(--text-body)' },
  inverse: { background: 'var(--surface-inverse)', color: 'var(--text-inverse)' },
};

/** Relay IconButton — square/circular control wrapping a single icon. */
export function IconButton({
  children,
  label,
  variant = 'soft',
  size = 'md',
  shape = 'circle',
  disabled = false,
  style,
  ...rest
}: IconButtonProps) {
  const dim = SIZES[size];
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: dim,
        height: dim,
        borderRadius: shape === 'circle' ? 'var(--radius-pill)' : 'var(--radius-md)',
        border: '1px solid transparent',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'transform var(--dur-1) var(--ease-out), filter var(--dur-2) var(--ease-out)',
        WebkitTapHighlightColor: 'transparent',
        ...VARIANTS[variant],
        ...style,
      }}
      onMouseDown={(e) => {
        if (!disabled) e.currentTarget.style.transform = 'scale(0.92)';
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
