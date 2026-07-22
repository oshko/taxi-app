/**
 * Vercel Function entry point.
 *
 * Vercel serves everything under /api from this one function, which is just the
 * same Express app the local dev server runs — see vercel.json for the rewrite.
 *
 * Deliberately plain .mjs importing the COMPILED output rather than TypeScript
 * source: `npm run build` has already produced apps/api/dist, so there is no
 * second TypeScript pipeline (and no ESM ".js"-specifier resolution question)
 * between this file and the code that actually runs.
 *
 * Note there is no app.listen() here. Vercel invokes the exported handler; an
 * Express app IS a (req, res) handler, so it can be exported directly.
 */
import { createApp } from '../apps/api/dist/app.js';

export default createApp();
