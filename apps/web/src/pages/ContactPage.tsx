import { useState, type FormEvent } from 'react';

import { Button, Card, Input, weight } from '@relay/design-system';
import { contactSchema, validate, type FieldErrors } from '@relay/shared';

import { Icon } from '../components/Icon';
import { PageHead, Section } from '../components/layout';
import { ApiRequestError, api } from '../api/client';

const DETAILS = [
  { icon: 'mail', label: 'Email', value: 'hello@relay.xyz' },
  { icon: 'phone', label: 'Phone', value: '+1 (555) 012-3456' },
  { icon: 'map-pin', label: 'Office', value: '500 Market St, San Francisco' },
  { icon: 'clock', label: 'Support', value: '24/7 for active trips' },
];

const EMPTY = { name: '', email: '', message: '' };

export function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();

    // Same schema the API validates against — one set of rules, two checks.
    const result = validate(contactSchema, form);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSending(true);
    try {
      await api.contact(result.data);
      setSent(true);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setErrors(
          Object.keys(err.fields).length > 0 ? err.fields : { message: err.message },
        );
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <PageHead
        eyebrow="Contact"
        title="Talk to us."
        sub="Questions about a ride, driving, or ownership? We reply within a day."
      />
      <Section
        className="relay-split"
        style={{
          paddingTop: 24,
          display: 'grid',
          gridTemplateColumns: '0.8fr 1.2fr',
          gap: 56,
          alignItems: 'start',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {DETAILS.map((d) => (
            <div key={d.label} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 46,
                  height: 46,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--surface-sunken)',
                  color: 'var(--accent)',
                  flexShrink: 0,
                }}
              >
                <Icon name={d.icon} size={20} />
              </span>
              <div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{d.label}</div>
                <div
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 16,
                    fontWeight: weight.semibold,
                    color: 'var(--text-strong)',
                  }}
                >
                  {d.value}
                </div>
              </div>
            </div>
          ))}
        </div>

        <Card elevation="raised" padding="lg">
          {sent ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'var(--money-bg)',
                  color: 'var(--money)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}
              >
                <Icon name="check" size={30} strokeWidth={2.6} />
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 24,
                  fontWeight: weight.bold,
                  margin: 0,
                  color: 'var(--text-strong)',
                }}
              >
                Message sent
              </h3>
              <p style={{ fontSize: 15, color: 'var(--text-muted)', marginTop: 8 }}>
                Thanks, {form.name.trim().split(' ')[0]}. We'll be in touch shortly.
              </p>
              <Button
                variant="secondary"
                size="md"
                style={{ marginTop: 20 }}
                onClick={() => {
                  setSent(false);
                  setForm(EMPTY);
                  setErrors({});
                }}
              >
                Send another
              </Button>
            </div>
          ) : (
            <form
              onSubmit={submit}
              noValidate
              style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >
              <Input
                label="Your name"
                placeholder="Jordan Lee"
                value={form.name}
                error={errors.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <Input
                label="Email"
                type="email"
                placeholder="you@email.com"
                value={form.email}
                error={errors.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: weight.semibold, color: 'var(--text-body)' }}>
                  Message
                </span>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can we help?"
                  rows={4}
                  aria-invalid={Boolean(errors.message) || undefined}
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 15,
                    padding: '12px 16px',
                    border: `1.5px solid ${errors.message ? 'var(--danger)' : 'var(--border-strong)'}`,
                    borderRadius: 'var(--radius-md)',
                    resize: 'vertical',
                    color: 'var(--text-strong)',
                    background: 'var(--surface-card)',
                    outline: 'none',
                  }}
                />
                {errors.message && (
                  <span role="alert" style={{ fontSize: 12, color: 'var(--danger)' }}>
                    {errors.message}
                  </span>
                )}
              </label>
              <Button variant="primary" size="lg" type="submit" fullWidth loading={sending}>
                Send message
              </Button>
            </form>
          )}
        </Card>
      </Section>
    </>
  );
}
