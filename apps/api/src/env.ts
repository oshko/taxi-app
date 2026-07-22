import { fileURLToPath } from 'node:url';
import path from 'node:path';

import dotenv from 'dotenv';
import { z } from 'zod';

// The .env lives at the repo root so every workspace reads one file.
const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../../..');
dotenv.config({ path: path.join(repoRoot, '.env') });

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required — see .env.example'),
  JWT_SECRET: z.string().min(1, 'JWT_SECRET is required — see .env.example'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  WEB_ORIGIN: z.string().default('http://localhost:5173'),
  GEO_PROVIDER: z.enum(['nominatim', 'mapbox', 'local']).default('nominatim'),
  MAPBOX_TOKEN: z.string().optional(),
  GEO_USER_AGENT: z.string().default('RelayDev/0.1 (dev@relay.local)'),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
});

/**
 * Bail out on bad configuration.
 *
 * This throws rather than calling process.exit: on Vercel this module is
 * evaluated inside a Function, where exiting kills the invocation with an
 * opaque FUNCTION_INVOCATION_FAILED and no reason in the logs. A thrown Error
 * shows the actual message in the runtime log, and still stops the CLI scripts.
 */
function fail(message: string): never {
  console.error(`\n${message}\n`);
  throw new Error(message);
}

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  · ${i.path.join('.')}: ${i.message}`).join('\n');
  fail(
    `Relay API cannot start — environment is invalid:\n${issues}\n\n` +
      'Locally: copy .env.example to .env and fill it in.\n' +
      'On Vercel: set these in Project Settings → Environment Variables.',
  );
}

export const env = parsed.data;

export const isProd = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';

/** True when running as a Vercel Function rather than a long-lived server. */
export const isServerless = Boolean(process.env.VERCEL);

// A Mapbox provider with no token would fail on every request. Fail loudly at
// boot instead of silently on the first booking.
if (env.GEO_PROVIDER === 'mapbox' && !env.MAPBOX_TOKEN) {
  fail('GEO_PROVIDER=mapbox but MAPBOX_TOKEN is empty. Set the token or use nominatim.');
}

if (isProd && env.JWT_SECRET === 'dev-only-change-me') {
  fail('Refusing to start in production with the example JWT_SECRET.');
}

export const REPO_ROOT = repoRoot;
