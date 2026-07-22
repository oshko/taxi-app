import type { CSSProperties } from 'react';

import { weight } from '../tokens.js';

export interface AvatarProps {
  src?: string;
  name?: string;
  size?: number;
  /** Adds the cyan ring + check badge — the ledger identity cue. */
  verified?: boolean;
  style?: CSSProperties;
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

/** Relay Avatar — user/driver photo or initials, with optional verified ring. */
export function Avatar({ src, name = '', size = 44, verified = false, style }: AvatarProps) {
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        width: size,
        height: size,
        flexShrink: 0,
        ...style,
      }}
    >
      <span
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          borderRadius: '50%',
          overflow: 'hidden',
          background: 'var(--accent-soft)',
          color: 'var(--text-accent)',
          fontFamily: 'var(--font-display)',
          fontWeight: weight.bold,
          fontSize: size * 0.38,
          letterSpacing: '-0.02em',
          border: verified ? '2px solid var(--verified)' : '2px solid transparent',
          boxShadow: verified ? '0 0 0 2px var(--surface-card)' : 'none',
        }}
      >
        {src ? (
          <img
            src={src}
            alt={name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          initialsOf(name)
        )}
      </span>
      {verified && (
        <span
          title={`${name || 'Identity'} verified on the ledger`}
          style={{
            position: 'absolute',
            bottom: -1,
            right: -1,
            width: size * 0.4,
            height: size * 0.4,
            minWidth: 16,
            minHeight: 16,
            background: 'var(--verified)',
            borderRadius: '50%',
            border: '2px solid var(--surface-card)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width={size * 0.22}
            height={size * 0.22}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      )}
    </span>
  );
}
