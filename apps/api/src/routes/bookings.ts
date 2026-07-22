import { Router } from 'express';

import {
  FEE_CAP_BPS,
  SERVICE_TIERS,
  bookingSchema,
  quote,
  quoteQuerySchema,
  type QuoteResponse,
  type ServiceTierId,
} from '@relay/shared';

import { asyncRoute, badRequest, notFound } from '../http/errors.js';
import { optionalAuth, requireAuth } from '../http/auth.js';
import { resolveTrip } from '../services/geocode.js';
import {
  createBooking,
  listBookingsForRider,
  findBookingByReference,
  toBookingSummary,
} from '../services/bookings.js';
import { feeBpsFor } from '../services/users.js';

export const bookingsRouter: Router = Router();

/**
 * Live quote for a pickup/destination pair.
 *
 * The booking form calls this as the rider types so the fare summary reflects
 * the real route rather than a flat per-service price.
 */
bookingsRouter.get(
  '/quote',
  optionalAuth,
  asyncRoute(async (req, res) => {
    const parsed = quoteQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw badRequest(
        { pickup: 'Enter a pickup and destination.' },
        'A quote needs a service, pickup and destination.',
      );
    }

    const { service, pickup: pickupQuery, dropoff: dropoffQuery } = parsed.data;
    const { pickup, dropoff, route } = await resolveTrip(pickupQuery, dropoffQuery);

    const feeBps = req.user ? feeBpsFor(req.user.shares) : FEE_CAP_BPS;
    const priced = quote({
      tier: service,
      distanceKm: route.distanceKm,
      durationMin: route.durationMin,
      feeBps,
    });

    const body: QuoteResponse = {
      service,
      serviceName: SERVICE_TIERS[service].name,
      pickup,
      dropoff,
      distanceKm: priced.distanceKm,
      durationMin: priced.durationMin,
      routed: route.routed,
      fareCents: priced.fareCents,
      feeCents: priced.feeCents,
      driverCents: priced.driverCents,
      feeBps: priced.feeBps,
      incumbentDriverCents: priced.incumbentDriverCents,
    };
    res.json(body);
  }),
);

/**
 * Book a ride.
 *
 * Guests may book — the marketing site's form does not require an account. A
 * signed-in rider gets their ownership fee discount applied automatically.
 */
bookingsRouter.post(
  '/',
  optionalAuth,
  asyncRoute(async (req, res) => {
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '_');
        if (!(key in fields)) fields[key] = issue.message;
      }
      throw badRequest(fields);
    }

    const f = parsed.data;

    // `datetime-local` semantics: the rider means their own wall clock. Parsing
    // "2026-08-01T09:30" without a zone gives server-local time, which is what
    // a same-city dispatch wants. A multi-region deployment would carry the
    // rider's IANA zone on the request instead.
    const scheduledAt = new Date(`${f.date}T${f.time.length === 5 ? `${f.time}:00` : f.time}`);
    if (Number.isNaN(scheduledAt.getTime())) {
      throw badRequest({ date: 'That date and time did not parse.' });
    }

    const { pickup, dropoff, route } = await resolveTrip(f.pickup, f.dropoff);

    const booking = await createBooking({
      riderId: req.user?.id ?? null,
      service: f.service as ServiceTierId,
      contactName: f.name,
      contactPhone: f.phone,
      pickup,
      dropoff,
      scheduledAt,
      passengers: f.passengers,
      notes: f.notes,
      distanceKm: route.distanceKm,
      durationMin: route.durationMin,
      routed: route.routed,
      feeBps: req.user ? feeBpsFor(req.user.shares) : FEE_CAP_BPS,
    });

    res.status(201).json(toBookingSummary(booking));
  }),
);

/**
 * Look up a booking by its reference code. Public: a guest who booked without
 * an account still needs to be able to pull up their receipt.
 */
bookingsRouter.get(
  '/:reference',
  asyncRoute(async (req, res) => {
    const booking = await findBookingByReference(String(req.params.reference));
    if (!booking) throw notFound('No booking with that reference.');
    res.json(toBookingSummary(booking));
  }),
);

/** The signed-in rider's own trip history. */
bookingsRouter.get(
  '/',
  requireAuth,
  asyncRoute(async (req, res) => {
    const rows = await listBookingsForRider(req.user!.id);
    res.json({ bookings: rows.map(toBookingSummary) });
  }),
);
