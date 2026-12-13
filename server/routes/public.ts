import express from 'express';
import crypto from 'crypto';
import db from '../db.ts';
import { serializeProduct, type ProductRow } from '../serializers.ts';
import { verifyCustomerFromRequest } from '../auth.ts';

const router = express.Router();

router.get('/storefront', (_req, res) => {
  const hpRow = db.prepare('SELECT content_json FROM homepage_content WHERE id = 1').get() as
    | { content_json: string }
    | undefined;
  const wsRow = db.prepare('SELECT settings_json FROM website_settings WHERE id = 1').get() as
    | { settings_json: string }
    | undefined;
  const categories = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_slug = c.slug AND p.is_active = 1) as product_count
       FROM categories c
       WHERE c.is_active = 1
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all();

  res.json({
    homepage: hpRow ? JSON.parse(hpRow.content_json) : null,
    settings: wsRow ? JSON.parse(wsRow.settings_json) : null,
    categories,
  });
});

router.get('/products', (req, res) => {
  const {
    type,
    category,
    search,
    size,
    color,
    flavor,
    collection,
    minPrice,
    maxPrice,
    inStock,
    isNew,
    isBestSeller,
    isFeatured,
    sort,
  } = req.query as Record<string, string | undefined>;

  const clauses: string[] = ['is_active = 1'];
  const params: (string | number)[] = [];

  if (type === 'apparel' || type === 'supplements') {
    clauses.push('type = ?');
    params.push(type);
  }
  if (category) {
    clauses.push('category_slug = ?');
    params.push(category);
  }
  if (collection) {
    clauses.push('collection_name = ?');
    params.push(collection);
  }
  if (isNew === 'true') {
    clauses.push('is_new_arrival = 1');
  }
  if (isBestSeller === 'true') {
    clauses.push('is_best_seller = 1');
  }
  if (isFeatured === 'true') {
    clauses.push('is_featured = 1');
  }
  if (inStock === 'true') {
    clauses.push('stock > 0');
  }
  if (minPrice && !Number.isNaN(Number(minPrice))) {
    clauses.push('price_qar >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    clauses.push('price_qar <= ?');
    params.push(Number(maxPrice));
  }
  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    clauses.push(
      '(name_en LIKE ? OR name_ar LIKE ? OR description_en LIKE ? OR description_ar LIKE ? OR sku LIKE ? OR brand LIKE ?)'
    );
    params.push(q, q, q, q, q, q);
  }

  let orderBy = 'is_featured DESC, id DESC';
  if (sort === 'price-asc') orderBy = 'price_qar ASC';
  else if (sort === 'price-desc') orderBy = 'price_qar DESC';
  else if (sort === 'newest') orderBy = 'is_new_arrival DESC, id DESC';
  else if (sort === 'best-selling') orderBy = 'is_best_seller DESC, id DESC';

  const rows = db
    .prepare(`SELECT * FROM products WHERE ${clauses.join(' AND ')} ORDER BY ${orderBy}`)
    .all(...params) as ProductRow[];

  let serialized = rows.map(serializeProduct);

  if (size) {
    serialized = serialized.filter((p) => p.sizes.includes(size));
  }
  if (color) {
    const cLower = color.toLowerCase();
    serialized = serialized.filter((p) =>
      p.colors.some((c) => c.nameEn.toLowerCase() === cLower || c.nameAr === color)
    );
  }
  if (flavor) {
    const fLower = flavor.toLowerCase();
    serialized = serialized.filter((p) =>
      p.flavors.some((f) => f.nameEn.toLowerCase() === fLower || f.nameAr === flavor)
    );
  }

  const total = serialized.length;
  const rawLimit = req.query.limit as string | undefined;
  const limit =
    rawLimit === 'all'
      ? Math.max(1, total)
      : Math.max(1, Math.min(48, Number(rawLimit) || 12));
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, Number(req.query.page) || 1));
  const start = (page - 1) * limit;
  const paged = rawLimit === 'all' ? serialized : serialized.slice(start, start + limit);

  res.json({
    products: paged,
    pagination: { page, limit, total, totalPages },
  });
});

router.get('/products/:slug', (req, res) => {
  const row = db
    .prepare('SELECT * FROM products WHERE slug = ? AND is_active = 1')
    .get(req.params.slug) as ProductRow | undefined;

  if (!row) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const reviews = db
    .prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC')
    .all(row.id);

  const relatedRows = db
    .prepare(
      'SELECT * FROM products WHERE is_active = 1 AND id != ? AND (category_slug = ? OR type = ?) ORDER BY is_featured DESC, id DESC LIMIT 4'
    )
    .all(row.id, row.category_slug, row.type) as ProductRow[];

  res.json({
    product: serializeProduct(row),
    reviews,
    relatedProducts: relatedRows.map(serializeProduct),
  });
});

router.post('/products/:slug/reviews', (req, res) => {
  const row = db
    .prepare('SELECT id FROM products WHERE slug = ? AND is_active = 1')
    .get(req.params.slug) as { id: number } | undefined;
  if (!row) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  const { authorName, rating, title, comment } = req.body || {};
  const numericRating = Number(rating);
  if (
    typeof authorName !== 'string' ||
    !authorName.trim() ||
    typeof comment !== 'string' ||
    !comment.trim() ||
    Number.isNaN(numericRating) ||
    numericRating < 1 ||
    numericRating > 5
  ) {
    return res.status(400).json({ error: 'Please provide your name, rating (1-5), and review comment.' });
  }

  const customer = verifyCustomerFromRequest(req);
  const result = db
    .prepare(
      `INSERT INTO reviews (product_id, customer_id, author_name, rating, title, comment, verified_purchase)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      row.id,
      customer?.customerId ?? null,
      authorName.trim().slice(0, 80),
      Math.round(numericRating),
      typeof title === 'string' ? title.trim().slice(0, 120) : '',
      comment.trim().slice(0, 1200),
      customer ? 1 : 0
    );

  const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ review: created });
});

router.post('/coupons/validate', (req, res) => {
  const { code, subtotalQar } = req.body || {};
  if (typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ error: 'Coupon code is required.' });
  }
  const coupon = db
    .prepare('SELECT * FROM coupons WHERE UPPER(code) = UPPER(?) AND is_active = 1')
    .get(code.trim()) as
    | {
        id: number;
        code: string;
        discount_type: 'percentage' | 'fixed';
        discount_value: number;
        min_order_qar: number;
        expires_at: string | null;
        usage_limit: number;
        used_count: number;
      }
    | undefined;

  if (!coupon) {
    return res.status(404).json({ error: 'Invalid or inactive coupon code.' });
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return res.status(400).json({ error: 'This coupon has expired.' });
  }
  if (coupon.used_count >= coupon.usage_limit) {
    return res.status(400).json({ error: 'This coupon has reached its usage limit.' });
  }
  const sub = Number(subtotalQar) || 0;
  if (sub < coupon.min_order_qar) {
    return res.status(400).json({
      error: `Minimum order of QAR ${coupon.min_order_qar} required for this coupon.`,
    });
  }

  const discountQar =
    coupon.discount_type === 'percentage'
      ? Math.round((sub * coupon.discount_value) / 100)
      : Math.min(sub, coupon.discount_value);

  res.json({
    valid: true,
    code: coupon.code,
    discountType: coupon.discount_type,
    discountValue: coupon.discount_value,
    discountQar,
  });
});

router.post('/orders', (req, res) => {
  const {
    customerName,
    email,
    phone,
    whatsapp,
    country,
    city,
    area,
    streetAddress,
    buildingNumber,
    apartmentNumber,
    deliveryInstructions,
    items,
    couponCode,
    paymentMethod,
  } = req.body || {};

  if (
    !customerName ||
    !email ||
    !phone ||
    !whatsapp ||
    !city ||
    !area ||
    !streetAddress ||
    !buildingNumber ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return res.status(400).json({ error: 'Please complete all required delivery fields and cart items.' });
  }

  const allowedMethods = ['cod', 'visa', 'mastercard', 'apple_pay'];
  if (!allowedMethods.includes(paymentMethod)) {
    return res.status(400).json({ error: 'Unsupported payment method.' });
  }

  const wsRow = db.prepare('SELECT settings_json FROM website_settings WHERE id = 1').get() as
    | { settings_json: string }
    | undefined;
  const settings = wsRow ? JSON.parse(wsRow.settings_json) : {};
  if (settings.storeAvailable === false) {
    return res.status(503).json({ error: 'Store checkout is temporarily paused by administrator.' });
  }
  if (settings.paymentMethods && settings.paymentMethods[paymentMethod] === false) {
    return res.status(400).json({ error: 'Selected payment method is currently disabled.' });
  }

  const customer = verifyCustomerFromRequest(req);
  const gatewayConfigured = Boolean(
    process.env.PAYMENT_GATEWAY_SECRET_KEY && process.env.PAYMENT_GATEWAY_PROVIDER
  );

  try {
    const result = db.transaction(() => {
      let subtotalQar = 0;
      const snapshotItems: Array<{
        productId: number;
        sku: string;
        slug: string;
        type: string;
        nameEn: string;
        nameAr: string;
        priceQar: number;
        quantity: number;
        selectedSize: string;
        selectedColor: string;
        selectedFlavor: string;
        imageUrl: string;
      }> = [];

      for (const reqItem of items) {
        const qty = Math.max(1, Math.min(50, Math.floor(Number(reqItem.quantity) || 1)));
        const prod = db
          .prepare('SELECT * FROM products WHERE id = ? AND is_active = 1')
          .get(Number(reqItem.productId)) as ProductRow | undefined;
        if (!prod) {
          throw new Error(`Product ID ${reqItem.productId} is no longer available.`);
        }
        if (prod.stock < qty) {
          throw new Error(`Insufficient stock for ${prod.name_en} (${prod.stock} left).`);
        }

        const imgs = JSON.parse(prod.images_json || '[]') as string[];
        subtotalQar += prod.price_qar * qty;
        snapshotItems.push({
          productId: prod.id,
          sku: prod.sku,
          slug: prod.slug,
          type: prod.type,
          nameEn: prod.name_en,
          nameAr: prod.name_ar,
          priceQar: prod.price_qar,
          quantity: qty,
          selectedSize: String(reqItem.selectedSize || ''),
          selectedColor: String(reqItem.selectedColor || ''),
          selectedFlavor: String(reqItem.selectedFlavor || ''),
          imageUrl: imgs[0] || '',
        });
      }

      // Coupon validation on server
      let discountQar = 0;
      let appliedCoupon = '';
      if (typeof couponCode === 'string' && couponCode.trim()) {
        const coupon = db
          .prepare('SELECT * FROM coupons WHERE UPPER(code) = UPPER(?) AND is_active = 1')
          .get(couponCode.trim()) as
          | {
              id: number;
              code: string;
              discount_type: 'percentage' | 'fixed';
              discount_value: number;
              min_order_qar: number;
              expires_at: string | null;
              usage_limit: number;
              used_count: number;
            }
          | undefined;

        if (
          coupon &&
          (!coupon.expires_at || new Date(coupon.expires_at) >= new Date()) &&
          coupon.used_count < coupon.usage_limit &&
          subtotalQar >= coupon.min_order_qar
        ) {
          discountQar =
            coupon.discount_type === 'percentage'
              ? Math.round((subtotalQar * coupon.discount_value) / 100)
              : Math.min(subtotalQar, coupon.discount_value);
          appliedCoupon = coupon.code;
          db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?').run(coupon.id);
        }
      }

      const threshold = Number(settings.freeShippingThresholdQar ?? 350);
      const baseShipping = Number(settings.shippingFeeQar ?? 25);
      const shippingQar = subtotalQar - discountQar >= threshold ? 0 : baseShipping;
      const totalQar = Math.max(0, subtotalQar - discountQar + shippingQar);

      // Payment status integrity: never fake 'paid' for online gateways without server verification
      const paymentStatus = paymentMethod === 'cod' ? 'pending' : 'awaiting_gateway';
      const orderStatus = paymentMethod === 'cod' ? 'Confirmed' : 'Pending';

      // Deduct stock only on confirmed COD orders or reserve cleanly
      for (const item of snapshotItems) {
        const current = db
          .prepare('SELECT stock FROM products WHERE id = ?')
          .get(item.productId) as { stock: number };
        const newStock = current.stock - item.quantity;
        db.prepare("UPDATE products SET stock = ?, updated_at = datetime('now') WHERE id = ?").run(
          newStock,
          item.productId
        );
        db.prepare(
          `INSERT INTO inventory_logs (product_id, sku, product_name, change_delta, previous_stock, new_stock, reason, actor_email)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          item.productId,
          item.sku,
          item.nameEn,
          -item.quantity,
          current.stock,
          newStock,
          'Customer Order Placement',
          String(email).trim()
        );
      }

      const orderNumber = `ATX-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString('hex')
        .toUpperCase()}`;

      const orderInsert = db
        .prepare(
          `INSERT INTO orders (
            order_number, customer_id, customer_name, email, phone, whatsapp,
            country, city, area, street_address, building_number, apartment_number,
            delivery_instructions, items_snapshot_json, subtotal_qar, shipping_qar,
            discount_qar, coupon_code, total_qar, payment_method, payment_status, order_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          orderNumber,
          customer?.customerId ?? null,
          String(customerName).trim(),
          String(email).trim().toLowerCase(),
          String(phone).trim(),
          String(whatsapp).trim(),
          String(country || 'Qatar').trim(),
          String(city).trim(),
          String(area).trim(),
          String(streetAddress).trim(),
          String(buildingNumber).trim(),
          String(apartmentNumber || '').trim(),
          String(deliveryInstructions || '').trim(),
          JSON.stringify(snapshotItems),
          subtotalQar,
          shippingQar,
          discountQar,
          appliedCoupon,
          totalQar,
          paymentMethod,
          paymentStatus,
          orderStatus
        );

      const orderId = Number(orderInsert.lastInsertRowid);

      db.prepare(
        `INSERT INTO payment_records (order_id, provider, payment_method, amount_qar, currency, status, raw_status_note)
         VALUES (?, ?, ?, ?, 'QAR', ?, ?)`
      ).run(
        orderId,
        paymentMethod === 'cod'
          ? 'cash_on_delivery'
          : gatewayConfigured
          ? String(process.env.PAYMENT_GATEWAY_PROVIDER)
          : 'gateway_unconfigured',
        paymentMethod,
        totalQar,
        paymentStatus,
        paymentMethod === 'cod'
          ? 'Cash on Delivery scheduled upon courier handoff in Qatar.'
          : gatewayConfigured
          ? 'Payment session initialized; awaiting gateway webhook confirmation.'
          : 'Online payment gateway credentials not configured in environment variables.'
      );

      const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
      return createdOrder;
    })();

    res.status(201).json({
      order: result,
      gatewayConfigured,
      requiredGatewayCredentials:
        paymentMethod !== 'cod' && !gatewayConfigured
          ? [
              'PAYMENT_GATEWAY_PROVIDER',
              'PAYMENT_GATEWAY_SECRET_KEY',
              'PAYMENT_GATEWAY_PUBLIC_KEY',
              'PAYMENT_WEBHOOK_SECRET',
            ]
          : [],
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to place order.' });
  }
});

// Verified webhook endpoint for Qatar payment gateway (HMAC SHA-256 signature verification)
router.post('/payments/webhook', (req, res) => {
  const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({
      error: 'PAYMENT_WEBHOOK_SECRET is not configured on the server.',
    });
  }
  const signature = req.headers['x-athlotex-signature'];
  if (typeof signature !== 'string') {
    return res.status(401).json({ error: 'Missing webhook signature.' });
  }
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(JSON.stringify(req.body || {}))
    .digest('hex');

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return res.status(401).json({ error: 'Invalid webhook signature.' });
  }

  const { orderNumber, status, gatewayReference } = req.body || {};
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber) as
    | { id: number }
    | undefined;
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  if (status === 'paid') {
    db.prepare(
      `UPDATE orders SET payment_status = 'paid', order_status = 'Confirmed', updated_at = datetime('now') WHERE id = ?`
    ).run(order.id);
    db.prepare(
      `INSERT INTO payment_records (order_id, provider, payment_method, amount_qar, status, gateway_reference, raw_status_note)
       SELECT id, ?, payment_method, total_qar, 'paid', ?, 'Verified via server webhook' FROM orders WHERE id = ?`
    ).run(
      process.env.PAYMENT_GATEWAY_PROVIDER || 'gateway',
      String(gatewayReference || ''),
      order.id
    );
  }
  res.json({ received: true });
});

router.get('/orders/track', (req, res) => {
  const { orderNumber, email } = req.query as { orderNumber?: string; email?: string };
  if (!orderNumber || !email) {
    return res.status(400).json({ error: 'Order number and email are required.' });
  }
  const order = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?) AND LOWER(email) = LOWER(?)')
    .get(orderNumber.trim(), email.trim());

  if (!order) {
    return res.status(404).json({ error: 'No matching order found. Please verify your order number and email.' });
  }
  res.json({ order });
});

router.post('/newsletter', (req, res) => {
  const { email, language } = req.body || {};
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  db.prepare(
    `INSERT OR IGNORE INTO newsletter_subscribers (email, language) VALUES (?, ?)`
  ).run(email.trim().toLowerCase(), language === 'ar' ? 'ar' : 'en');
  res.status(201).json({ subscribed: true });
});

router.post('/contact', (req, res) => {
  const { name, email, phone, subject, message } = req.body || {};
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All contact fields are required.' });
  }
  db.prepare(
    `INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)`
  ).run(
    String(name).trim(),
    String(email).trim(),
    String(phone || '').trim(),
    String(subject).trim(),
    String(message).trim()
  );
  res.status(201).json({ sent: true });
});

router.post('/gym-partnerships', (req, res) => {
  const {
    gymName,
    contactPerson,
    businessEmail,
    phone,
    whatsapp,
    gymLocation,
    instagramUrl,
    facebookUrl,
    partnershipType,
    estimatedMembers,
    message,
  } = req.body || {};

  if (
    typeof gymName !== 'string' ||
    !gymName.trim() ||
    typeof contactPerson !== 'string' ||
    !contactPerson.trim() ||
    typeof businessEmail !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail.trim()) ||
    typeof phone !== 'string' ||
    !phone.trim() ||
    typeof whatsapp !== 'string' ||
    !whatsapp.trim() ||
    typeof gymLocation !== 'string' ||
    !gymLocation.trim() ||
    typeof partnershipType !== 'string' ||
    !partnershipType.trim() ||
    typeof message !== 'string' ||
    !message.trim()
  ) {
    return res.status(400).json({
      error: 'Please complete all required gym partnership fields with a valid business email.',
    });
  }

  const r = db
    .prepare(
      `INSERT INTO gym_partnerships (
        gym_name, contact_person, business_email, phone, whatsapp, gym_location,
        instagram_url, facebook_url, partnership_type, estimated_members, message
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      gymName.trim().slice(0, 120),
      contactPerson.trim().slice(0, 100),
      businessEmail.trim().toLowerCase().slice(0, 120),
      phone.trim().slice(0, 40),
      whatsapp.trim().slice(0, 40),
      gymLocation.trim().slice(0, 160),
      typeof instagramUrl === 'string' ? instagramUrl.trim().slice(0, 200) : '',
      typeof facebookUrl === 'string' ? facebookUrl.trim().slice(0, 200) : '',
      partnershipType.trim().slice(0, 80),
      typeof estimatedMembers === 'string' ? estimatedMembers.trim().slice(0, 60) : '',
      message.trim().slice(0, 2000)
    );

  res.status(201).json({ submitted: true, id: r.lastInsertRowid });
});

export default router;
