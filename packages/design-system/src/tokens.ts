/**
 * Numeric mirrors of the CSS token values that TypeScript's CSSProperties
 * cannot express as `var(--…)` strings — font weights are the main one, since
 * csstype only accepts numbers or the absolute keywords there.
 *
 * Anything that IS expressible as a var() string (colors, spacing, radii,
 * shadows, easings) should be referenced as `var(--token)` inline, so the CSS
 * remains the single source of truth for those.
 */
export const weight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
} as const;

export const text = {
  '2xs': 'var(--text-2xs)',
  xs: 'var(--text-xs)',
  sm: 'var(--text-sm)',
  md: 'var(--text-md)',
  lg: 'var(--text-lg)',
  xl: 'var(--text-xl)',
  '2xl': 'var(--text-2xl)',
  '3xl': 'var(--text-3xl)',
  '4xl': 'var(--text-4xl)',
  '5xl': 'var(--text-5xl)',
  '6xl': 'var(--text-6xl)',
} as const;

/** The phone frame the rider and driver prototypes are designed inside. */
export const PHONE_FRAME = { width: 390, height: 800, contentMax: 420 } as const;

/** Marketing site content width. */
export const SITE_MAX_WIDTH = 1200;
