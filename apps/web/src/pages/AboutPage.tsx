import { useNavigate } from 'react-router-dom';

import { Button, Card, weight } from '@relay/design-system';

import { Icon } from '../components/Icon';
import { Eyebrow, H2, PageHead, Section } from '../components/layout';

const VALUES = [
  {
    icon: 'heart-handshake',
    title: 'Driver-first',
    copy: 'The largest number on every screen is what the driver keeps.',
  },
  {
    icon: 'scale',
    title: 'Radically transparent',
    copy: 'Fees, splits, payouts, and ownership are all auditable on-chain.',
  },
  {
    icon: 'shield-check',
    title: 'Safe by design',
    copy: 'Verified identities, encrypted trips, 24/7 support.',
  },
];

export function AboutPage() {
  const navigate = useNavigate();

  return (
    <>
      <PageHead
        eyebrow="About"
        title="We're building the ride network drivers own."
        sub="Big platforms take up to half of every fare. Relay caps its cut at 10%, pays drivers instantly, and proves every split on a public ledger."
      />

      <Section
        className="relay-split"
        style={{
          paddingTop: 24,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 56,
          alignItems: 'center',
        }}
      >
        <div>
          <Eyebrow on>Our mission</Eyebrow>
          <H2 style={{ fontSize: 'clamp(28px, 4vw, 36px)' }}>
            Fair, transparent, and owned by the people who drive it.
          </H2>
          <p style={{ fontSize: 16, lineHeight: 1.65, color: 'var(--text-body)', marginTop: 16 }}>
            Relay started with a simple observation: the people doing the work were keeping less and
            less of it. So we designed a network where contribution builds ownership. Every trip
            mints shares. More shares means a lower fee and a share of the profits — governed
            openly, never behind closed doors.
          </p>
          <p style={{ fontSize: 16, lineHeight: 1.65, color: 'var(--text-body)', marginTop: 14 }}>
            You hold your own keys and your own records. Community-run validators confirm the
            ledger, so no single company controls the truth of a fare.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {VALUES.map((v) => (
            <Card
              key={v.title}
              elevation="flat"
              padding="lg"
              style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}
            >
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 48,
                  height: 48,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  flexShrink: 0,
                }}
              >
                <Icon name={v.icon} size={22} />
              </span>
              <div>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 19,
                    fontWeight: weight.bold,
                    margin: 0,
                    color: 'var(--text-strong)',
                  }}
                >
                  {v.title}
                </h3>
                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.5,
                    color: 'var(--text-muted)',
                    margin: '4px 0 0',
                  }}
                >
                  {v.copy}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section dark style={{ textAlign: 'center', paddingTop: 64, paddingBottom: 64 }}>
        <H2 style={{ color: 'var(--text-inverse)', fontSize: 'clamp(30px, 4vw, 40px)' }}>
          Join the network.
        </H2>
        <div
          style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 26, flexWrap: 'wrap' }}
        >
          <Button variant="primary" size="lg" onClick={() => navigate('/book')}>
            Book a ride
          </Button>
          <Button variant="inverse" size="lg" onClick={() => navigate('/contact')}>
            Drive with us
          </Button>
        </div>
      </Section>
    </>
  );
}
