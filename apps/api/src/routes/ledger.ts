import { Router } from 'express';
import { z } from 'zod';

import type { LedgerEntry, NetworkStats } from '@relay/shared';

import { asyncRoute } from '../http/errors.js';
import { query } from '../db/pool.js';

export const ledgerRouter: Router = Router();

const listQuery = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

/**
 * The public ledger. No authentication — that is the entire point. If the fee
 * split had to be taken on trust it would not be a ledger, it would be a claim.
 */
ledgerRouter.get(
  '/',
  asyncRoute(async (req, res) => {
    const { limit, offset } = listQuery.parse(req.query);

    const { rows } = await query<{
      id: string;
      reference: string | null;
      kind: LedgerEntry['kind'];
      amount_cents: number;
      units: number | null;
      memo: string;
      created_at: Date;
    }>(
      `SELECT l.id, b.reference, l.kind, l.amount_cents, l.units, l.memo, l.created_at
         FROM ledger_entries l
         LEFT JOIN bookings b ON b.id = l.booking_id
        ORDER BY l.created_at DESC, l.id
        LIMIT $1 OFFSET $2`,
      [limit, offset],
    );

    const entries: LedgerEntry[] = rows.map((r) => ({
      id: r.id,
      bookingReference: r.reference ?? '—',
      kind: r.kind,
      amountCents: r.amount_cents,
      units: r.units,
      memo: r.memo,
      createdAt: r.created_at.toISOString(),
    }));

    res.json({ entries, limit, offset });
  }),
);

/** Network-wide totals — the numbers behind the marketing site's trust band. */
ledgerRouter.get(
  '/stats',
  asyncRoute(async (_req, res) => {
    const { rows } = await query<{
      total_trips: string;
      total_fares: number | null;
      total_driver: number | null;
      total_fee: number | null;
    }>(
      // sum() over BIGINT returns NUMERIC, which node-postgres hands back as a
      // string. Cast back to BIGINT so the INT8 parser turns these into numbers.
      `SELECT count(*)::text AS total_trips,
              coalesce(sum(fare_cents), 0)::bigint   AS total_fares,
              coalesce(sum(driver_cents), 0)::bigint AS total_driver,
              coalesce(sum(fee_cents), 0)::bigint    AS total_fee
         FROM bookings
        WHERE status = 'completed'`,
    );

    const sharesRes = await query<{ minted: number | null }>(
      `SELECT coalesce(sum(units), 0)::bigint AS minted
         FROM ledger_entries WHERE kind = 'shares_minted'`,
    );
    const ratingRes = await query<{ avg: string | null }>(
      `SELECT CASE WHEN sum(rating_count) > 0
                   THEN (sum(rating_sum)::numeric / sum(rating_count))
              END AS avg
         FROM driver_profiles`,
    );

    const r = rows[0];
    const totalFares = r?.total_fares ?? 0;
    const totalDriver = r?.total_driver ?? 0;
    const totalFee = r?.total_fee ?? 0;

    const stats: NetworkStats = {
      totalTrips: Number.parseInt(r?.total_trips ?? '0', 10),
      totalFaresCents: totalFares,
      totalDriverCents: totalDriver,
      totalFeeCents: totalFee,
      effectiveFeeBps: totalFares > 0 ? Math.round((totalFee / totalFares) * 10_000) : 0,
      driverSharePct: totalFares > 0 ? Math.round((totalDriver / totalFares) * 100) : 90,
      averageRating: ratingRes.rows[0]?.avg
        ? Math.round(Number.parseFloat(ratingRes.rows[0].avg) * 100) / 100
        : 0,
      sharesMinted: sharesRes.rows[0]?.minted ?? 0,
    };

    res.json(stats);
  }),
);
