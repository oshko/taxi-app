import type { NextFunction, Request, Response } from 'express';

import { unauthorized } from './errors.js';
import { findUserById, verifyToken, type UserRow } from '../services/users.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: UserRow;
    }
  }
}

function bearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

/**
 * Attach req.user when a valid token is present. Does NOT reject anonymous
 * requests — the marketing site books rides without an account, and a signed-in
 * rider simply gets their ownership fee discount applied.
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = bearerToken(req);
  if (!token) return next();

  const payload = verifyToken(token);
  if (!payload) return next();

  findUserById(payload.sub)
    .then((user) => {
      if (user) req.user = user;
      next();
    })
    .catch(next);
}

/** Reject anything without a valid token. */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = bearerToken(req);
  if (!token) return next(unauthorized());

  const payload = verifyToken(token);
  if (!payload) return next(unauthorized('Your session has expired. Sign in again.'));

  findUserById(payload.sub)
    .then((user) => {
      if (!user) return next(unauthorized());
      req.user = user;
      next();
    })
    .catch(next);
}
