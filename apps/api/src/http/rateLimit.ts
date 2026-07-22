import type { NextFunction, Request, Response } from 'express';

import { HttpError } from './errors.js';

/**
 * A small fixed-window limiter, in memory.
 *
 * Enough to stop a form being hammered from one browser. A multi-instance
 * deployment needs a shared store (Redis) — this is deliberately the simple
 * version, and it is marked so nobody mistakes it for the real thing.
 */
interface Bucket {
  count: number;
  resetAt: number;
}

export function rateLimit(opts: { windowMs: number; max: number; message?: string }) {
  const buckets = new Map<string, Bucket>();

  // Drop expired buckets periodically so the map cannot grow without bound.
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  }, opts.windowMs);
  sweep.unref();

  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip ?? 'unknown';
    const now = Date.now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + opts.windowMs });
      next();
      return;
    }

    bucket.count += 1;
    if (bucket.count > opts.max) {
      res.setHeader('Retry-After', Math.ceil((bucket.resetAt - now) / 1000));
      next(
        new HttpError(
          'rate_limited',
          opts.message ?? 'Too many requests. Please wait a moment and try again.',
        ),
      );
      return;
    }

    next();
  };
}
