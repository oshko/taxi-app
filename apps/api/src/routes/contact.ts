import { Router } from 'express';

import { contactSchema } from '@relay/shared';

import { asyncRoute, badRequest } from '../http/errors.js';
import { query } from '../db/pool.js';

export const contactRouter: Router = Router();

contactRouter.post(
  '/',
  asyncRoute(async (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '_');
        if (!(key in fields)) fields[key] = issue.message;
      }
      throw badRequest(fields);
    }

    const { name, email, message } = parsed.data;
    const { rows } = await query<{ id: string; created_at: Date }>(
      `INSERT INTO contact_messages (name, email, message)
       VALUES ($1, $2, $3)
       RETURNING id, created_at`,
      [name, email, message],
    );

    res.status(201).json({ id: rows[0]?.id, receivedAt: rows[0]?.created_at.toISOString() });
  }),
);
