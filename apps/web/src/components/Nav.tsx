import { Link, NavLink, useNavigate } from 'react-router-dom';

import { Button, Wordmark, weight } from '@relay/design-system';

import { Icon } from './Icon';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

/**
 * Sticky 72px top bar: translucent white with a blur, bottom hairline.
 * The prototype's `go(pageId)` calls are real routes here.
 */
export function Nav() {
  const navigate = useNavigate();

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'color-mix(in srgb, var(--surface-card) 88%, transparent)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div
        className="relay-navbar"
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 32px',
          height: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <Link to="/" aria-label="Relay — home" style={{ display: 'flex', textDecoration: 'none' }}>
          <Wordmark size={24} />
        </Link>

        <nav aria-label="Main" className="relay-navlinks" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              style={({ isActive }) => ({
                background: isActive ? 'var(--surface-sunken)' : 'transparent',
                color: isActive ? 'var(--text-strong)' : 'var(--text-muted)',
                fontFamily: 'var(--font-sans)',
                fontSize: 15,
                fontWeight: weight.semibold,
                textDecoration: 'none',
                padding: '9px 16px',
                borderRadius: 'var(--radius-pill)',
                transition: 'all var(--dur-2) var(--ease-out)',
              })}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/book')}
            leadingIcon={<Icon name="navigation" size={17} />}
          >
            Book a ride
          </Button>
        </div>
      </div>
    </header>
  );
}
