import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import type { ApiError } from '@relay/shared';
import { toFieldErrors } from '@relay/shared';

import { isProd } from '../env.js';

type Code = ApiError['error']['code'];

const STATUS: Record<Code, number> = {
  validation_failed: 422,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  rate_limited: 429,
  geocode_failed: 502,
  internal: 500,
};

export class HttpError extends Error {
  readonly code: Code;
  readonly fields?: Record<string, string>;

  constructor(code: Code, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = 'HttpError';
    this.code = code;
    this.fields = fields;
  }

  get status(): number {
    return STATUS[this.code];
  }
}

export const badRequest = (fields: Record<string, string>, message = 'Please check the form.') =>
  new HttpError('validation_failed', message, fields);
export const unauthorized = (message = 'Sign in to continue.') =>
  new HttpError('unauthorized', message);
export const forbidden = (message = 'You do not have access to that.') =>
  new HttpError('forbidden', message);
export const notFound = (message = 'Not found.') => new HttpError('not_found', message);
export const conflict = (message: string) => new HttpError('conflict', message);

/** 404 handler for unmatched routes. */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: { code: 'not_found', message: `No route for ${req.method} ${req.path}` },
  } satisfies ApiError);
}

/** Terminal error handler. Must keep all four params for Express to use it. */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({
      error: { code: err.code, message: err.message, ...(err.fields ? { fields: err.fields } : {}) },
    } satisfies ApiError);
    return;
  }

  if (err instanceof ZodError) {
    res.status(422).json({
      error: {
        code: 'validation_failed',
        message: 'Please check the form.',
        fields: toFieldErrors(err),
      },
    } satisfies ApiError);
    return;
  }

  // Anything reaching here is a bug. Log it in full, tell the client nothing.
  console.error('[api] unhandled error:', err);
  res.status(500).json({
    error: {
      code: 'internal',
      message: isProd
        ? 'Something went wrong on our end.'
        : err instanceof Error
          ? err.message
          : String(err),
    },
  } satisfies ApiError);
}

/**
 * Wrap an async handler so a rejected promise reaches the error handler.
 * Express 4 does not do this itself.
 */
export function asyncRoute<Req extends Request, Res extends Response>(
  handler: (req: Req, res: Res, next: NextFunction) => Promise<unknown>,
) {
  return (req: Req, res: Res, next: NextFunction): void => {
    handler(req, res, next).catch(next);
  };
}
