import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Badge, Button, Card, FareSplit, StatTile, weight } from '@relay/design-system';
import { FEE_CAP_BPS, formatCents, referenceQuote, type NetworkStats } from '@relay/shared';

import { Icon } from '../components/Icon';
import { Eyebrow, H2, Section } from '../components/layout';
import { api } from '../api/client';

/** The reference Relay X trip — $18.40 / −$1.84 / $16.56, as in the design. */
const HERO_QUOTE = referenceQuote('relay_x');

const STEPS = [
  {
    icon: 'map-pin',
    title: 'Set your destination',
    copy: "Enter where you're going and see the fare — and the driver's cut — up front.",
  },
  {
    icon: 'car-front',
    title: 'Match instantly',
    copy: 'We pair you with a nearby verified driver. Track them live on the map.',
  },
  {
    icon: 'badge-check',
    title: 'Ride & verify',
    copy: "Pay in-app. Every split is written to the ledger, so nothing's hidden.",
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const stats = useNetworkStats();

  return (
    <>
      {/* ── Hero ── */}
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
            width: 720,
            height: 720,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, color-mix(in srgb, var(--accent) 45%, transparent), transparent 65%)',
            filter: 'blur(40px)',
            right: -180,
            top: -220,
            opacity: 0.55,
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(color-mix(in srgb,#fff 4%,transparent) 1px,transparent 1px),' +
              'linear-gradient(90deg,color-mix(in srgb,#fff 4%,transparent) 1px,transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage: 'radial-gradient(circle at 75% 15%, #000, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(circle at 75% 15%, #000, transparent 70%)',
          }}
        />
        <div
          className="relay-split relay-pad"
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '96px 32px 104px',
            display: 'grid',
            gridTemplateColumns: '1.1fr 0.9fr',
            gap: 56,
            alignItems: 'center',
            position: 'relative',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'color-mix(in srgb, var(--cyan-500) 16%, transparent)',
                color: 'var(--cyan-300)',
                padding: '8px 14px',
                borderRadius: 'var(--radius-pill)',
                fontSize: 14,
                fontWeight: weight.semibold,
              }}
            >
              <Icon name="badge-check" size={16} /> Ledger-verified rides
            </span>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: weight.bold,
                fontSize: 'clamp(40px, 7vw, 66px)',
                lineHeight: 0.98,
                letterSpacing: '-0.03em',
                margin: '22px 0 0',
              }}
            >
              Fair rides.
              <br />
              Drivers keep more.
            </h1>
            <p
              style={{
                fontSize: 19,
                lineHeight: 1.55,
                color: 'var(--neutral-400)',
                marginTop: 20,
                maxWidth: 460,
              }}
            >
              Relay is the driver-owned ride network. Our fee is capped at 10% — so drivers keep up
              to 90% of every fare, paid instantly and verified on a public ledger.
            </p>
            <div style={{ display: 'flex', gap: 14, marginTop: 32, flexWrap: 'wrap' }}>
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/book')}
                trailingIcon={<Icon name="arrow-right" size={18} />}
              >
                Book a ride
              </Button>
              <Button variant="inverse" size="lg" onClick={() => navigate('/services')}>
                Explore services
              </Button>
            </div>
          </div>

          {/* Booking teaser */}
          <Card
            elevation="raised"
            padding="lg"
            style={{ background: 'var(--surface-card)', color: 'var(--text-strong)' }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: weight.bold }}>
                Where to?
              </span>
              <Badge tone="verified" dot>
                10% fee, capped
              </Badge>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <TeaserField icon="circle-dot" text="Pickup — current location" />
              <TeaserField icon="map-pin" text="Destination" muted />
            </div>
            <FareSplit
              fareCents={HERO_QUOTE.fareCents}
              feeCents={HERO_QUOTE.feeCents}
              driverCents={HERO_QUOTE.driverCents}
              feeBps={HERO_QUOTE.feeBps}
              sunken
              size="sm"
              style={{ margin: '16px 0' }}
            />
            <Button variant="primary" size="lg" fullWidth onClick={() => navigate('/book')}>
              Continue to booking
            </Button>
          </Card>
        </div>
      </div>

      {/* ── Trust band ── */}
      <div style={{ background: 'var(--surface-card)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div
          className="relay-grid-4 relay-pad"
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 32px',
            display: 'grid',
            gridTemplateColumns: 'repeat(4,1fr)',
          }}
        >
          {trustBand(stats).map(([value, label], i) => (
            <div
              key={label}
              style={{
                padding: '36px 24px',
                borderRight: i < 3 ? '1px solid var(--border-subtle)' : 'none',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: weight.bold,
                  fontSize: 40,
                  letterSpacing: '-0.02em',
                  fontVariantNumeric: 'tabular-nums',
                  color: i === 0 ? 'var(--money)' : 'var(--text-strong)',
                }}
              >
                {value}
              </div>
              <div style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── How it works ── */}
      <Section>
        <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
          <Eyebrow on>How it works</Eyebrow>
          <H2>Three taps to a fair ride.</H2>
        </div>
        <div
          className="relay-grid-3"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3,1fr)',
            gap: 24,
            marginTop: 56,
          }}
        >
          {STEPS.map((s, n) => (
            <Card
              key={s.title}
              elevation="raised"
              padding="lg"
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 52,
                    height: 52,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  <Icon name={s.icon} size={26} />
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 40,
                    fontWeight: weight.bold,
                    color: 'var(--neutral-200)',
                  }}
                >
                  {n + 1}
                </span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 22,
                  fontWeight: weight.bold,
                  margin: 0,
                  color: 'var(--text-strong)',
                }}
              >
                {s.title}
              </h3>
              <p style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--text-muted)', margin: 0 }}>
                {s.copy}
              </p>
            </Card>
          ))}
        </div>
      </Section>

      {/* ── Ownership ── */}
      <Section
        dark
        className="relay-split"
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'center' }}
      >
        <div>
          <Eyebrow>Driver-owned</Eyebrow>
          <H2 style={{ color: 'var(--text-inverse)' }}>
            Every trip earns you a piece of the network.
          </H2>
          <p
            style={{
              fontSize: 17,
              lineHeight: 1.6,
              color: 'var(--neutral-400)',
              marginTop: 18,
              maxWidth: 440,
            }}
          >
            Drivers and riders earn shares by contributing. More shares means a lower fee and a real
            cut of Relay's profit — recorded transparently, governed by the community.
          </p>
          <Button
            variant="primary"
            size="lg"
            style={{ marginTop: 28 }}
            onClick={() => navigate('/about')}
            trailingIcon={<Icon name="arrow-right" size={18} />}
          >
            How ownership works
          </Button>
        </div>
        <div className="relay-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <StatTile
            emphasis
            label="You keep"
            value="90%"
            delta="of every fare"
            deltaTone="neutral"
            icon={<Icon name="wallet" size={15} />}
          />
          <StatTile
            emphasis
            label="Payout"
            value="Instant"
            delta="no weekly holds"
            deltaTone="neutral"
            icon={<Icon name="zap" size={15} />}
          />
          <StatTile
            emphasis
            label="Shares minted"
            value={stats ? stats.sharesMinted.toLocaleString() : '—'}
            delta="across the network"
            icon={<Icon name="pie-chart" size={15} />}
          />
          <StatTile
            emphasis
            label="Paid to drivers"
            value={stats ? formatCents(stats.totalDriverCents) : '—'}
            delta="settled instantly"
            icon={<Icon name="hand-coins" size={15} />}
          />
        </div>
      </Section>

      {/* ── Final CTA ── */}
      <Section style={{ textAlign: 'center' }}>
        <H2 style={{ fontSize: 'clamp(34px, 5vw, 52px)' }}>Ready when you are.</H2>
        <p style={{ fontSize: 18, color: 'var(--text-muted)', marginTop: 14 }}>
          Book your first fair ride in under a minute.
        </p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 30, flexWrap: 'wrap' }}>
          <Button variant="primary" size="lg" onClick={() => navigate('/book')}>
            Book a ride
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigate('/contact')}>
            Talk to us
          </Button>
        </div>
      </Section>
    </>
  );
}

/**
 * The four trust-band figures. Three of them are real numbers pulled from the
 * ledger; the design's static "4.9★" becomes the network's actual average
 * rating. Falls back to the design's copy until the request lands.
 */
function trustBand(stats: NetworkStats | null): Array<[string, string]> {
  return [
    [stats ? `${stats.driverSharePct}%` : '90%', 'Driver take-home'],
    // The cap is a promise, not a measurement — this tile shows the ceiling.
    // (The realised average runs a hair under it, since the fee is floored.)
    [`${FEE_CAP_BPS / 100}%`, 'Our fee, capped'],
    [
      stats && stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)}★` : '4.9★',
      'Avg. driver rating',
    ],
    [
      stats ? stats.totalTrips.toLocaleString() : '100%',
      stats ? 'Trips on the ledger' : 'Fares on the ledger',
    ],
  ];
}

function useNetworkStats(): NetworkStats | null {
  const [stats, setStats] = useState<NetworkStats | null>(null);
  useEffect(() => {
    let live = true;
    api
      .stats()
      .then((s) => {
        if (live) setStats(s);
      })
      // The hero must render with or without the API. Fall back to the static
      // design figures rather than showing an error on the marketing page.
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  return stats;
}

function TeaserField({ icon, text, muted }: { icon: string; text: string; muted?: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        height: 52,
        padding: '0 16px',
        border: '1.5px solid var(--border-strong)',
        borderRadius: 'var(--radius-md)',
        color: muted ? 'var(--text-muted)' : 'var(--text-strong)',
      }}
    >
      <Icon name={icon} size={18} color={icon === 'map-pin' ? 'var(--accent)' : 'var(--text-body)'} />
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: weight.medium }}>
        {text}
      </span>
    </div>
  );
}
