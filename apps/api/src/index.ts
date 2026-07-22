import { createApp } from './app.js';
import { env } from './env.js';
import { closePool, pool } from './db/pool.js';

async function main(): Promise<void> {
  // Fail fast and legibly if Postgres is not reachable, rather than serving a
  // healthy-looking API that 500s on the first booking.
  try {
    await pool.query('SELECT 1');
  } catch (err) {
    console.error('\nRelay API cannot reach Postgres at DATABASE_URL.');
    console.error('Is it running? Try:  npm run db:migrate\n');
    console.error(err);
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`\n  Relay API  →  http://localhost:${env.PORT}/api`);
    console.log(`  geocoding  →  ${env.GEO_PROVIDER}`);
    console.log(`  cors from  →  ${env.WEB_ORIGIN}\n`);
  });

  const shutdown = (signal: string) => {
    console.log(`\n[api] ${signal} — shutting down`);
    server.close(() => {
      void closePool().then(() => process.exit(0));
    });
    // Do not hang forever on a stuck connection.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

void main();
