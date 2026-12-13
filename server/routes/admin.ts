import bcrypt from 'bcryptjs';
import { v2 as cloudinary } from 'cloudinary';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import db from '../db.ts';
import {
  ADMIN_COOKIE_NAME,
  AUTHORIZED_ADMIN_EMAIL,
  checkAuthRateLimit,
  clearFailedAttempts,
  clearSessionCookie,
  recordFailedAttempt,
  requireAdmin,
  setSessionCookie,
  signAdminToken,
  verifyAdminFromRequest,
} from '../auth.ts';
import { serializeProduct, type ProductRow } from '../serializers.ts';

const router = express.Router();

const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const allowedMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 55 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (allowedMimeTypes.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Upload JPG, PNG, WebP, MP4, or WebM files.'));
    }
  },
});

function hasEnvAdminPassword(): boolean {
  return Boolean(process.env.ADMIN_INITIAL_PASSWORD && process.env.ADMIN_INITIAL_PASSWORD.trim().length > 0);
}

// Check admin auth state and first-run setup status
router.get('/auth/status', (req, res) => {
  const admin = verifyAdminFromRequest(req);
  const dbAdmin = db
    .prepare('SELECT id FROM admins WHERE email = ?')
    .get(AUTHORIZED_ADMIN_EMAIL) as { id: number } | undefined;

  const needsSetup = !hasEnvAdminPassword() && !dbAdmin;

  res.json({
    authenticated: Boolean(admin),
    email: admin ? admin.email : null,
    authorizedEmail: AUTHORIZED_ADMIN_EMAIL,
    needsSetup,
    envPasswordConfigured: hasEnvAdminPassword(),
  });
});

// One-time atomic first-run administrator password claim (locked permanently once set or when env secret exists)
router.post('/auth/setup', async (req, res) => {
  if (hasEnvAdminPassword()) {
    return res.status(403).json({
      error: 'Administrator password is already configured via server environment secrets.',
    });
  }
  const existing = db
    .prepare('SELECT id FROM admins WHERE email = ?')
    .get(AUTHORIZED_ADMIN_EMAIL);
  if (existing) {
    return res.status(403).json({ error: 'Administrator account has already been initialized.' });
  }

  const { email, password } = req.body || {};
  if (
    typeof email !== 'string' ||
    email.trim().toLowerCase() !== AUTHORIZED_ADMIN_EMAIL ||
    typeof password !== 'string' ||
    password.length < 10
  ) {
    return res.status(400).json({
      error: `Official admin email (${AUTHORIZED_ADMIN_EMAIL}) and a password of at least 10 characters are required.`,
    });
  }

  const hash = await bcrypt.hash(password, 12);
  db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run(
    AUTHORIZED_ADMIN_EMAIL,
    hash
  );

  const token = signAdminToken(AUTHORIZED_ADMIN_EMAIL);
  setSessionCookie(req, res, ADMIN_COOKIE_NAME, token, 12 * 60 * 60 * 1000);
  res.status(201).json({ authenticated: true, email: AUTHORIZED_ADMIN_EMAIL });
});

router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const limitKey = `admin:${req.ip}`;
  const limit = checkAuthRateLimit(limitKey);
  if (!limit.allowed) {
    return res.status(429).json({
      error: `Too many failed administrator attempts. Retry in ${limit.retryAfterSec} seconds.`,
    });
  }

  if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL) {
    recordFailedAttempt(limitKey);
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  let valid = false;
  const envPass = process.env.ADMIN_INITIAL_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    // Timing-safe comparison against server-side environment secret
    const a = crypto.createHash('sha256').update(password).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    valid = crypto.timingSafeEqual(a, b);
  } else {
    const dbAdmin = db
      .prepare('SELECT password_hash FROM admins WHERE email = ?')
      .get(AUTHORIZED_ADMIN_EMAIL) as { password_hash: string } | undefined;
    if (dbAdmin) {
      valid = await bcrypt.compare(password, dbAdmin.password_hash);
    }
  }

  if (!valid) {
    recordFailedAttempt(limitKey);
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  clearFailedAttempts(limitKey);
  const token = signAdminToken(AUTHORIZED_ADMIN_EMAIL);
  setSessionCookie(req, res, ADMIN_COOKIE_NAME, token, 12 * 60 * 60 * 1000);
  res.json({ authenticated: true, email: AUTHORIZED_ADMIN_EMAIL });
});

router.post('/auth/logout', (req, res) => {
  clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
  res.json({ ok: true });
});

// Protect every subsequent admin API endpoint on the server
router.use(requireAdmin);

// Real-time Analytics computed directly from database records
router.get('/analytics', (_req, res) => {
  const revenueRow = db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Refunded') THEN total_qar ELSE 0 END), 0) as totalRevenue,
        COUNT(*) as totalOrders,
        SUM(CASE WHEN order_status = 'Pending' THEN 1 ELSE 0 END) as pendingOrders,
        SUM(CASE WHEN order_status = 'Processing' THEN 1 ELSE 0 END) as processingOrders,
        SUM(CASE WHEN order_status = 'Shipped' THEN 1 ELSE 0 END) as shippedOrders,
        SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END) as deliveredOrders,
        SUM(CASE WHEN order_status = 'Cancelled' THEN 1 ELSE 0 END) as cancelledOrders
       FROM orders`
    )
    .get() as Record<string, number>;

  const productStats = db
    .prepare(
      `SELECT
        COUNT(*) as totalProducts,
        SUM(CASE WHEN stock > 0 AND stock <= 10 THEN 1 ELSE 0 END) as lowStockProducts,
        SUM(CASE WHEN stock <= 0 THEN 1 ELSE 0 END) as outOfStockProducts
       FROM products`
    )
    .get() as Record<string, number>;

  const customerStats = db
    .prepare('SELECT COUNT(*) as totalCustomers FROM customers')
    .get() as { totalCustomers: number };

  const allValidOrders = db
    .prepare(
      `SELECT id, order_number, customer_name, total_qar, payment_method, payment_status, order_status, items_snapshot_json, created_at
       FROM orders ORDER BY created_at DESC`
    )
    .all() as Array<{
    id: number;
    order_number: string;
    customer_name: string;
    total_qar: number;
    payment_method: string;
    payment_status: string;
    order_status: string;
    items_snapshot_json: string;
    created_at: string;
  }>;

  let apparelSalesQar = 0;
  let supplementsSalesQar = 0;
  const productSalesMap = new Map<
    string,
    { name: string; sku: string; units: number; revenueQar: number }
  >();
  const paymentMethodMap = new Map<string, { method: string; count: number; totalQar: number }>();
  const monthlyMap = new Map<string, { month: string; revenueQar: number; orders: number }>();

  for (const order of allValidOrders) {
    const pm = paymentMethodMap.get(order.payment_method) || {
      method: order.payment_method,
      count: 0,
      totalQar: 0,
    };
    pm.count += 1;
    pm.totalQar += order.total_qar;
    paymentMethodMap.set(order.payment_method, pm);

    if (order.order_status !== 'Cancelled' && order.order_status !== 'Refunded') {
      const monthKey = order.created_at.slice(0, 7);
      const m = monthlyMap.get(monthKey) || { month: monthKey, revenueQar: 0, orders: 0 };
      m.revenueQar += order.total_qar;
      m.orders += 1;
      monthlyMap.set(monthKey, m);

      const items = JSON.parse(order.items_snapshot_json || '[]') as Array<{
        sku: string;
        type: string;
        nameEn: string;
        priceQar: number;
        quantity: number;
      }>;
      for (const item of items) {
        const lineTotal = item.priceQar * item.quantity;
        if (item.type === 'apparel') apparelSalesQar += lineTotal;
        else supplementsSalesQar += lineTotal;

        const existing = productSalesMap.get(item.sku) || {
          name: item.nameEn,
          sku: item.sku,
          units: 0,
          revenueQar: 0,
        };
        existing.units += item.quantity;
        existing.revenueQar += lineTotal;
        productSalesMap.set(item.sku, existing);
      }
    }
  }

  const recentCustomers = db
    .prepare(
      'SELECT id, full_name, email, phone, created_at FROM customers ORDER BY created_at DESC LIMIT 5'
    )
    .all();

  const subscriberCount = (
    db.prepare('SELECT COUNT(*) as c FROM newsletter_subscribers').get() as { c: number }
  ).c;

  res.json({
    overview: {
      totalRevenueQar: revenueRow.totalRevenue || 0,
      totalOrders: revenueRow.totalOrders || 0,
      totalProducts: productStats.totalProducts || 0,
      totalCustomers: customerStats.totalCustomers || 0,
      pendingOrders: revenueRow.pendingOrders || 0,
      processingOrders: revenueRow.processingOrders || 0,
      shippedOrders: revenueRow.shippedOrders || 0,
      deliveredOrders: revenueRow.deliveredOrders || 0,
      cancelledOrders: revenueRow.cancelledOrders || 0,
      lowStockProducts: productStats.lowStockProducts || 0,
      outOfStockProducts: productStats.outOfStockProducts || 0,
      subscriberCount,
    },
    apparelVsSupplements: {
      apparelSalesQar,
      supplementsSalesQar,
    },
    paymentMethods: Array.from(paymentMethodMap.values()),
    monthlySales: Array.from(monthlyMap.values()).reverse(),
    bestSellingProducts: Array.from(productSalesMap.values())
      .sort((a, b) => b.units - a.units)
      .slice(0, 6),
    recentOrders: allValidOrders.slice(0, 6),
    recentCustomers,
  });
});

function paginateRows<T>(rows: T[], rawPage: unknown, rawLimit: unknown) {
  const total = rows.length;
  const limitStr = String(rawLimit ?? '');
  const limit =
    limitStr === 'all'
      ? Math.max(1, total)
      : Math.max(1, Math.min(100, Number(rawLimit) || 12));
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, Number(rawPage) || 1));
  const start = (page - 1) * limit;
  const items = limitStr === 'all' ? rows : rows.slice(start, start + limit);
  return { items, pagination: { page, limit, total, totalPages } };
}

// Product Management CRUD
router.get('/products', (req, res) => {
  const { search, type, page, limit } = req.query as Record<string, string | undefined>;
  const clauses: string[] = ['1=1'];
  const params: string[] = [];
  if (type === 'apparel' || type === 'supplements') {
    clauses.push('type = ?');
    params.push(type);
  }
  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    clauses.push('(name_en LIKE ? OR name_ar LIKE ? OR sku LIKE ? OR category_slug LIKE ?)');
    params.push(q, q, q, q);
  }
  const rows = db
    .prepare(`SELECT * FROM products WHERE ${clauses.join(' AND ')} ORDER BY id DESC`)
    .all(...params) as ProductRow[];
  const paged = paginateRows(rows.map(serializeProduct), page, limit);
  res.json({ products: paged.items, pagination: paged.pagination });
});

router.post('/products', (req, res) => {
  const p = req.body || {};
  if (!p.nameEn || !p.sku || !p.type || !p.categorySlug || p.priceQar === undefined) {
    return res.status(400).json({ error: 'Name, SKU, type, category, and QAR price are required.' });
  }
  const slug =
    (p.slug && String(p.slug).trim()) ||
    `${String(p.nameEn)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;

  try {
    const result = db
      .prepare(
        `INSERT INTO products (
          slug, sku, type, category_slug, name_en, name_ar, description_en, description_ar,
          price_qar, original_price_qar, stock, sizes_json, colors_json, flavors_json,
          images_json, video_url, is_new_arrival, is_best_seller, is_featured, is_active,
          collection_name, brand, weight_label, serving_size, servings_per_container,
          ingredients_en, ingredients_ar, nutrition_facts_json, usage_instructions_en,
          usage_instructions_ar, warnings_en, warnings_ar, specifications_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        String(p.sku).trim(),
        p.type === 'supplements' ? 'supplements' : 'apparel',
        String(p.categorySlug).trim(),
        String(p.nameEn).trim(),
        String(p.nameAr || p.nameEn).trim(),
        String(p.descriptionEn || '').trim(),
        String(p.descriptionAr || p.descriptionEn || '').trim(),
        Number(p.priceQar),
        p.originalPriceQar ? Number(p.originalPriceQar) : null,
        Math.max(0, Number(p.stock || 0)),
        JSON.stringify(p.sizes || []),
        JSON.stringify(p.colors || []),
        JSON.stringify(p.flavors || []),
        JSON.stringify(p.images || []),
        String(p.videoUrl || ''),
        p.isNewArrival ? 1 : 0,
        p.isBestSeller ? 1 : 0,
        p.isFeatured ? 1 : 0,
        p.isActive === false ? 0 : 1,
        String(p.collectionName || 'Core Performance'),
        String(p.brand || 'ATHLOTEX'),
        String(p.weightLabel || ''),
        String(p.servingSize || ''),
        String(p.servingsPerContainer || ''),
        String(p.ingredientsEn || ''),
        String(p.ingredientsAr || ''),
        JSON.stringify(p.nutritionFacts || []),
        String(p.usageInstructionsEn || ''),
        String(p.usageInstructionsAr || ''),
        String(p.warningsEn || ''),
        String(p.warningsAr || ''),
        JSON.stringify(p.specifications || [])
      );

    const created = db
      .prepare('SELECT * FROM products WHERE id = ?')
      .get(result.lastInsertRowid) as ProductRow;
    res.status(201).json({ product: serializeProduct(created) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to create product.' });
  }
});

router.put('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow | undefined;
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const p = req.body || {};
  try {
    db.prepare(
      `UPDATE products SET
        sku = ?, type = ?, category_slug = ?, name_en = ?, name_ar = ?,
        description_en = ?, description_ar = ?, price_qar = ?, original_price_qar = ?,
        stock = ?, sizes_json = ?, colors_json = ?, flavors_json = ?,
        images_json = ?, video_url = ?, is_new_arrival = ?, is_best_seller = ?,
        is_featured = ?, is_active = ?, collection_name = ?, brand = ?,
        weight_label = ?, serving_size = ?, servings_per_container = ?,
        ingredients_en = ?, ingredients_ar = ?, nutrition_facts_json = ?,
        usage_instructions_en = ?, usage_instructions_ar = ?, warnings_en = ?,
        warnings_ar = ?, specifications_json = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      String(p.sku ?? existing.sku).trim(),
      p.type === 'supplements' ? 'supplements' : p.type === 'apparel' ? 'apparel' : existing.type,
      String(p.categorySlug ?? existing.category_slug).trim(),
      String(p.nameEn ?? existing.name_en).trim(),
      String(p.nameAr ?? existing.name_ar).trim(),
      String(p.descriptionEn ?? existing.description_en).trim(),
      String(p.descriptionAr ?? existing.description_ar).trim(),
      p.priceQar !== undefined ? Number(p.priceQar) : existing.price_qar,
      p.originalPriceQar !== undefined
        ? p.originalPriceQar
          ? Number(p.originalPriceQar)
          : null
        : existing.original_price_qar,
      p.stock !== undefined ? Math.max(0, Number(p.stock)) : existing.stock,
      p.sizes !== undefined ? JSON.stringify(p.sizes) : existing.sizes_json,
      p.colors !== undefined ? JSON.stringify(p.colors) : existing.colors_json,
      p.flavors !== undefined ? JSON.stringify(p.flavors) : existing.flavors_json,
      p.images !== undefined ? JSON.stringify(p.images) : existing.images_json,
      p.videoUrl !== undefined ? String(p.videoUrl) : existing.video_url,
      p.isNewArrival !== undefined ? (p.isNewArrival ? 1 : 0) : existing.is_new_arrival,
      p.isBestSeller !== undefined ? (p.isBestSeller ? 1 : 0) : existing.is_best_seller,
      p.isFeatured !== undefined ? (p.isFeatured ? 1 : 0) : existing.is_featured,
      p.isActive !== undefined ? (p.isActive ? 1 : 0) : existing.is_active,
      String(p.collectionName ?? existing.collection_name),
      String(p.brand ?? existing.brand),
      String(p.weightLabel ?? existing.weight_label),
      String(p.servingSize ?? existing.serving_size),
      String(p.servingsPerContainer ?? existing.servings_per_container),
      String(p.ingredientsEn ?? existing.ingredients_en),
      String(p.ingredientsAr ?? existing.ingredients_ar),
      p.nutritionFacts !== undefined
        ? JSON.stringify(p.nutritionFacts)
        : existing.nutrition_facts_json,
      String(p.usageInstructionsEn ?? existing.usage_instructions_en),
      String(p.usageInstructionsAr ?? existing.usage_instructions_ar),
      String(p.warningsEn ?? existing.warnings_en),
      String(p.warningsAr ?? existing.warnings_ar),
      p.specifications !== undefined
        ? JSON.stringify(p.specifications)
        : existing.specifications_json,
      id
    );

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow;
    res.json({ product: serializeProduct(updated) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to update product.' });
  }
});

router.delete('/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

// Category Management
router.get('/categories', (_req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, id ASC').all();
  res.json({ categories });
});

router.post('/categories', (req, res) => {
  const { slug, parentType, nameEn, nameAr, descriptionEn, descriptionAr, bannerUrl, sortOrder } =
    req.body || {};
  if (!nameEn || !parentType) {
    return res.status(400).json({ error: 'Category English name and parent type are required.' });
  }
  const safeSlug =
    (slug && String(slug).trim()) ||
    String(nameEn)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  try {
    const r = db
      .prepare(
        `INSERT INTO categories (slug, parent_type, name_en, name_ar, description_en, description_ar, banner_url, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        safeSlug,
        parentType === 'supplements' ? 'supplements' : 'apparel',
        String(nameEn).trim(),
        String(nameAr || nameEn).trim(),
        String(descriptionEn || '').trim(),
        String(descriptionAr || '').trim(),
        String(bannerUrl || '').trim(),
        Number(sortOrder || 0)
      );
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(r.lastInsertRowid);
    res.status(201).json({ category: created });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to create category.' });
  }
});

router.put('/categories/:id', (req, res) => {
  const id = Number(req.params.id);
  const { nameEn, nameAr, descriptionEn, descriptionAr, bannerUrl, sortOrder, isActive } =
    req.body || {};
  db.prepare(
    `UPDATE categories SET
      name_en = COALESCE(?, name_en),
      name_ar = COALESCE(?, name_ar),
      description_en = COALESCE(?, description_en),
      description_ar = COALESCE(?, description_ar),
      banner_url = COALESCE(?, banner_url),
      sort_order = COALESCE(?, sort_order),
      is_active = COALESCE(?, is_active)
     WHERE id = ?`
  ).run(
    nameEn ?? null,
    nameAr ?? null,
    descriptionEn ?? null,
    descriptionAr ?? null,
    bannerUrl ?? null,
    sortOrder !== undefined ? Number(sortOrder) : null,
    isActive !== undefined ? (isActive ? 1 : 0) : null,
    id
  );
  const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  res.json({ category: updated });
});

router.delete('/categories/:id', (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

// Order Management
router.get('/orders', (req, res) => {
  const { status, search, fromDate, toDate, page, limit } = req.query as Record<
    string,
    string | undefined
  >;
  const clauses: string[] = ['1=1'];
  const params: string[] = [];
  if (status && status !== 'All') {
    clauses.push('order_status = ?');
    params.push(status);
  }
  if (fromDate && /^\d{4}-\d{2}-\d{2}$/.test(fromDate)) {
    clauses.push("date(created_at) >= date(?)");
    params.push(fromDate);
  }
  if (toDate && /^\d{4}-\d{2}-\d{2}$/.test(toDate)) {
    clauses.push("date(created_at) <= date(?)");
    params.push(toDate);
  }
  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    clauses.push('(order_number LIKE ? OR customer_name LIKE ? OR email LIKE ? OR phone LIKE ?)');
    params.push(q, q, q, q);
  }
  const allOrders = db
    .prepare(`SELECT * FROM orders WHERE ${clauses.join(' AND ')} ORDER BY created_at DESC`)
    .all(...params);
  const paged = paginateRows(allOrders, page, limit);
  res.json({ orders: paged.items, pagination: paged.pagination });
});

router.put('/orders/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const { orderStatus, paymentStatus } = req.body || {};
  const validStatuses = [
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled',
    'Refunded',
  ];
  const validPaymentStatuses = ['pending', 'awaiting_gateway', 'paid', 'failed', 'refunded'];

  if (orderStatus && !validStatuses.includes(orderStatus)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }
  if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
    return res.status(400).json({ error: 'Invalid payment status.' });
  }

  db.prepare(
    `UPDATE orders SET
      order_status = COALESCE(?, order_status),
      payment_status = COALESCE(?, payment_status),
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(orderStatus ?? null, paymentStatus ?? null, id);

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  res.json({ order: updated });
});

// Customers Management
router.get('/customers', (req, res) => {
  const { search, page, limit } = req.query as Record<string, string | undefined>;
  const clauses: string[] = ['1=1'];
  const params: string[] = [];
  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    clauses.push('(c.full_name LIKE ? OR c.email LIKE ? OR c.phone LIKE ?)');
    params.push(q, q, q);
  }
  const allCustomers = db
    .prepare(
      `SELECT c.id, c.full_name, c.email, c.phone, c.whatsapp, c.created_at,
        COUNT(o.id) as order_count,
        COALESCE(SUM(CASE WHEN o.order_status NOT IN ('Cancelled', 'Refunded') THEN o.total_qar ELSE 0 END), 0) as total_spent_qar
       FROM customers c
       LEFT JOIN orders o ON o.customer_id = c.id OR LOWER(o.email) = LOWER(c.email)
       WHERE ${clauses.join(' AND ')}
       GROUP BY c.id
       ORDER BY c.created_at DESC`
    )
    .all(...params);
  const paged = paginateRows(allCustomers, page, limit);
  res.json({ customers: paged.items, pagination: paged.pagination });
});

// Inventory & Stock History
router.get('/inventory', (req, res) => {
  const { search, page, limit } = req.query as Record<string, string | undefined>;
  const clauses: string[] = ['1=1'];
  const params: string[] = [];
  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    clauses.push('(sku LIKE ? OR name_en LIKE ?)');
    params.push(q, q);
  }
  const products = db
    .prepare(
      `SELECT id, sku, name_en, type, stock, price_qar, is_active FROM products WHERE ${clauses.join(' AND ')} ORDER BY stock ASC`
    )
    .all(...params);
  const paged = paginateRows(products, page, limit);
  const logs = db
    .prepare('SELECT * FROM inventory_logs ORDER BY created_at DESC LIMIT 100')
    .all();
  res.json({ products: paged.items, pagination: paged.pagination, logs });
});

router.post('/inventory/adjust', (req, res) => {
  const { productId, newStock, reason } = req.body || {};
  const prod = db.prepare('SELECT id, sku, name_en, stock FROM products WHERE id = ?').get(Number(productId)) as
    | { id: number; sku: string; name_en: string; stock: number }
    | undefined;
  if (!prod) return res.status(404).json({ error: 'Product not found.' });

  const targetStock = Math.max(0, Math.floor(Number(newStock)));
  const delta = targetStock - prod.stock;
  db.prepare("UPDATE products SET stock = ?, updated_at = datetime('now') WHERE id = ?").run(
    targetStock,
    prod.id
  );
  db.prepare(
    `INSERT INTO inventory_logs (product_id, sku, product_name, change_delta, previous_stock, new_stock, reason, actor_email)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    prod.id,
    prod.sku,
    prod.name_en,
    delta,
    prod.stock,
    targetStock,
    String(reason || 'Manual Admin Adjustment'),
    AUTHORIZED_ADMIN_EMAIL
  );
  res.json({ updated: true, newStock: targetStock });
});

// Coupons CRUD
router.get('/coupons', (_req, res) => {
  const coupons = db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all();
  res.json({ coupons });
});

router.post('/coupons', (req, res) => {
  const { code, discountType, discountValue, minOrderQar, expiresAt, usageLimit } = req.body || {};
  if (!code || !discountValue) {
    return res.status(400).json({ error: 'Coupon code and discount value are required.' });
  }
  try {
    const r = db
      .prepare(
        `INSERT INTO coupons (code, discount_type, discount_value, min_order_qar, expires_at, usage_limit, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        String(code).trim().toUpperCase(),
        discountType === 'fixed' ? 'fixed' : 'percentage',
        Number(discountValue),
        Number(minOrderQar || 0),
        expiresAt || null,
        Number(usageLimit || 1000)
      );
    const created = db.prepare('SELECT * FROM coupons WHERE id = ?').get(r.lastInsertRowid);
    res.status(201).json({ coupon: created });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to create coupon.' });
  }
});

router.put('/coupons/:id', (req, res) => {
  const { isActive } = req.body || {};
  db.prepare('UPDATE coupons SET is_active = ? WHERE id = ?').run(
    isActive ? 1 : 0,
    Number(req.params.id)
  );
  res.json({ updated: true });
});

router.delete('/coupons/:id', (req, res) => {
  db.prepare('DELETE FROM coupons WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

// Homepage & Website Settings CMS
router.put('/homepage', (req, res) => {
  const content = req.body;
  if (!content || typeof content !== 'object') {
    return res.status(400).json({ error: 'Invalid homepage payload.' });
  }
  db.prepare(
    `UPDATE homepage_content SET content_json = ?, updated_at = datetime('now') WHERE id = 1`
  ).run(JSON.stringify(content));
  res.json({ updated: true, homepage: content });
});

router.put('/settings', (req, res) => {
  const settings = req.body;
  if (!settings || typeof settings !== 'object') {
    return res.status(400).json({ error: 'Invalid settings payload.' });
  }
  db.prepare(
    `UPDATE website_settings SET settings_json = ?, updated_at = datetime('now') WHERE id = 1`
  ).run(JSON.stringify(settings));
  res.json({ updated: true, settings });
});

// Media Library + File/Video Upload (Cloudinary when configured, safe local disk otherwise)
router.get('/media', (_req, res) => {
  const assets = db.prepare('SELECT * FROM media_assets ORDER BY created_at DESC, id DESC').all();
  res.json({
    assets,
    cloudinaryConfigured: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    ),
  });
});

router.post('/media/upload', upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: 'Please select an image or video file to upload.' });
  }

  const isVideo = file.mimetype.startsWith('video/');
  const mediaType = isVideo ? 'video' : 'image';
  const title =
    (typeof req.body?.title === 'string' && req.body.title.trim()) ||
    path.basename(file.originalname, path.extname(file.originalname));

  const useCloudinary = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

  try {
    let url = '';
    let provider = 'local';
    let publicId = '';

    if (useCloudinary) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });

      const uploaded = await new Promise<{ secure_url: string; public_id: string }>(
        (resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: 'athlotex', resource_type: isVideo ? 'video' : 'image' },
            (error, result) => {
              if (error || !result) reject(error || new Error('Cloudinary upload failed'));
              else resolve({ secure_url: result.secure_url, public_id: result.public_id });
            }
          );
          stream.end(file.buffer);
        }
      );

      url = uploaded.secure_url;
      provider = 'cloudinary';
      publicId = uploaded.public_id;
    } else {
      const ext = path.extname(file.originalname).toLowerCase() || (isVideo ? '.mp4' : '.jpg');
      const safeFileName = `athlotex-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
      const destPath = path.resolve(uploadsDir, safeFileName);
      if (!destPath.startsWith(uploadsDir + path.sep)) {
        return res.status(400).json({ error: 'Invalid upload destination.' });
      }
      fs.writeFileSync(destPath, file.buffer);
      url = `/uploads/${safeFileName}`;
    }

    const r = db
      .prepare(
        `INSERT INTO media_assets (title, url, media_type, provider, public_id) VALUES (?, ?, ?, ?, ?)`
      )
      .run(title, url, mediaType, provider, publicId);

    const created = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(r.lastInsertRowid);
    res.status(201).json({ asset: created });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Media upload failed.' });
  }
});

router.delete('/media/:id', (req, res) => {
  const asset = db
    .prepare('SELECT * FROM media_assets WHERE id = ?')
    .get(Number(req.params.id)) as { id: number; url: string; provider: string } | undefined;
  if (!asset) return res.status(404).json({ error: 'Asset not found.' });
  if (asset.provider === 'local' && asset.url.startsWith('/uploads/')) {
    const filePath = path.resolve(uploadsDir, path.basename(asset.url));
    if (filePath.startsWith(uploadsDir + path.sep) && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  db.prepare('DELETE FROM media_assets WHERE id = ?').run(asset.id);
  res.json({ deleted: true });
});

router.get('/messages', (req, res) => {
  const { page, limit } = req.query as Record<string, string | undefined>;
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  const paged = paginateRows(messages, page, limit);
  res.json({ messages: paged.items, pagination: paged.pagination });
});

router.get('/subscribers', (req, res) => {
  const { search, page, limit } = req.query as Record<string, string | undefined>;
  const clauses: string[] = ['1=1'];
  const params: string[] = [];
  if (search && search.trim()) {
    clauses.push('email LIKE ?');
    params.push(`%${search.trim()}%`);
  }
  const rows = db
    .prepare(
      `SELECT * FROM newsletter_subscribers WHERE ${clauses.join(' AND ')} ORDER BY created_at DESC`
    )
    .all(...params);
  const paged = paginateRows(rows, page, limit);
  res.json({ subscribers: paged.items, pagination: paged.pagination });
});

router.get('/reviews', (req, res) => {
  const { search, page, limit } = req.query as Record<string, string | undefined>;
  const clauses: string[] = ['1=1'];
  const params: string[] = [];
  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    clauses.push('(r.author_name LIKE ? OR r.comment LIKE ? OR p.name_en LIKE ? OR p.sku LIKE ?)');
    params.push(q, q, q, q);
  }
  const rows = db
    .prepare(
      `SELECT r.*, p.name_en as product_name_en, p.sku as product_sku
       FROM reviews r
       LEFT JOIN products p ON p.id = r.product_id
       WHERE ${clauses.join(' AND ')}
       ORDER BY r.created_at DESC`
    )
    .all(...params);
  const paged = paginateRows(rows, page, limit);
  res.json({ reviews: paged.items, pagination: paged.pagination });
});

router.delete('/reviews/:id', (req, res) => {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

// Gym Partnerships Management
router.get('/partnerships', (req, res) => {
  const { search, type, status, page, limit } = req.query as Record<string, string | undefined>;
  const clauses: string[] = ['1=1'];
  const params: string[] = [];
  if (status && status !== 'All') {
    clauses.push('status = ?');
    params.push(status);
  }
  if (type && type !== 'All') {
    clauses.push('partnership_type = ?');
    params.push(type);
  }
  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    clauses.push(
      '(gym_name LIKE ? OR contact_person LIKE ? OR business_email LIKE ? OR gym_location LIKE ?)'
    );
    params.push(q, q, q, q);
  }
  const rows = db
    .prepare(`SELECT * FROM gym_partnerships WHERE ${clauses.join(' AND ')} ORDER BY created_at DESC`)
    .all(...params);
  const paged = paginateRows(rows, page, limit);
  res.json({ partnerships: paged.items, pagination: paged.pagination });
});

router.put('/partnerships/:id', (req, res) => {
  const id = Number(req.params.id);
  const { status, internalNotes } = req.body || {};
  const validStatuses = ['Pending', 'Contacted', 'Approved', 'Rejected'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid partnership status.' });
  }
  db.prepare(
    `UPDATE gym_partnerships SET
      status = COALESCE(?, status),
      internal_notes = COALESCE(?, internal_notes),
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(status ?? null, internalNotes !== undefined ? String(internalNotes) : null, id);
  const updated = db.prepare('SELECT * FROM gym_partnerships WHERE id = ?').get(id);
  if (!updated) return res.status(404).json({ error: 'Partnership inquiry not found.' });
  res.json({ partnership: updated });
});

router.delete('/partnerships/:id', (req, res) => {
  db.prepare('DELETE FROM gym_partnerships WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

router.get('/partnerships/export', (_req, res) => {
  const escapeCsv = (val: unknown) => {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };
  const rows = db
    .prepare('SELECT * FROM gym_partnerships ORDER BY created_at DESC')
    .all() as Array<Record<string, unknown>>;
  const header =
    'ID,Gym_Name,Contact_Person,Business_Email,Phone,WhatsApp,Location,Partnership_Type,Estimated_Members,Instagram,Facebook,Status,Internal_Notes,Submitted_At\n';
  const body = rows
    .map((r) =>
      [
        r.id,
        r.gym_name,
        r.contact_person,
        r.business_email,
        r.phone,
        r.whatsapp,
        r.gym_location,
        r.partnership_type,
        r.estimated_members,
        r.instagram_url,
        r.facebook_url,
        r.status,
        r.internal_notes,
        r.created_at,
      ]
        .map(escapeCsv)
        .join(',')
    )
    .join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="athlotex-gym-partnerships.csv"');
  res.send(header + body);
});

router.get('/reports/export', (req, res) => {
  const type = req.query.type === 'inventory' ? 'inventory' : 'orders';
  const escapeCsv = (val: unknown) => {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };

  if (type === 'inventory') {
    const rows = db
      .prepare('SELECT sku, name_en, type, category_slug, price_qar, stock, is_active FROM products')
      .all() as Array<Record<string, unknown>>;
    const header = 'SKU,Name,Type,Category,Price_QAR,Stock,Active\n';
    const body = rows
      .map((r) =>
        [r.sku, r.name_en, r.type, r.category_slug, r.price_qar, r.stock, r.is_active]
          .map(escapeCsv)
          .join(',')
      )
      .join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="athlotex-inventory-report.csv"');
    return res.send(header + body);
  }

  const rows = db
    .prepare(
      'SELECT order_number, customer_name, email, phone, city, area, subtotal_qar, shipping_qar, discount_qar, total_qar, payment_method, payment_status, order_status, created_at FROM orders ORDER BY created_at DESC'
    )
    .all() as Array<Record<string, unknown>>;
  const header =
    'Order_Number,Customer,Email,Phone,City,Area,Subtotal_QAR,Shipping_QAR,Discount_QAR,Total_QAR,Payment_Method,Payment_Status,Order_Status,Created_At\n';
  const body = rows
    .map((r) =>
      [
        r.order_number,
        r.customer_name,
        r.email,
        r.phone,
        r.city,
        r.area,
        r.subtotal_qar,
        r.shipping_qar,
        r.discount_qar,
        r.total_qar,
        r.payment_method,
        r.payment_status,
        r.order_status,
        r.created_at,
      ]
        .map(escapeCsv)
        .join(',')
    )
    .join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="athlotex-orders-report.csv"');
  return res.send(header + body);
});

export default router;
