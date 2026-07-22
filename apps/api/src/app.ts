import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { VERSION } from '@relay/shared';

import { env, isTest } from './env.js';
import { errorHandler, notFoundHandler } from './http/errors.js';
import { rateLimit } from './http/rateLimit.js';
import { authRouter } from './routes/auth.js';
import { bookingsRouter } from './routes/bookings.js';
import { contactRouter } from './routes/contact.js';
import { ledgerRouter } from './routes/ledger.js';
import { servicesRouter } from './routes/services.js';
import { pool } from './db/pool.js';

export function createApp(): Express {
  const app = express();

  // Behind a proxy in production, req.ip must come from X-Forwarded-For for
  // rate limiting to key on the real client.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(
    cors({
      origin: env.WEB_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '64kb' }));
  if (!isTest) app.use(morgan('dev'));

  // Reports which build is live and whether it can reach Postgres — the first
  // thing to curl after a deploy.
  app.get('/api/health', (_req, res) => {
    pool
      .query('SELECT 1')
      .then(() => res.json({ ok: true, service: 'relay-api', version: VERSION, database: 'up' }))
      .catch(() =>
        res
          .status(503)
          .json({ ok: false, service: 'relay-api', version: VERSION, database: 'down' }),
      );
  });

  app.use('/api/services', servicesRouter);
  app.use('/api/ledger', ledgerRouter);

  // Writes from unauthenticated forms get a tighter budget than reads.
  app.use('/api/auth', rateLimit({ windowMs: 15 * 60_000, max: 40 }), authRouter);
  app.use('/api/contact', rateLimit({ windowMs: 60 * 60_000, max: 10 }), contactRouter);
  app.use('/api/bookings', rateLimit({ windowMs: 60_000, max: 60 }), bookingsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
