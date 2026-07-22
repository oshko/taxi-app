import pg from 'pg';

import { env, isProd, isServerless } from '../env.js';

const { Pool, types } = pg;

// node-postgres hands back NUMERIC as a string to avoid float precision loss.
// Relay stores money as BIGINT cents, and those come back as strings too — for
// cent-scale values that is always inside Number.MAX_SAFE_INTEGER, so parse them.
types.setTypeParser(types.builtins.INT8, (v: string) => Number.parseInt(v, 10));

/**
 * Pool size.
 *
 * On a long-lived server there is exactly one process, so a roomy pool is free.
 * As a Vercel Function there may be many concurrent instances, each with its
 * own pool — 10 apiece would exhaust the database's connection limit under load.
 * Keep it small there and let the provider's own pooler (Neon's `-pooler` host)
 * do the fan-in. Fluid Compute reuses instances, so these stay warm.
 */
const MAX_CONNECTIONS = isServerless ? 3 : 10;

/**
 * TLS.
 *
 * If the connection string already says what it wants (`?sslmode=require`, as
 * Neon and Supabase hand out), trust it — node-postgres parses that itself, and
 * overriding it here would break anyone who deliberately set `sslmode=disable`.
 * Otherwise turn TLS on in production, without chain verification, since
 * managed providers present roots Node does not bundle.
 */
const urlDeclaresSsl = /[?&]sslmode=/.test(env.DATABASE_URL);
const ssl = urlDeclaresSsl ? undefined : isProd ? { rejectUnauthorized: false } : undefined;

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: MAX_CONNECTIONS,
  idleTimeoutMillis: isServerless ? 10_000 : 30_000,
  connectionTimeoutMillis: 5_000,
  ...(ssl ? { ssl } : {}),
});

pool.on('error', (err) => {
  console.error('[db] idle client error', err);
});

export type Sql = typeof pool;

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params: readonly unknown[] = [],
): Promise<pg.QueryResult<T>> {
  return pool.query<T>(text, params as unknown[]);
}

/** Run a set of statements in one transaction, rolling back on any throw. */
export async function transaction<T>(fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function closePool(): Promise<void> {
  await pool.end();
}
