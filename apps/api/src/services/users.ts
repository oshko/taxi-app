import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import {
  OWNERSHIP_TIERS,
  tierForShares,
  type OwnershipTierId,
  type PublicUser,
} from '@relay/shared';

import { env } from '../env.js';
import { query } from '../db/pool.js';

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  phone: string | null;
  role: 'rider' | 'driver' | 'admin';
  shares: number;
  verified: boolean;
  created_at: Date;
}

const BCRYPT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** The fee rate this user's ownership tier earns them. */
export function feeBpsFor(shares: number): number {
  return OWNERSHIP_TIERS[tierForShares(shares)].feeBps;
}

export function toPublicUser(row: UserRow): PublicUser {
  const tier: OwnershipTierId = tierForShares(row.shares);
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    phone: row.phone,
    role: row.role,
    shares: row.shares,
    ownershipTier: tier,
    feeBps: OWNERSHIP_TIERS[tier].feeBps,
    createdAt: row.created_at.toISOString(),
  };
}

export interface TokenPayload {
  sub: string;
  role: UserRow['role'];
}

export function signToken(user: UserRow): string {
  const payload: TokenPayload = { sub: user.id, role: user.role };
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    issuer: 'relay',
  });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { issuer: 'relay' });
    if (typeof decoded === 'string' || !decoded.sub) return null;
    return { sub: String(decoded.sub), role: (decoded as TokenPayload).role };
  } catch {
    return null;
  }
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const { rows } = await query<UserRow>('SELECT * FROM users WHERE lower(email) = lower($1)', [
    email,
  ]);
  return rows[0] ?? null;
}

export async function findUserById(id: string): Promise<UserRow | null> {
  const { rows } = await query<UserRow>('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0] ?? null;
}

export async function createUser(input: {
  email: string;
  password: string;
  fullName: string;
  phone?: string | null;
  role?: 'rider' | 'driver';
}): Promise<UserRow> {
  const passwordHash = await hashPassword(input.password);
  const { rows } = await query<UserRow>(
    `INSERT INTO users (email, password_hash, full_name, phone, role)
     VALUES (lower($1), $2, $3, $4, $5)
     RETURNING *`,
    [input.email, passwordHash, input.fullName, input.phone ?? null, input.role ?? 'rider'],
  );
  const row = rows[0];
  if (!row) throw new Error('user insert returned no row');
  return row;
}
