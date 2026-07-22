import { closePool, pool } from './pool.js';
import { env } from '../env.js';
import { migrate } from './migrate.js';

/**
 * Drop everything and rebuild from migrations. Development convenience only —
 * refuses to run against a production environment.
 */
async function reset(): Promise<void> {
  if (env.NODE_ENV === 'production') {
    console.error('Refusing to reset the database in production.');
    process.exit(1);
  }

  console.log(`[reset] dropping public schema on ${redact(env.DATABASE_URL)}`);
  await pool.query('DROP SCHEMA public CASCADE');
  await pool.query('CREATE SCHEMA public');
  await migrate();
  console.log('[reset] done — run `npm run db:seed` to load demo data');
}

function redact(url: string): string {
  return url.replace(/\/\/[^@]*@/, '//***@');
}

reset()
  .then(() => closePool())
  .catch((err: unknown) => {
    console.error(err);
    void closePool().finally(() => process.exit(1));
  });
