import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export const AUTHORIZED_ADMIN_EMAIL = 'athlotexadmin@gmail.com';
export const ADMIN_COOKIE_NAME = 'athlotex_admin_session';
export const CUSTOMER_COOKIE_NAME = 'athlotex_customer_session';

// Server-side secret with ephemeral cryptographic fallback when JWT_SECRET is unset
const EPHEMERAL_JWT_SECRET = crypto.randomBytes(32).toString('hex');

export function getJwtSecret(): string {
  return process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : EPHEMERAL_JWT_SECRET;
}

export interface AdminTokenPayload {
  role: 'admin';
  email: string;
}

export interface CustomerTokenPayload {
  role: 'customer';
  customerId: number;
  email: string;
}

export function signAdminToken(email: string): string {
  return jwt.sign({ role: 'admin', email } satisfies AdminTokenPayload, getJwtSecret(), {
    expiresIn: '12h',
  });
}

export function signCustomerToken(customerId: number, email: string): string {
  return jwt.sign(
    { role: 'customer', customerId, email } satisfies CustomerTokenPayload,
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export function setSessionCookie(
  req: Request,
  res: Response,
  name: string,
  token: string,
  maxAgeMs: number
) {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production';

  if (isHttps) {
    // Emit Partitioned cookie for cross-site iframe preview compatibility over HTTPS
    const expires = new Date(Date.now() + maxAgeMs).toUTCString();
    res.append(
      'Set-Cookie',
      `${name}=${encodeURIComponent(token)}; Path=/; Max-Age=${Math.floor(
        maxAgeMs / 1000
      )}; Expires=${expires}; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.cookie(name, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: maxAgeMs,
      path: '/',
    });
  }
}

export function clearSessionCookie(req: Request, res: Response, name: string) {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production';

  if (isHttps) {
    res.append(
      'Set-Cookie',
      `${name}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.clearCookie(name, { path: '/' });
  }
}

export function verifyCsrfProtection(req: Request, res: Response, next: NextFunction) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  const requestedWith = req.headers['x-requested-with'];
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;

  if (requestedWith === 'ATHLOTEX-Client') {
    return next();
  }
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        return next();
      }
    } catch {
      // fall through
    }
  }
  return res.status(403).json({ error: 'Cross-site request validation failed.' });
}

export function verifyAdminFromRequest(req: Request): AdminTokenPayload | null {
  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!token || typeof token !== 'string') return null;
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AdminTokenPayload;
    if (decoded.role !== 'admin' || decoded.email !== AUTHORIZED_ADMIN_EMAIL) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const admin = verifyAdminFromRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Unauthorized administrator access.' });
  }
  (req as Request & { admin: AdminTokenPayload }).admin = admin;
  return next();
}

export function verifyCustomerFromRequest(req: Request): CustomerTokenPayload | null {
  const token = req.cookies?.[CUSTOMER_COOKIE_NAME];
  if (!token || typeof token !== 'string') return null;
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as CustomerTokenPayload;
    if (decoded.role !== 'customer' || !decoded.customerId) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function requireCustomer(req: Request, res: Response, next: NextFunction) {
  const customer = verifyCustomerFromRequest(req);
  if (!customer) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  (req as Request & { customer: CustomerTokenPayload }).customer = customer;
  return next();
}

// Simple in-memory rate limiter for auth endpoints against brute force
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function checkAuthRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= 6) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedAttempt(key: string) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

export function clearFailedAttempts(key: string) {
  loginAttempts.delete(key);
}
