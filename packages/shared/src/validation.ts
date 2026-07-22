import { z } from 'zod';
import { BOOKABLE_TIER_IDS, type ServiceTierId } from './services.js';

/**
 * One source of truth for form rules. The booking form in the web app and the
 * POST /api/bookings handler validate against exactly these schemas, so a
 * client-side bypass cannot produce a booking the UI would have rejected.
 *
 * The rules and the copy are lifted from the design handoff verbatim — the
 * error strings are part of the spec, not placeholders.
 */

/** Matches the handoff: optional +, then digits/space/parens/hyphen, 7+ chars. */
export const PHONE_RE = /^[+]?[\d\s()-]{7,}$/;
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const trimmed = (s: unknown) => (typeof s === 'string' ? s.trim() : s);

export const PASSENGER_OPTIONS = ['1', '2', '3', '4+'] as const;
export type PassengerOption = (typeof PASSENGER_OPTIONS)[number];

/** '4+' means "four or more" — stored as 4 with the original label kept. */
export function passengerCount(option: PassengerOption): number {
  return option === '4+' ? 4 : Number(option);
}

export const bookingSchema = z
  .object({
    service: z
      .string()
      .refine((v): v is ServiceTierId => (BOOKABLE_TIER_IDS as string[]).includes(v), {
        message: 'Pick a service.',
      }),
    name: z
      .preprocess(trimmed, z.string())
      .refine((v) => v.length > 0, { message: 'Please enter your full name.' })
      .refine((v) => v.length === 0 || v.length >= 2, { message: 'Name looks too short.' }),
    phone: z
      .preprocess(trimmed, z.string())
      .refine((v) => v.length > 0, { message: 'A phone number is required.' })
      .refine((v) => v.length === 0 || PHONE_RE.test(v), { message: 'Enter a valid phone number.' }),
    pickup: z
      .preprocess(trimmed, z.string())
      .refine((v) => v.length > 0, { message: 'Where should we pick you up?' }),
    dropoff: z
      .preprocess(trimmed, z.string())
      .refine((v) => v.length > 0, { message: 'Where are you going?' }),
    date: z
      .string()
      .refine((v) => v.length > 0, { message: 'Pick a date.' })
      .refine((v) => v.length === 0 || /^\d{4}-\d{2}-\d{2}$/.test(v), {
        message: 'Use the date picker.',
      }),
    time: z
      .string()
      .refine((v) => v.length > 0, { message: 'Pick a time.' })
      .refine((v) => v.length === 0 || /^\d{2}:\d{2}(:\d{2})?$/.test(v), {
        message: 'Use the time picker.',
      }),
    passengers: z.enum(PASSENGER_OPTIONS),
    notes: z.string().max(500).optional(),
  })
  .superRefine((val, ctx) => {
    // Cross-field: a trip has to actually go somewhere.
    if (
      val.dropoff.length > 0 &&
      val.pickup.length > 0 &&
      val.dropoff.toLowerCase() === val.pickup.toLowerCase()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dropoff'],
        message: 'Destination must differ from pickup.',
      });
    }
  });

export type BookingInput = z.input<typeof bookingSchema>;
export type BookingFields = z.output<typeof bookingSchema>;

export const contactSchema = z.object({
  name: z
    .preprocess(trimmed, z.string())
    .refine((v) => v.length > 0, { message: 'Please enter your name.' }),
  email: z
    .preprocess(trimmed, z.string())
    .refine((v) => EMAIL_RE.test(String(v)), { message: 'Enter a valid email address.' }),
  message: z
    .preprocess(trimmed, z.string())
    .refine((v) => v.length >= 10, { message: 'Tell us a little more (10+ characters).' }),
});

export type ContactInput = z.input<typeof contactSchema>;

export const signupSchema = z.object({
  email: z
    .preprocess(trimmed, z.string())
    .refine((v) => EMAIL_RE.test(String(v)), { message: 'Enter a valid email address.' }),
  password: z.string().min(8, { message: 'Use at least 8 characters.' }),
  fullName: z
    .preprocess(trimmed, z.string())
    .refine((v) => v.length >= 2, { message: 'Please enter your full name.' }),
  phone: z
    .preprocess(trimmed, z.string().optional())
    .refine((v) => !v || PHONE_RE.test(String(v)), { message: 'Enter a valid phone number.' })
    .optional(),
  role: z.enum(['rider', 'driver']).default('rider'),
});

export const loginSchema = z.object({
  email: z.preprocess(trimmed, z.string()).refine((v) => String(v).length > 0, {
    message: 'Enter your email.',
  }),
  password: z.string().min(1, { message: 'Enter your password.' }),
});

export const quoteQuerySchema = z.object({
  service: z
    .string()
    .refine((v): v is ServiceTierId => (BOOKABLE_TIER_IDS as string[]).includes(v)),
  pickup: z.string().min(1),
  dropoff: z.string().min(1),
});

/** A `{ field: message }` map — the shape every form in the app renders from. */
export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

/**
 * Flatten a ZodError into one message per field, keeping the FIRST issue for
 * each. Order matters: the schemas list "is it present?" before "is it valid?",
 * so an empty field reports "required" rather than "malformed".
 */
export function toFieldErrors<T extends string = string>(error: z.ZodError): FieldErrors<T> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '_');
    if (!(key in out)) out[key] = issue.message;
  }
  return out as FieldErrors<T>;
}

/** Validate without throwing; returns the parsed value or a field-error map. */
export function validate<S extends z.ZodTypeAny>(
  schema: S,
  input: unknown,
): { ok: true; data: z.output<S> } | { ok: false; errors: FieldErrors } {
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };
  return { ok: false, errors: toFieldErrors(result.error) };
}
