import { Router } from 'express';

import { loginSchema, signupSchema, type AuthResponse } from '@relay/shared';

import { asyncRoute, badRequest, conflict, unauthorized } from '../http/errors.js';
import { requireAuth } from '../http/auth.js';
import {
  createUser,
  findUserByEmail,
  signToken,
  toPublicUser,
  verifyPassword,
} from '../services/users.js';

export const authRouter: Router = Router();

authRouter.post(
  '/signup',
  asyncRoute(async (req, res) => {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '_');
        if (!(key in fields)) fields[key] = issue.message;
      }
      throw badRequest(fields);
    }

    const { email, password, fullName, phone, role } = parsed.data;

    if (await findUserByEmail(email)) {
      throw conflict('An account with that email already exists.');
    }

    const user = await createUser({
      email,
      password,
      fullName,
      phone: phone ?? null,
      role,
    });

    const body: AuthResponse = { token: signToken(user), user: toPublicUser(user) };
    res.status(201).json(body);
  }),
);

authRouter.post(
  '/login',
  asyncRoute(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) throw badRequest({ email: 'Enter your email and password.' });

    const { email, password } = parsed.data;
    const user = await findUserByEmail(email);

    // Same message and roughly the same work either way, so the response does
    // not reveal whether an account exists.
    if (!user) {
      await verifyPassword(password, '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv');
      throw unauthorized('That email and password do not match.');
    }
    if (!(await verifyPassword(password, user.password_hash))) {
      throw unauthorized('That email and password do not match.');
    }

    const body: AuthResponse = { token: signToken(user), user: toPublicUser(user) };
    res.json(body);
  }),
);

authRouter.get(
  '/me',
  requireAuth,
  asyncRoute(async (req, res) => {
    res.json({ user: toPublicUser(req.user!) });
  }),
);
