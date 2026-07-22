/**
 * The single source of truth for the application version.
 *
 * Every workspace package.json carries the same number, and `npm run version:set`
 * updates them together with this constant. `fare.test.ts` asserts they have not
 * drifted, so a partial bump fails the build rather than shipping a lie.
 *
 * Surfaced at GET /api/health, which is how you confirm which build is actually
 * live after a deploy.
 */
export const VERSION = '0.1.0';
