import type { CSSProperties } from 'react';

import { weight } from '../tokens.js';

export interface WordmarkProps {
  size?: number;
  /** Inverse renders on dark backgrounds. The dot stays Electric Blue either way. */
  tone?: 'default' | 'inverse';
  style?: CSSProperties;
}

/**
 * The Relay wordmark. There is no logo mark — per the brand guide the brand IS
 * this type treatment, and the trailing dot is always Electric Blue.
 */
export function Wordmark({ size = 24, tone = 'default', style }: WordmarkProps) {
  return (
    <span
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: weight.bold,
        fontSize: size,
        letterSpacing: '-0.03em',
        lineHeight: 1,
        color: tone === 'inverse' ? 'var(--text-inverse)' : 'var(--text-strong)',
        ...style,
      }}
    >
      Relay<span style={{ color: 'var(--accent)' }}>.</span>
    </span>
  );
}
