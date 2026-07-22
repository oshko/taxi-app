import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Badge, Card, weight } from '@relay/design-system';
import { ALL_TIER_IDS, SERVICE_TIERS, formatCents } from '@relay/shared';

import { Icon } from '../components/Icon';
import { PageHead, Section } from '../components/layout';
import { api, type ServiceCatalogue } from '../api/client';

/**
 * The service catalogue comes from the API so prices shown here always match
 * what the fare engine will actually charge. The bundled tier table is the
 * fallback when the API is unreachable — the marketing page still renders.
 */
const FALLBACK: ServiceCatalogue['services'] = ALL_TIER_IDS.map((id) => {
  const t = SERVICE_TIERS[id];
  return {
    id: t.id,
    name: t.name,
    icon: t.icon,
    description: t.description,
    tone: t.tone,
    seats: t.seats,
    fromCents: t.fromCents,
    bookable: true,
    example: { fareCents: 0, feeCents: 0, driverCents: 0, incumbentDriverCents: 0 },
  };
});

export function ServicesPage() {
  const navigate = useNavigate();
  const [services, setServices] = useState<ServiceCatalogue['services']>(FALLBACK);

  useEffect(() => {
    let live = true;
    api
      .services()
      .then((c) => {
        if (live) setServices(c.services);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  return (
    <>
      <PageHead
        eyebrow="Services"
        title="A ride for every trip."
        sub="Same fair 10% fee across every service. Pick what fits — the driver always keeps the majority."
      />
      <Section style={{ paddingTop: 24 }}>
        <div
          className="relay-grid-3"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}
        >
          {services.map((s) => (
            <Card
              key={s.id}
              elevation="raised"
              padding="lg"
              onClick={() => navigate(s.bookable ? `/book?service=${s.id}` : '/contact')}
              aria-label={`Book ${s.name}`}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: 'var(--radius-md)',
                  background: s.tone === 'success' ? 'var(--green-50)' : 'var(--accent-soft)',
                  color: s.tone === 'success' ? 'var(--money)' : 'var(--accent)',
                }}
              >
                <Icon name={s.icon} size={28} />
              </span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 24,
                    fontWeight: weight.bold,
                    margin: 0,
                    color: 'var(--text-strong)',
                  }}
                >
                  {s.name}
                </h3>
                <Badge tone="neutral">from {formatCents(s.fromCents)}</Badge>
              </div>
              <p style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--text-muted)', margin: 0 }}>
                {s.description}
              </p>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: 'var(--font-sans)',
                  fontSize: 14,
                  fontWeight: weight.semibold,
                  color: 'var(--accent)',
                  marginTop: 4,
                }}
              >
                {s.bookable ? `Book ${s.name}` : 'Talk to us'} <Icon name="arrow-right" size={15} />
              </span>
            </Card>
          ))}
        </div>
      </Section>
    </>
  );
}
