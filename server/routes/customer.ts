import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import express from 'express';
import db from '../db.ts';
import {
  AUTHORIZED_ADMIN_EMAIL,
  CUSTOMER_COOKIE_NAME,
  checkAuthRateLimit,
  clearFailedAttempts,
  clearSessionCookie,
  recordFailedAttempt,
  requireCustomer,
  setSessionCookie,
  signCustomerToken,
  verifyCustomerFromRequest,
} from '../auth.ts';
import { serializeProduct, type ProductRow } from '../serializers.ts';

const router = express.Router();

router.post('/auth/register', async (req, res) => {
  const { fullName, email, password, phone, whatsapp } = req.body || {};
  if (
    typeof fullName !== 'string' ||
    !fullName.trim() ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== 'string' ||
    password.length < 8
  ) {
    return res.status(400).json({
      error: 'Valid full name, email, and a password of at least 8 characters are required.',
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail === AUTHORIZED_ADMIN_EMAIL) {
    return res.status(403).json({ error: 'This email address is reserved.' });
  }

  const existing = db.prepare('SELECT id FROM customers WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = db
    .prepare(
      `INSERT INTO customers (full_name, email, password_hash, phone, whatsapp)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      fullName.trim(),
      normalizedEmail,
      passwordHash,
      typeof phone === 'string' ? phone.trim() : '',
      typeof whatsapp === 'string' ? whatsapp.trim() : ''
    );

  const customerId = Number(result.lastInsertRowid);
  const token = signCustomerToken(customerId, normalizedEmail);
  setSessionCookie(req, res, CUSTOMER_COOKIE_NAME, token, 7 * 24 * 60 * 60 * 1000);

  res.status(201).json({
    customer: {
      id: customerId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: typeof phone === 'string' ? phone.trim() : '',
      whatsapp: typeof whatsapp === 'string' ? whatsapp.trim() : '',
      addresses: [],
    },
  });
});

router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const limitKey = `customer:${req.ip}:${normalizedEmail}`;
  const limit = checkAuthRateLimit(limitKey);
  if (!limit.allowed) {
    return res.status(429).json({
      error: `Too many login attempts. Please retry in ${limit.retryAfterSec} seconds.`,
    });
  }

  const customer = db
    .prepare('SELECT * FROM customers WHERE email = ?')
    .get(normalizedEmail) as
    | {
        id: number;
        full_name: string;
        email: string;
        password_hash: string;
        phone: string;
        whatsapp: string;
        addresses_json: string;
      }
    | undefined;

  if (!customer || !(await bcrypt.compare(password, customer.password_hash))) {
    recordFailedAttempt(limitKey);
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  clearFailedAttempts(limitKey);
  const token = signCustomerToken(customer.id, customer.email);
  setSessionCookie(req, res, CUSTOMER_COOKIE_NAME, token, 7 * 24 * 60 * 60 * 1000);

  res.json({
    customer: {
      id: customer.id,
      fullName: customer.full_name,
      email: customer.email,
      phone: customer.phone,
      whatsapp: customer.whatsapp,
      addresses: JSON.parse(customer.addresses_json || '[]'),
    },
  });
});

router.post('/auth/logout', (req, res) => {
  clearSessionCookie(req, res, CUSTOMER_COOKIE_NAME);
  res.json({ ok: true });
});

router.get('/auth/me', (req, res) => {
  const decoded = verifyCustomerFromRequest(req);
  if (!decoded) {
    return res.json({ customer: null });
  }
  const customer = db
    .prepare('SELECT id, full_name, email, phone, whatsapp, addresses_json, created_at FROM customers WHERE id = ?')
    .get(decoded.customerId) as
    | {
        id: number;
        full_name: string;
        email: string;
        phone: string;
        whatsapp: string;
        addresses_json: string;
        created_at: string;
      }
    | undefined;

  if (!customer) {
    return res.json({ customer: null });
  }
  res.json({
    customer: {
      id: customer.id,
      fullName: customer.full_name,
      email: customer.email,
      phone: customer.phone,
      whatsapp: customer.whatsapp,
      addresses: JSON.parse(customer.addresses_json || '[]'),
      createdAt: customer.created_at,
    },
  });
});

router.post('/auth/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ error: 'Email is required.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const customer = db.prepare('SELECT id FROM customers WHERE email = ?').get(normalizedEmail) as
    | { id: number }
    | undefined;

  if (customer) {
    const rawToken = crypto.randomBytes(24).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    db.prepare('UPDATE customers SET reset_token_hash = ?, reset_expires = ? WHERE id = ?').run(
      tokenHash,
      expires,
      customer.id
    );
    // Do not expose raw reset tokens over public responses in production; explain email/WhatsApp support
  }
  res.json({
    message:
      'If an account matches that email, a password reset request has been registered. For immediate Qatar customer assistance, contact ATHLOTEX via WhatsApp +974 5549 1690.',
  });
});

router.post('/auth/reset-password', async (req, res) => {
  const { email, token, newPassword } = req.body || {};
  if (
    typeof email !== 'string' ||
    typeof token !== 'string' ||
    typeof newPassword !== 'string' ||
    newPassword.length < 8
  ) {
    return res.status(400).json({ error: 'Valid email, reset token, and 8+ character password required.' });
  }
  const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');
  const customer = db
    .prepare(
      'SELECT id, reset_expires FROM customers WHERE email = ? AND reset_token_hash = ?'
    )
    .get(email.trim().toLowerCase(), tokenHash) as
    | { id: number; reset_expires: string }
    | undefined;

  if (!customer || new Date(customer.reset_expires) < new Date()) {
    return res.status(400).json({ error: 'Invalid or expired password reset token.' });
  }
  const passwordHash = await bcrypt.hash(newPassword, 10);
  db.prepare(
    'UPDATE customers SET password_hash = ?, reset_token_hash = NULL, reset_expires = NULL WHERE id = ?'
  ).run(passwordHash, customer.id);
  res.json({ reset: true });
});

router.put('/customer/profile', requireCustomer, (req, res) => {
  const { customerId } = (req as express.Request & { customer: { customerId: number } }).customer;
  const { fullName, phone, whatsapp, addresses } = req.body || {};
  if (typeof fullName !== 'string' || !fullName.trim()) {
    return res.status(400).json({ error: 'Full name is required.' });
  }
  const safeAddresses = Array.isArray(addresses) ? addresses.slice(0, 10) : [];
  db.prepare(
    'UPDATE customers SET full_name = ?, phone = ?, whatsapp = ?, addresses_json = ? WHERE id = ?'
  ).run(
    fullName.trim(),
    typeof phone === 'string' ? phone.trim() : '',
    typeof whatsapp === 'string' ? whatsapp.trim() : '',
    JSON.stringify(safeAddresses),
    customerId
  );
  res.json({ updated: true });
});

router.get('/customer/orders', requireCustomer, (req, res) => {
  const { customerId, email } = (
    req as express.Request & { customer: { customerId: number; email: string } }
  ).customer;
  const all = db
    .prepare(
      'SELECT * FROM orders WHERE customer_id = ? OR LOWER(email) = LOWER(?) ORDER BY created_at DESC'
    )
    .all(customerId, email);
  const total = all.length;
  const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 10));
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, Number(req.query.page) || 1));
  const start = (page - 1) * limit;
  res.json({
    orders: all.slice(start, start + limit),
    pagination: { page, limit, total, totalPages },
  });
});

router.get('/customer/wishlist', requireCustomer, (req, res) => {
  const { customerId } = (req as express.Request & { customer: { customerId: number } }).customer;
  const rows = db
    .prepare(
      `SELECT p.* FROM wishlists w
       JOIN products p ON p.id = w.product_id
       WHERE w.customer_id = ? AND p.is_active = 1
       ORDER BY w.created_at DESC`
    )
    .all(customerId) as ProductRow[];
  const serialized = rows.map(serializeProduct);
  const total = serialized.length;
  const rawLimit = req.query.limit as string | undefined;
  const limit = rawLimit === 'all' ? Math.max(1, total) : Math.max(1, Math.min(48, Number(rawLimit) || 12));
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, Number(req.query.page) || 1));
  const start = (page - 1) * limit;
  res.json({
    products: rawLimit === 'all' ? serialized : serialized.slice(start, start + limit),
    pagination: { page, limit, total, totalPages },
  });
});

router.post('/customer/wishlist/toggle', requireCustomer, (req, res) => {
  const { customerId } = (req as express.Request & { customer: { customerId: number } }).customer;
  const productId = Number(req.body?.productId);
  if (!productId) {
    return res.status(400).json({ error: 'Product ID required.' });
  }
  const existing = db
    .prepare('SELECT id FROM wishlists WHERE customer_id = ? AND product_id = ?')
    .get(customerId, productId) as { id: number } | undefined;

  if (existing) {
    db.prepare('DELETE FROM wishlists WHERE id = ?').run(existing.id);
    return res.json({ wished: false });
  }
  db.prepare('INSERT INTO wishlists (customer_id, product_id) VALUES (?, ?)').run(
    customerId,
    productId
  );
  res.json({ wished: true });
});

export default router;
