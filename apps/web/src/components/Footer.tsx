import { Link } from 'react-router-dom';

import { Wordmark, weight } from '@relay/design-system';

import { Icon } from './Icon';

const COLUMNS: Array<{ heading: string; links: Array<{ label: string; to: string }> }> = [
  {
    heading: 'Product',
    links: [
      { label: 'Book a ride', to: '/book' },
      { label: 'Services', to: '/services' },
      { label: 'Drive with us', to: '/contact' },
      { label: 'Ownership', to: '/about' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Careers', to: '/contact' },
      { label: 'The ledger', to: '/about' },
      { label: 'Press', to: '/contact' },
    ],
  },
  {
    heading: 'Support',
    links: [
      { label: 'Help center', to: '/contact' },
      { label: 'Safety', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'Terms', to: '/about' },
    ],
  },
];

const SOCIALS = ['twitter', 'instagram', 'linkedin', 'github'];

export function Footer() {
  return (
    <footer style={{ background: 'var(--bg-inverse)', color: 'var(--text-inverse)' }}>
      <div
        className="relay-grid-4 relay-pad"
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '64px 32px 40px',
          display: 'grid',
          gridTemplateColumns: '1.6fr 1fr 1fr 1fr',
          gap: 40,
        }}
      >
        <div>
          <Wordmark size={26} tone="inverse" />
          <p
            style={{
              color: 'var(--neutral-400)',
              fontSize: 14,
              lineHeight: 1.6,
              marginTop: 12,
              maxWidth: 280,
            }}
          >
            The driver-owned ride network. Fair fares, drivers keep up to 90%, every trip verified
            on the ledger.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            {SOCIALS.map((s) => (
              <span
                key={s}
                title={s}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: 'color-mix(in srgb, #fff 8%, transparent)',
                  color: 'var(--neutral-300)',
                }}
              >
                <Icon name={s} size={17} />
              </span>
            ))}
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.heading}>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 13,
                fontWeight: weight.bold,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--neutral-500)',
                marginBottom: 14,
              }}
            >
              {col.heading}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {col.links.map((l) => (
                <Link
                  key={l.label}
                  to={l.to}
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 14,
                    color: 'var(--neutral-300)',
                    textDecoration: 'none',
                  }}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ borderTop: '1px solid color-mix(in srgb, #fff 8%, transparent)' }}>
        <div
          className="relay-pad"
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '20px 32px',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            fontSize: 13,
            color: 'var(--neutral-500)',
          }}
        >
          <span>© 2026 Relay Networks, Inc. · Book_A_Taxi</span>
          <span>Made for drivers.</span>
        </div>
      </div>
    </footer>
  );
}
