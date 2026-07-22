import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { Badge, Button, Card, FareSplit, Input, SegmentedControl, Tag, weight } from '@relay/design-system';
import {
  BOOKABLE_TIER_IDS,
  PASSENGER_OPTIONS,
  SERVICE_TIERS,
  bookingSchema,
  formatCents,
  referenceQuote,
  validate,
  type BookingSummary,
  type FieldErrors,
  type PassengerOption,
  type QuoteResponse,
  type ServiceTierId,
} from '@relay/shared';

import { Icon } from '../components/Icon';
import { FieldLabel, PageHead, Section } from '../components/layout';
import { ApiRequestError, api } from '../api/client';

type Field = 'name' | 'phone' | 'pickup' | 'dropoff' | 'date' | 'time';

const EMPTY = {
  name: '',
  phone: '',
  pickup: '',
  dropoff: '',
  date: '',
  time: '',
  passengers: '1' as PassengerOption,
};

const SERVICE_OPTIONS = BOOKABLE_TIER_IDS.map((id) => ({
  value: id,
  label: SERVICE_TIERS[id].name,
}));

function isBookableTier(v: string | null): v is ServiceTierId {
  return v !== null && (BOOKABLE_TIER_IDS as string[]).includes(v);
}

export function BookingPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const preselected = params.get('service');
  const [service, setService] = useState<ServiceTierId>(
    isBookableTier(preselected) ? preselected : 'relay_x',
  );
  const [fields, setFields] = useState(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [booked, setBooked] = useState<BookingSummary | null>(null);

  const liveQuote = useLiveQuote(service, fields.pickup, fields.dropoff);

  const runValidation = (next: typeof fields, svc: ServiceTierId): FieldErrors => {
    const result = validate(bookingSchema, { ...next, service: svc });
    return result.ok ? {} : result.errors;
  };

  const set = <K extends keyof typeof fields>(key: K, value: (typeof fields)[K]) => {
    const next = { ...fields, [key]: value };
    setFields(next);
    // Once a field has been touched — or the form has been submitted once —
    // keep its error live as the rider types, so a fix clears immediately.
    if (touched[key as Field] || Object.keys(errors).length > 0) {
      setErrors(runValidation(next, service));
    }
  };

  const blur = (key: Field) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(runValidation(fields, service));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const found = runValidation(fields, service);
    setErrors(found);
    setTouched({ name: true, phone: true, pickup: true, dropoff: true, date: true, time: true });

    if (Object.keys(found).length > 0) {
      // Move focus to the first problem so keyboard and screen-reader users
      // are not left guessing what failed.
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const summary = await api.book({ ...fields, service });
      setBooked(summary);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (Object.keys(err.fields).length > 0) {
          setErrors(err.fields);
          setTouched({ name: true, phone: true, pickup: true, dropoff: true, date: true, time: true });
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const errorFor = (key: Field) => (touched[key] ? errors[key] : undefined);

  if (booked) {
    return (
      <Confirmation
        booking={booked}
        onBookAnother={() => {
          setBooked(null);
          setFields(EMPTY);
          setErrors({});
          setTouched({});
          setFormError(null);
        }}
        onHome={() => navigate('/')}
      />
    );
  }

  return (
    <>
      <PageHead
        eyebrow="Book a ride"
        title="Where can we take you?"
        sub="Fill in your trip and see the fair-fare split before you confirm. Fields marked with an error need a quick fix."
      />
      <Section
        className="relay-split"
        style={{
          paddingTop: 24,
          display: 'grid',
          gridTemplateColumns: '1.4fr 0.9fr',
          gap: 40,
          alignItems: 'start',
        }}
      >
        <Card elevation="raised" padding="lg">
          <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <FieldLabel>Service</FieldLabel>
              <SegmentedControl
                label="Service"
                options={SERVICE_OPTIONS}
                value={service}
                onChange={(v) => {
                  setService(v);
                  if (Object.keys(errors).length > 0) setErrors(runValidation(fields, v));
                }}
              />
            </div>

            <div className="relay-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Input
                label="Full name"
                placeholder="Jordan Lee"
                autoComplete="name"
                value={fields.name}
                error={errorFor('name')}
                leading={<Icon name="user" size={16} />}
                onChange={(e) => set('name', e.target.value)}
                onBlur={() => blur('name')}
              />
              <Input
                label="Phone number"
                type="tel"
                placeholder="(555) 012-3456"
                autoComplete="tel"
                value={fields.phone}
                error={errorFor('phone')}
                leading={<Icon name="phone" size={16} />}
                onChange={(e) => set('phone', e.target.value)}
                onBlur={() => blur('phone')}
              />
            </div>

            <Input
              label="Pickup location"
              placeholder="123 Main St"
              value={fields.pickup}
              error={errorFor('pickup')}
              leading={<Icon name="circle-dot" size={16} />}
              onChange={(e) => set('pickup', e.target.value)}
              onBlur={() => blur('pickup')}
            />
            <Input
              label="Destination"
              placeholder="SFO Airport, Terminal 2"
              value={fields.dropoff}
              error={errorFor('dropoff')}
              leading={<Icon name="map-pin" size={16} color="var(--accent)" />}
              onChange={(e) => set('dropoff', e.target.value)}
              onBlur={() => blur('dropoff')}
            />

            <div className="relay-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Input
                label="Date"
                type="date"
                value={fields.date}
                error={errorFor('date')}
                onChange={(e) => set('date', e.target.value)}
                onBlur={() => blur('date')}
              />
              <Input
                label="Time"
                type="time"
                value={fields.time}
                error={errorFor('time')}
                onChange={(e) => set('time', e.target.value)}
                onBlur={() => blur('time')}
              />
            </div>

            <div>
              <FieldLabel id="passengers-label">Passengers</FieldLabel>
              <div role="radiogroup" aria-labelledby="passengers-label" style={{ display: 'flex', gap: 8 }}>
                {PASSENGER_OPTIONS.map((p) => (
                  <Tag
                    key={p}
                    role="radio"
                    selected={fields.passengers === p}
                    onClick={() => set('passengers', p)}
                  >
                    {p}
                  </Tag>
                ))}
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                style={{
                  background: 'var(--red-50)',
                  color: 'var(--red-600)',
                  border: '1px solid var(--red-100)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 14px',
                  fontSize: 14,
                }}
              >
                {formError}
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              type="submit"
              fullWidth
              loading={submitting}
              trailingIcon={<Icon name="arrow-right" size={18} />}
            >
              Confirm booking
            </Button>
          </form>
        </Card>

        <div
          className="relay-sticky"
          style={{ position: 'sticky', top: 96, display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <FareSummary service={service} quote={liveQuote} />
        </div>
      </Section>
    </>
  );
}

/* ── Live fare summary ──────────────────────────────────────────────────── */

interface LiveQuote {
  state: 'reference' | 'loading' | 'routed';
  fareCents: number;
  feeCents: number;
  driverCents: number;
  feeBps: number;
  incumbentDriverCents: number;
  distanceKm?: number;
  durationMin?: number;
  routed?: boolean;
}

/**
 * Recompute the fare as the rider types.
 *
 * Until both ends of the trip are entered this shows the tier's reference-trip
 * price (the flat number the design prototype used). Once there is a pickup and
 * a destination, the API geocodes and routes them and the summary switches to
 * the real fare for that actual journey.
 */
function useLiveQuote(service: ServiceTierId, pickup: string, dropoff: string): LiveQuote {
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const from = pickup.trim();
  const to = dropoff.trim();
  const routable = from.length > 2 && to.length > 2 && from.toLowerCase() !== to.toLowerCase();

  useEffect(() => {
    abortRef.current?.abort();

    if (!routable) {
      setQuote(null);
      setLoading(false);
      return;
    }

    // Debounce: geocoding on every keystroke would hammer the provider.
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    const timer = setTimeout(() => {
      api
        .quote(service, from, to, controller.signal)
        .then((q) => {
          if (!controller.signal.aborted) setQuote(q);
        })
        .catch(() => {
          // Fall back to the reference price rather than blanking the summary.
          if (!controller.signal.aborted) setQuote(null);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 600);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [service, from, to, routable]);

  return useMemo(() => {
    if (quote && quote.service === service) {
      return {
        state: 'routed',
        fareCents: quote.fareCents,
        feeCents: quote.feeCents,
        driverCents: quote.driverCents,
        feeBps: quote.feeBps,
        incumbentDriverCents: quote.incumbentDriverCents,
        distanceKm: quote.distanceKm,
        durationMin: quote.durationMin,
        routed: quote.routed,
      };
    }

    const ref = referenceQuote(service);
    return {
      state: loading ? 'loading' : 'reference',
      fareCents: ref.fareCents,
      feeCents: ref.feeCents,
      driverCents: ref.driverCents,
      feeBps: ref.feeBps,
      incumbentDriverCents: ref.incumbentDriverCents,
    };
  }, [quote, service, loading]);
}

function FareSummary({ service, quote }: { service: ServiceTierId; quote: LiveQuote }) {
  const tier = SERVICE_TIERS[service];

  return (
    <Card elevation="raised" padding="lg">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 14,
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 20,
            fontWeight: weight.bold,
            color: 'var(--text-strong)',
          }}
        >
          Fare summary
        </span>
        <Badge tone="verified" dot>
          Ledger
        </Badge>
      </div>

      <FareSplit
        fareLabel={`${tier.name} fare`}
        fareCents={quote.fareCents}
        feeCents={quote.feeCents}
        driverCents={quote.driverCents}
        feeBps={quote.feeBps}
      />

      <div
        aria-live="polite"
        style={{
          marginTop: 12,
          fontSize: 12.5,
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-sans)',
          minHeight: 18,
        }}
      >
        {quote.state === 'routed' && quote.distanceKm != null
          ? `${quote.distanceKm.toFixed(1)} km · ${quote.durationMin} min · ${
              quote.routed ? 'live route' : 'estimated route'
            }`
          : quote.state === 'loading'
            ? 'Pricing your route…'
            : 'Typical trip — enter pickup and destination for an exact fare.'}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
          marginTop: 16,
          background: 'var(--surface-sunken)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 14px',
        }}
      >
        <span style={{ flexShrink: 0, marginTop: 1 }}>
          <Icon name="badge-check" size={16} color="var(--verified)" />
        </span>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, lineHeight: 1.5, color: 'var(--text-body)' }}>
          On big apps a driver would keep about {formatCents(quote.incumbentDriverCents)}. On Relay
          they keep {formatCents(quote.driverCents)}.
        </span>
      </div>
    </Card>
  );
}

/* ── Confirmation ───────────────────────────────────────────────────────── */

function Confirmation({
  booking,
  onBookAnother,
  onHome,
}: {
  booking: BookingSummary;
  onBookAnother: () => void;
  onHome: () => void;
}) {
  const when = new Date(booking.scheduledAt);
  const firstName = booking.contactName.trim().split(' ')[0];

  return (
    <Section>
      <Card
        elevation="raised"
        padding="lg"
        style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center', padding: 48 }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: 'var(--money-bg)',
            color: 'var(--money)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}
        >
          <Icon name="check" size={34} strokeWidth={2.6} />
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 32,
            fontWeight: weight.bold,
            letterSpacing: '-0.02em',
            margin: 0,
            color: 'var(--text-strong)',
          }}
        >
          Ride booked!
        </h2>
        <p style={{ fontSize: 16, color: 'var(--text-muted)', marginTop: 10 }}>
          Thanks, {firstName}. Your {booking.serviceName} is scheduled for{' '}
          {when.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} at{' '}
          {when.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}. We've texted
          a confirmation to {booking.contactPhone}.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
          <Badge tone="verified" icon={<Icon name="badge-check" size={13} />}>
            {booking.reference}
          </Badge>
        </div>

        <div
          style={{
            background: 'var(--surface-sunken)',
            borderRadius: 'var(--radius-md)',
            padding: '16px 20px',
            margin: '24px 0',
            textAlign: 'left',
            fontFamily: 'var(--font-mono)',
            fontSize: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              color: 'var(--text-body)',
            }}
          >
            <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {booking.pickup.query}
            </span>
            <Icon name="arrow-right" size={15} color="var(--text-muted)" />
            <span
              style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'right' }}
            >
              {booking.dropoff.query}
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {booking.distanceKm.toFixed(1)} km · {booking.durationMin} min ·{' '}
            {booking.passengersLabel} {booking.passengers === 1 ? 'passenger' : 'passengers'}
          </div>
          <div style={{ height: 1, background: 'var(--border-strong)' }} />
          <FareSplit
            fareCents={booking.fareCents}
            feeCents={booking.feeCents}
            driverCents={booking.driverCents}
            feeBps={booking.feeBps}
            fareLabel="Est. fare"
          />
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button variant="primary" size="lg" onClick={onBookAnother}>
            Book another
          </Button>
          <Button variant="secondary" size="lg" onClick={onHome}>
            Back home
          </Button>
        </div>
      </Card>
    </Section>
  );
}
