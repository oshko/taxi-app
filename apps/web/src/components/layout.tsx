import type { CSSProperties, ReactNode } from 'react';

import { weight } from '@relay/design-system';

/**
 * The marketing site's shared page furniture: Section, Eyebrow, H2 and
 * PageHead. Every page composes these so vertical rhythm and the dark page
 * heads stay identical across Home, Services, About, Contact and Booking.
 */

export function Section({
  children,
  style,
  dark = false,
  className,
}: {
  children: ReactNode;
  style?: CSSProperties;
  dark?: boolean;
  className?: string;
}) {
  return (
    <section
      style={{
        background: dark ? 'var(--bg-inverse)' : 'transparent',
        color: dark ? 'var(--text-inverse)' : 'inherit',
      }}
    >
      <div
        className={['relay-section', className].filter(Boolean).join(' ')}
        style={{ maxWidth: 1200, margin: '0 auto', padding: '88px 32px', ...style }}
      >
        {children}
      </div>
    </section>
  );
}

export function Eyebrow({ children, on = false }: { children: ReactNode; on?: boolean }) {
  return (
    <div
      style={{
        fontFamily: 'var(--font-sans)',
        fontSize: 14,
        fontWeight: weight.bold,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: on ? 'var(--accent)' : 'var(--text-muted)',
      }}
    >
      {children}
    </div>
  );
}

export function H2({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <h2
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: weight.bold,
        fontSize: 'clamp(32px, 5vw, 44px)',
        lineHeight: 1.05,
        letterSpacing: '-0.02em',
        margin: '14px 0 0',
        ...style,
      }}
    >
      {children}
    </h2>
  );
}

/** The dark hero band that opens Services, About, Contact and Booking. */
export function PageHead({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: ReactNode;
  sub: string;
}) {
  return (
    <div
      style={{
        background: 'var(--bg-inverse)',
        color: 'var(--text-inverse)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 560,
          height: 560,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--accent) 40%, transparent), transparent 65%)',
          filter: 'blur(40px)',
          right: -140,
          top: -200,
          opacity: 0.5,
        }}
      />
      <div
        className="relay-pad"
        style={{ maxWidth: 1200, margin: '0 auto', padding: '72px 32px 76px', position: 'relative' }}
      >
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: weight.bold,
            fontSize: 'clamp(34px, 6vw, 52px)',
            lineHeight: 1.02,
            letterSpacing: '-0.03em',
            margin: '14px 0 0',
            maxWidth: 720,
          }}
        >
          {title}
        </h1>
        <p
          style={{
            fontSize: 18,
            lineHeight: 1.55,
            color: 'var(--neutral-400)',
            marginTop: 18,
            maxWidth: 560,
          }}
        >
          {sub}
        </p>
      </div>
    </div>
  );
}

/** Small label above a non-Input control (SegmentedControl, Tag group). */
export function FieldLabel({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <div
      id={id}
      style={{
        fontFamily: 'var(--font-sans)',
        fontSize: 13,
        fontWeight: weight.semibold,
        color: 'var(--text-body)',
        marginBottom: 8,
      }}
    >
      {children}
    </div>
  );
}
