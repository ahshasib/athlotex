import {
  defaultHomepageContent,
  defaultWebsiteSettings,
  seedCategories,
  seedCoupons,
  seedMediaAssets,
  seedOrders,
  seedPartnerships,
  seedProducts,
  seedReviews,
  seedSubscribers,
} from '../data/seedCatalog';
import type {
  AdminReview,
  Category,
  ContactMessageRecord,
  CouponRecord,
  Customer,
  GymPartnership,
  HomepageContent,
  InventoryLogRecord,
  MediaAsset,
  NewsletterSubscriber,
  Order,
  OrderSnapshotItem,
  PaginationMeta,
  Product,
  Review,
  WebsiteSettings,
} from '../types';

const STORAGE_KEY = 'athlotex_demo_store_v2';
const ADMIN_SESSION_KEY = 'athlotex_demo_admin_unlocked';
const CUSTOMER_SESSION_KEY = 'athlotex_demo_customer_id';

interface StoredCustomerRecord extends Customer {
  passwordDemo: string;
}

interface DemoDatabase {
  version: number;
  categories: Category[];
  products: Product[];
  reviews: Review[];
  orders: Order[];
  coupons: CouponRecord[];
  customers: StoredCustomerRecord[];
  wishlists: Record<number, number[]>;
  partnerships: GymPartnership[];
  subscribers: NewsletterSubscriber[];
  messages: ContactMessageRecord[];
  media: MediaAsset[];
  inventoryLogs: InventoryLogRecord[];
  homepage: HomepageContent;
  settings: WebsiteSettings;
}

function createInitialDb(): DemoDatabase {
  return {
    version: 2,
    categories: structuredClone(seedCategories),
    products: structuredClone(seedProducts),
    reviews: structuredClone(seedReviews),
    orders: structuredClone(seedOrders),
    coupons: structuredClone(seedCoupons),
    customers: [],
    wishlists: {},
    partnerships: structuredClone(seedPartnerships),
    subscribers: structuredClone(seedSubscribers),
    messages: [],
    media: structuredClone(seedMediaAssets),
    inventoryLogs: [],
    homepage: structuredClone(defaultHomepageContent),
    settings: structuredClone(defaultWebsiteSettings),
  };
}

function readDb(): DemoDatabase {
  if (typeof window === 'undefined') return createInitialDb();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialDb();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as DemoDatabase;
    if (!parsed || parsed.version !== 2 || !Array.isArray(parsed.products)) {
      const initial = createInitialDb();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    let migrated = false;
    if (
      parsed.homepage?.hero &&
      (!parsed.homepage.hero.videoUrl ||
        parsed.homepage.hero.videoUrl.includes('athlotex_hero_campaign.mp4') ||
        parsed.homepage.hero.videoUrl.includes('athlotex_hero_reel.mp4') ||
        parsed.homepage.hero.videoUrl.includes('athlotex_hero_models_reel.mp4') ||
        parsed.homepage.hero.videoUrl.includes('athlotex_hero_indoor_reel.mp4') ||
        parsed.homepage.hero.videoUrl.includes('1211__2__a4ec6ed1.mp4') ||
        parsed.homepage.hero.videoUrl.includes('hero-three-video-background_14a4f9fc.mp4'))
    ) {
      parsed.homepage.hero.videoUrl = defaultHomepageContent.hero.videoUrl;
      parsed.homepage.hero.posterImageUrl = defaultHomepageContent.hero.posterImageUrl;
      parsed.homepage.hero.heroImageUrl = defaultHomepageContent.hero.heroImageUrl;
      migrated = true;
    }
    if (
      parsed.homepage?.supplementCampaign &&
      parsed.homepage.supplementCampaign.videoUrl?.includes('clean_cropped_1080p_e94bbb72.mp4')
    ) {
      parsed.homepage.supplementCampaign.videoUrl = '';
      if (!parsed.homepage.supplementCampaign.posterImageUrl) {
        parsed.homepage.supplementCampaign.posterImageUrl =
          defaultHomepageContent.supplementCampaign?.posterImageUrl || '';
      }
      migrated = true;
    }
    if (Array.isArray(parsed.products)) {
      let productsChanged = false;
      parsed.products = parsed.products.map((p) => {
        if (p.videoUrl?.includes('clean_cropped_1080p_e94bbb72.mp4')) {
          productsChanged = true;
          return { ...p, videoUrl: '' };
        }
        return p;
      });
      if (productsChanged) migrated = true;
    }
    if (Array.isArray(parsed.media)) {
      const prevLen = parsed.media.length;
      let mediaChanged = false;
      parsed.media = parsed.media
        .filter((m) => !m.url.includes('clean_cropped_1080p_e94bbb72.mp4'))
        .map((m) => {
          if (
            m.url.includes('athlotex_hero_campaign.mp4') ||
            m.url.includes('athlotex_hero_reel.mp4') ||
            m.url.includes('athlotex_hero_models_reel.mp4') ||
            m.url.includes('athlotex_hero_indoor_reel.mp4') ||
            m.url.includes('1211__2__a4ec6ed1.mp4') ||
            m.url.includes('hero-three-video-background_14a4f9fc.mp4')
          ) {
            mediaChanged = true;
            return { ...m, url: defaultHomepageContent.hero.videoUrl || m.url };
          }
          return m;
        });
      if (mediaChanged || parsed.media.length !== prevLen) migrated = true;
    }
    if (migrated) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return createInitialDb();
  }
}

function writeDb(db: DemoDatabase): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function resetDemoStore(): void {
  const fresh = createInitialDb();
  writeDb(fresh);
}

function paginate<T>(items: T[], page: number, limitParam: string | number | null): {
  items: T[];
  pagination: PaginationMeta;
} {
  const total = items.length;
  if (limitParam === 'all') {
    return {
      items,
      pagination: { page: 1, limit: Math.max(1, total), total, totalPages: 1 },
    };
  }
  const limit = Math.max(1, Math.min(100, Number(limitParam) || 12));
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.max(1, Math.min(page || 1, totalPages));
  const start = (safePage - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    pagination: { page: safePage, limit, total, totalPages },
  };
}

function csvCell(val: unknown): string {
  const str = String(val ?? '').replace(/"/g, '""');
  return `"${str}"`;
}

export function generateDemoCsv(type: 'orders' | 'inventory' | 'partnerships'): string {
  const db = readDb();
  if (type === 'orders') {
    const header = [
      'Order Number',
      'Customer',
      'Email',
      'Phone',
      'Area',
      'City',
      'Payment Method',
      'Payment Status',
      'Order Status',
      'Total QAR',
      'Created At',
    ].join(',');
    const rows = db.orders.map((o) =>
      [
        o.order_number,
        o.customer_name,
        o.email,
        o.phone,
        o.area,
        o.city,
        o.payment_method,
        o.payment_status,
        o.order_status,
        o.total_qar,
        o.created_at,
      ]
        .map(csvCell)
        .join(',')
    );
    return [header, ...rows].join('\n');
  }

  if (type === 'inventory') {
    const header = ['SKU', 'Product Name', 'Category', 'Stock', 'Price QAR', 'Active'].join(',');
    const rows = db.products.map((p) =>
      [p.sku, p.nameEn, p.categorySlug, p.stock, p.priceQar, p.isActive ? 'Yes' : 'No']
        .map(csvCell)
        .join(',')
    );
    return [header, ...rows].join('\n');
  }

  const header = [
    'Gym Name',
    'Contact',
    'Email',
    'Phone',
    'Location',
    'Partnership Type',
    'Members',
    'Status',
    'Submitted',
  ].join(',');
  const rows = db.partnerships.map((p) =>
    [
      p.gym_name,
      p.contact_person,
      p.business_email,
      p.phone,
      p.gym_location,
      p.partnership_type,
      p.estimated_members,
      p.status,
      p.created_at,
    ]
      .map(csvCell)
      .join(',')
  );
  return [header, ...rows].join('\n');
}

function getCurrentCustomerId(): number | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(CUSTOMER_SESSION_KEY);
  const id = Number(raw);
  return Number.isFinite(id) && id > 0 ? id : null;
}

export async function dispatchDemoRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = new URL(path, 'https://athlotex.demo');
  const pathname = url.pathname;
  const params = url.searchParams;
  const method = (options.method || 'GET').toUpperCase();

  let bodyObj: Record<string, unknown> = {};
  if (options.body && typeof options.body === 'string') {
    try {
      bodyObj = JSON.parse(options.body) as Record<string, unknown>;
    } catch {
      bodyObj = {};
    }
  }

  const db = readDb();
  const nowIso = new Date().toISOString();

  // ---------------- STOREFRONT CONFIG ----------------
  if ((pathname === '/api/storefront' || pathname === '/api/storefront/config') && method === 'GET') {
    const categoriesWithCounts = db.categories
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((cat) => ({
        ...cat,
        product_count: db.products.filter(
          (p) => p.isActive && p.categorySlug === cat.slug
        ).length,
      }));
    return {
      homepage: db.homepage,
      settings: db.settings,
      categories: categoriesWithCounts,
    } as T;
  }

  // ---------------- PRODUCTS ----------------
  if (pathname === '/api/products' && method === 'GET') {
    let list = db.products.filter((p) => p.isActive);

    const type = params.get('type');
    const category = params.get('category');
    const collection = params.get('collection');
    const search = params.get('search')?.trim().toLowerCase();
    const minPrice = params.get('minPrice') ? Number(params.get('minPrice')) : null;
    const maxPrice = params.get('maxPrice') ? Number(params.get('maxPrice')) : null;
    const size = params.get('size')?.trim();
    const isNew = params.get('new') || params.get('isNew');
    const isBest = params.get('best') || params.get('isBestSeller');
    const isFeatured = params.get('featured');
    const inStockOnly = params.get('inStock') === 'true';
    const sort = params.get('sort') || 'featured';

    if (type === 'apparel' || type === 'supplements') {
      list = list.filter((p) => p.type === type);
    }
    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }
    if (category) {
      // support friendly aliases
      const aliases: Record<string, string[]> = {
        'bcaa-amino-acids': ['bcaa-amino-acids', 'bcaa-eaa', 'amino-acids'],
        'vitamins-wellness': ['vitamins-wellness', 'vitamins-minerals', 'omega-3', 'fat-burners'],
        'hydration-recovery': ['hydration-recovery', 'electrolytes', 'protein-bars-snacks', 'other-supplements'],
        'whey-protein': ['whey-protein', 'isolate-protein'],
        polo: ['polo', 'polo-shirts'],
      };
      const matchSlugs = aliases[category] || [category];
      list = list.filter((p) => matchSlugs.includes(p.categorySlug));
    }
    if (collection) {
      list = list.filter((p) => p.collectionName.toLowerCase() === collection.toLowerCase());
    }
    if (search) {
      list = list.filter(
        (p) =>
          p.nameEn.toLowerCase().includes(search) ||
          p.nameAr.toLowerCase().includes(search) ||
          p.descriptionEn.toLowerCase().includes(search) ||
          p.sku.toLowerCase().includes(search) ||
          p.brand.toLowerCase().includes(search) ||
          p.categorySlug.toLowerCase().includes(search)
      );
    }
    if (minPrice !== null && !Number.isNaN(minPrice)) {
      list = list.filter((p) => p.priceQar >= minPrice);
    }
    if (maxPrice !== null && !Number.isNaN(maxPrice)) {
      list = list.filter((p) => p.priceQar <= maxPrice);
    }
    if (size) {
      list = list.filter((p) => p.sizes.some((s) => s.toLowerCase() === size.toLowerCase()));
    }
    if (isNew === 'true') list = list.filter((p) => p.isNewArrival);
    if (isBest === 'true') list = list.filter((p) => p.isBestSeller);
    if (isFeatured === 'true') list = list.filter((p) => p.isFeatured);

    if (sort === 'price-asc') {
      list = list.slice().sort((a, b) => a.priceQar - b.priceQar);
    } else if (sort === 'price-desc') {
      list = list.slice().sort((a, b) => b.priceQar - a.priceQar);
    } else if (sort === 'newest') {
      list = list
        .slice()
        .sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival) || b.id - a.id);
    } else if (sort === 'best-selling') {
      list = list
        .slice()
        .sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || (b.reviewCount || 0) - (a.reviewCount || 0));
    } else {
      list = list
        .slice()
        .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || Number(b.isBestSeller) - Number(a.isBestSeller));
    }

    const page = Number(params.get('page')) || 1;
    const limitParam = params.get('limit') || '12';
    const paged = paginate(list, page, limitParam);
    return { products: paged.items, pagination: paged.pagination } as T;
  }

  if (pathname.startsWith('/api/products/') && pathname.endsWith('/reviews') && method === 'POST') {
    const slug = decodeURIComponent(pathname.slice('/api/products/'.length, -'/reviews'.length));
    const product = db.products.find((p) => p.slug === slug);
    if (!product) throw new Error('Product not found');
    const review: Review = {
      id: Date.now(),
      product_id: product.id,
      author_name: String(bodyObj.authorName || '').trim() || 'Athlete',
      rating: Math.max(1, Math.min(5, Number(bodyObj.rating) || 5)),
      title: String(bodyObj.title || '').trim(),
      comment: String(bodyObj.comment || '').trim(),
      verified_purchase: 1,
      created_at: nowIso,
    };
    db.reviews.unshift(review);
    const prodRevs = db.reviews.filter((r) => r.product_id === product.id);
    product.reviewCount = prodRevs.length;
    product.rating = Number(
      (prodRevs.reduce((s, r) => s + r.rating, 0) / Math.max(1, prodRevs.length)).toFixed(1)
    );
    writeDb(db);
    return { review } as T;
  }

  if (pathname.startsWith('/api/products/') && method === 'GET') {
    const slug = decodeURIComponent(pathname.slice('/api/products/'.length));
    const product = db.products.find((p) => p.slug === slug);
    if (!product) throw new Error('Product not found');
    const reviews = db.reviews.filter((r) => r.product_id === product.id);
    const related = db.products
      .filter((p) => p.isActive && p.id !== product.id && (p.categorySlug === product.categorySlug || p.type === product.type))
      .slice(0, 4);
    return { product, reviews, related, relatedProducts: related } as T;
  }

  // ---------------- COUPONS VALIDATE ----------------
  if (pathname === '/api/coupons/validate' && method === 'POST') {
    const code = String(bodyObj.code || '').trim().toUpperCase();
    const subtotalQar = Number(bodyObj.subtotalQar) || 0;
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code && c.is_active);
    if (!coupon) throw new Error('Invalid or inactive coupon code.');
    if (subtotalQar < coupon.min_order_qar) {
      throw new Error(`Minimum order of QAR ${coupon.min_order_qar} required for ${coupon.code}.`);
    }
    const discountQar =
      coupon.discount_type === 'percentage'
        ? Math.round((subtotalQar * coupon.discount_value) / 100)
        : Math.min(subtotalQar, coupon.discount_value);
    return { code: coupon.code, discountQar } as T;
  }

  // ---------------- ORDERS ----------------
  if (pathname === '/api/orders' && method === 'POST') {
    if (!db.settings.storeAvailable) {
      throw new Error('Checkout is currently paused in Admin Settings.');
    }
    const rawItems = (bodyObj.items as Array<{
      productId: number;
      quantity: number;
      selectedSize?: string;
      selectedColor?: string;
      selectedFlavor?: string;
    }>) || [];
    if (rawItems.length === 0) throw new Error('Your shopping bag is empty.');

    const snapshotItems: OrderSnapshotItem[] = [];
    let subtotalQar = 0;

    for (const reqItem of rawItems) {
      const prod = db.products.find((p) => p.id === reqItem.productId);
      if (!prod) continue;
      const qty = Math.max(1, Number(reqItem.quantity) || 1);
      if (prod.stock > 0) {
        prod.stock = Math.max(0, prod.stock - qty);
      }
      subtotalQar += prod.priceQar * qty;
      snapshotItems.push({
        productId: prod.id,
        sku: prod.sku,
        slug: prod.slug,
        type: prod.type,
        nameEn: prod.nameEn,
        nameAr: prod.nameAr,
        priceQar: prod.priceQar,
        quantity: qty,
        selectedSize: reqItem.selectedSize || '',
        selectedColor: reqItem.selectedColor || '',
        selectedFlavor: reqItem.selectedFlavor || '',
        imageUrl: prod.images[0] || '',
      });
    }

    let discountQar = 0;
    const couponCode = String(bodyObj.couponCode || '').trim().toUpperCase();
    if (couponCode) {
      const c = db.coupons.find((cp) => cp.code.toUpperCase() === couponCode && cp.is_active);
      if (c && subtotalQar >= c.min_order_qar) {
        discountQar =
          c.discount_type === 'percentage'
            ? Math.round((subtotalQar * c.discount_value) / 100)
            : Math.min(subtotalQar, c.discount_value);
        c.used_count += 1;
      }
    }

    const netAfterDiscount = Math.max(0, subtotalQar - discountQar);
    const shippingQar =
      netAfterDiscount >= db.settings.freeShippingThresholdQar ? 0 : db.settings.shippingFeeQar;
    const totalQar = netAfterDiscount + shippingQar;

    const paymentMethod = (bodyObj.paymentMethod as Order['payment_method']) || 'cod';
    const orderNumber = `ATX-${new Date().getFullYear()}-${String(
      Math.floor(100000 + Math.random() * 899999)
    )}`;

    const newOrder: Order = {
      id: Date.now(),
      order_number: orderNumber,
      customer_id: getCurrentCustomerId(),
      customer_name: String(bodyObj.customerName || ''),
      email: String(bodyObj.email || ''),
      phone: String(bodyObj.phone || ''),
      whatsapp: String(bodyObj.whatsapp || bodyObj.phone || ''),
      country: 'Qatar',
      city: String(bodyObj.city || 'Doha'),
      area: String(bodyObj.area || ''),
      street_address: String(bodyObj.streetAddress || ''),
      building_number: String(bodyObj.buildingNumber || ''),
      apartment_number: String(bodyObj.apartmentNumber || ''),
      delivery_instructions: String(bodyObj.deliveryInstructions || ''),
      items_snapshot_json: JSON.stringify(snapshotItems),
      subtotal_qar: subtotalQar,
      shipping_qar: shippingQar,
      discount_qar: discountQar,
      coupon_code: couponCode,
      total_qar: totalQar,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'cod' ? 'pending' : 'paid',
      order_status: paymentMethod === 'cod' ? 'Pending' : 'Confirmed',
      created_at: nowIso,
      updated_at: nowIso,
    };

    db.orders.unshift(newOrder);
    writeDb(db);

    return { order: newOrder, items: snapshotItems } as T;
  }

  if (pathname === '/api/orders/track' && method === 'GET') {
    const orderNumber = (params.get('orderNumber') || '').trim().toUpperCase();
    const email = (params.get('email') || '').trim().toLowerCase();
    const found = db.orders.find(
      (o) => o.order_number.toUpperCase() === orderNumber && o.email.toLowerCase() === email
    );
    if (!found) throw new Error('No order found matching that Order # and email.');
    return { order: found } as T;
  }

  // ---------------- COMMUNITY: NEWSLETTER / CONTACT / GYM PARTNERSHIPS ----------------
  if (pathname === '/api/newsletter' && method === 'POST') {
    const email = String(bodyObj.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) throw new Error('Please enter a valid email address.');
    if (!db.subscribers.some((s) => s.email.toLowerCase() === email)) {
      db.subscribers.unshift({
        id: Date.now(),
        email,
        language: String(bodyObj.language || 'en'),
        created_at: nowIso,
      });
      writeDb(db);
    }
    return { ok: true } as T;
  }

  if (pathname === '/api/contact' && method === 'POST') {
    db.messages.unshift({
      id: Date.now(),
      name: String(bodyObj.name || ''),
      email: String(bodyObj.email || ''),
      phone: String(bodyObj.phone || ''),
      subject: String(bodyObj.subject || ''),
      message: String(bodyObj.message || ''),
      created_at: nowIso,
    });
    writeDb(db);
    return { ok: true } as T;
  }

  if (pathname === '/api/gym-partnerships' && method === 'POST') {
    const rec: GymPartnership = {
      id: Date.now(),
      gym_name: String(bodyObj.gymName || ''),
      contact_person: String(bodyObj.contactPerson || ''),
      business_email: String(bodyObj.businessEmail || ''),
      phone: String(bodyObj.phone || ''),
      whatsapp: String(bodyObj.whatsapp || ''),
      gym_location: String(bodyObj.gymLocation || ''),
      instagram_url: String(bodyObj.instagramUrl || ''),
      facebook_url: String(bodyObj.facebookUrl || ''),
      partnership_type: String(bodyObj.partnershipType || 'Gym Partnership'),
      estimated_members: String(bodyObj.estimatedMembers || ''),
      message: String(bodyObj.message || ''),
      status: 'Pending',
      internal_notes: '',
      created_at: nowIso,
      updated_at: nowIso,
    };
    db.partnerships.unshift(rec);
    writeDb(db);
    return { partnership: rec } as T;
  }

  // ---------------- CUSTOMER AUTH & PROFILE (DEMO LOCALSTORAGE) ----------------
  if (pathname === '/api/auth/me' && method === 'GET') {
    const cid = getCurrentCustomerId();
    if (!cid) return { customer: null } as T;
    const found = db.customers.find((c) => c.id === cid);
    if (!found) return { customer: null } as T;
    return {
      customer: {
        id: found.id,
        fullName: found.fullName,
        email: found.email,
        phone: found.phone,
        whatsapp: found.whatsapp,
        addresses: found.addresses,
        createdAt: found.createdAt,
      },
    } as T;
  }

  if (pathname === '/api/auth/register' && method === 'POST') {
    const email = String(bodyObj.email || '').trim().toLowerCase();
    if (db.customers.some((c) => c.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists in Demo Mode.');
    }
    const created: StoredCustomerRecord = {
      id: Date.now(),
      fullName: String(bodyObj.fullName || 'ATHLOTEX Member'),
      email,
      phone: String(bodyObj.phone || ''),
      whatsapp: String(bodyObj.whatsapp || bodyObj.phone || ''),
      addresses: [],
      passwordDemo: String(bodyObj.password || ''),
      createdAt: nowIso,
    };
    db.customers.unshift(created);
    writeDb(db);
    window.localStorage.setItem(CUSTOMER_SESSION_KEY, String(created.id));
    return { customer: created } as T;
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const email = String(bodyObj.email || '').trim().toLowerCase();
    const pass = String(bodyObj.password || '');
    const found = db.customers.find((c) => c.email.toLowerCase() === email);
    if (!found || (found.passwordDemo && found.passwordDemo !== pass)) {
      throw new Error('Invalid email or password.');
    }
    window.localStorage.setItem(CUSTOMER_SESSION_KEY, String(found.id));
    return { customer: found } as T;
  }

  if (pathname === '/api/auth/forgot-password' && method === 'POST') {
    return {
      message: 'Demo Mode: Passwords are stored locally in your browser. Register a fresh account anytime.',
    } as T;
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    window.localStorage.removeItem(CUSTOMER_SESSION_KEY);
    return { ok: true } as T;
  }

  if (pathname === '/api/customer/profile' && method === 'PUT') {
    const cid = getCurrentCustomerId();
    const found = db.customers.find((c) => c.id === cid);
    if (!found) throw new Error('Not signed in');
    found.fullName = String(bodyObj.fullName || found.fullName);
    found.phone = String(bodyObj.phone || found.phone);
    found.whatsapp = String(bodyObj.whatsapp || found.whatsapp);
    if (Array.isArray(bodyObj.addresses)) {
      found.addresses = bodyObj.addresses as Customer['addresses'];
    }
    writeDb(db);
    return { customer: found } as T;
  }

  if (pathname === '/api/customer/orders' && method === 'GET') {
    const cid = getCurrentCustomerId();
    const found = db.customers.find((c) => c.id === cid);
    const list = found
      ? db.orders.filter(
          (o) => o.customer_id === cid || o.email.toLowerCase() === found.email.toLowerCase()
        )
      : [];
    const paged = paginate(list, Number(params.get('page')) || 1, params.get('limit') || '8');
    return { orders: paged.items, pagination: paged.pagination } as T;
  }

  if (pathname === '/api/customer/wishlist' && method === 'GET') {
    const cid = getCurrentCustomerId();
    if (!cid) return { productIds: [], products: [], pagination: { page: 1, limit: 8, total: 0, totalPages: 1 } } as T;
    const ids = db.wishlists[cid] || [];
    const matched = db.products.filter((p) => ids.includes(p.id));
    const paged = paginate(matched, Number(params.get('page')) || 1, params.get('limit') || '8');
    return { productIds: ids, products: paged.items, pagination: paged.pagination } as T;
  }

  if (pathname.startsWith('/api/customer/wishlist/') && method === 'POST') {
    const pid = Number(pathname.slice('/api/customer/wishlist/'.length));
    const cid = getCurrentCustomerId();
    if (!cid) return { productIds: [] } as T;
    const list = new Set(db.wishlists[cid] || []);
    if (list.has(pid)) list.delete(pid);
    else list.add(pid);
    db.wishlists[cid] = Array.from(list);
    writeDb(db);
    return { productIds: db.wishlists[cid] } as T;
  }

  // ---------------- ADMIN DEMO MODE ----------------
  if (pathname === '/api/admin/auth/status' && method === 'GET') {
    const unlocked = window.localStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    return {
      authenticated: unlocked,
      needsSetup: false,
      authorizedEmail: 'athlotexadmin@gmail.com',
      email: unlocked ? 'athlotexadmin@gmail.com' : null,
    } as T;
  }

  if ((pathname === '/api/admin/auth/login' || pathname === '/api/admin/auth/setup') && method === 'POST') {
    window.localStorage.setItem(ADMIN_SESSION_KEY, 'true');
    return { ok: true } as T;
  }

  if (pathname === '/api/admin/auth/logout' && method === 'POST') {
    window.localStorage.removeItem(ADMIN_SESSION_KEY);
    return { ok: true } as T;
  }

  if (pathname === '/api/admin/analytics' && method === 'GET') {
    const totalRevenueQar = db.orders
      .filter((o) => o.order_status !== 'Cancelled' && o.order_status !== 'Refunded')
      .reduce((s, o) => s + o.total_qar, 0);

    let apparelSalesQar = 0;
    let supplementsSalesQar = 0;
    const productStats: Record<string, { name: string; sku: string; units: number; revenueQar: number }> = {};
    const pmStats: Record<string, { method: string; count: number; totalQar: number }> = {};
    const monthlyStats: Record<string, { month: string; revenueQar: number; orders: number }> = {};

    for (const o of db.orders) {
      if (o.order_status === 'Cancelled' || o.order_status === 'Refunded') continue;
      const pmKey = o.payment_method;
      if (!pmStats[pmKey]) pmStats[pmKey] = { method: pmKey, count: 0, totalQar: 0 };
      pmStats[pmKey].count += 1;
      pmStats[pmKey].totalQar += o.total_qar;

      const mKey = o.created_at.slice(0, 7);
      if (!monthlyStats[mKey]) monthlyStats[mKey] = { month: mKey, revenueQar: 0, orders: 0 };
      monthlyStats[mKey].revenueQar += o.total_qar;
      monthlyStats[mKey].orders += 1;

      const snap = JSON.parse(o.items_snapshot_json || '[]') as OrderSnapshotItem[];
      for (const item of snap) {
        const lineTotal = item.priceQar * item.quantity;
        if (item.type === 'apparel') apparelSalesQar += lineTotal;
        else supplementsSalesQar += lineTotal;
        if (!productStats[item.sku]) {
          productStats[item.sku] = { name: item.nameEn, sku: item.sku, units: 0, revenueQar: 0 };
        }
        productStats[item.sku].units += item.quantity;
        productStats[item.sku].revenueQar += lineTotal;
      }
    }

    return {
      overview: {
        totalRevenueQar,
        totalOrders: db.orders.length,
        totalProducts: db.products.length,
        totalCustomers: db.customers.length,
        pendingOrders: db.orders.filter((o) => o.order_status === 'Pending').length,
        processingOrders: db.orders.filter((o) => o.order_status === 'Processing').length,
        shippedOrders: db.orders.filter((o) => o.order_status === 'Shipped').length,
        deliveredOrders: db.orders.filter((o) => o.order_status === 'Delivered').length,
        cancelledOrders: db.orders.filter((o) => o.order_status === 'Cancelled').length,
        lowStockProducts: db.products.filter((p) => p.stock > 0 && p.stock <= 10).length,
        outOfStockProducts: db.products.filter((p) => p.stock <= 0).length,
        subscriberCount: db.subscribers.length,
      },
      apparelVsSupplements: { apparelSalesQar, supplementsSalesQar },
      paymentMethods: Object.values(pmStats),
      monthlySales: Object.values(monthlyStats),
      bestSellingProducts: Object.values(productStats).sort((a, b) => b.units - a.units).slice(0, 5),
      recentOrders: db.orders.slice(0, 5).map((o) => ({
        id: o.id,
        order_number: o.order_number,
        customer_name: o.customer_name,
        total_qar: o.total_qar,
        payment_method: o.payment_method,
        order_status: o.order_status,
        created_at: o.created_at,
      })),
      recentCustomers: db.customers.slice(0, 5).map((c) => ({
        id: c.id,
        full_name: c.fullName,
        email: c.email,
        phone: c.phone,
        created_at: c.createdAt || nowIso,
      })),
    } as T;
  }

  if (pathname === '/api/admin/products' && method === 'GET') {
    let list = db.products.slice();
    const search = params.get('search')?.trim().toLowerCase();
    const type = params.get('type');
    if (type === 'apparel' || type === 'supplements') list = list.filter((p) => p.type === type);
    if (search) {
      list = list.filter(
        (p) =>
          p.nameEn.toLowerCase().includes(search) ||
          p.nameAr.toLowerCase().includes(search) ||
          p.sku.toLowerCase().includes(search)
      );
    }
    const paged = paginate(list, Number(params.get('page')) || 1, params.get('limit') || '12');
    return { products: paged.items, pagination: paged.pagination } as T;
  }

  if (pathname === '/api/admin/products' && method === 'POST') {
    const p = bodyObj as unknown as Partial<Product>;
    const nextId = Math.max(0, ...db.products.map((x) => x.id)) + 1;
    const slugBase = (p.nameEn || `product-${nextId}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const created: Product = {
      id: nextId,
      slug: `${slugBase}-${nextId}`,
      sku: p.sku || `ATX-${nextId}`,
      type: p.type === 'supplements' ? 'supplements' : 'apparel',
      categorySlug: p.categorySlug || (p.type === 'supplements' ? 'whey-protein' : 't-shirts'),
      nameEn: p.nameEn || 'New Product',
      nameAr: p.nameAr || 'منتج جديد',
      descriptionEn: p.descriptionEn || '',
      descriptionAr: p.descriptionAr || '',
      priceQar: Number(p.priceQar) || 0,
      originalPriceQar: p.originalPriceQar ? Number(p.originalPriceQar) : null,
      stock: Number(p.stock) || 0,
      sizes: p.sizes || [],
      colors: p.colors || [],
      flavors: p.flavors || [],
      images: p.images || [],
      videoUrl: p.videoUrl || '',
      isNewArrival: Boolean(p.isNewArrival),
      isBestSeller: Boolean(p.isBestSeller),
      isFeatured: Boolean(p.isFeatured),
      isActive: p.isActive !== false,
      collectionName: p.collectionName || 'RYSE DROP',
      brand: p.brand || 'ATHLOTEX',
      weightLabel: p.weightLabel || '',
      servingSize: p.servingSize || '',
      servingsPerContainer: p.servingsPerContainer || '',
      ingredientsEn: p.ingredientsEn || '',
      ingredientsAr: p.ingredientsAr || '',
      nutritionFacts: p.nutritionFacts || [],
      usageInstructionsEn: p.usageInstructionsEn || '',
      usageInstructionsAr: p.usageInstructionsAr || '',
      warningsEn: p.warningsEn || '',
      warningsAr: p.warningsAr || '',
      specifications: p.specifications || [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    db.products.unshift(created);
    writeDb(db);
    return { product: created } as T;
  }

  if (pathname.startsWith('/api/admin/products/') && method === 'PUT') {
    const id = Number(pathname.slice('/api/admin/products/'.length));
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Product not found');
    db.products[idx] = { ...db.products[idx], ...(bodyObj as Partial<Product>), id, updatedAt: nowIso };
    writeDb(db);
    return { product: db.products[idx] } as T;
  }

  if (pathname.startsWith('/api/admin/products/') && method === 'DELETE') {
    const id = Number(pathname.slice('/api/admin/products/'.length));
    db.products = db.products.filter((p) => p.id !== id);
    writeDb(db);
    return { ok: true } as T;
  }

  if (pathname === '/api/admin/categories' && method === 'GET') {
    return { categories: db.categories.slice().sort((a, b) => a.sort_order - b.sort_order) } as T;
  }

  if (pathname === '/api/admin/categories' && method === 'POST') {
    const nextId = Math.max(0, ...db.categories.map((c) => c.id)) + 1;
    const nameEn = String(bodyObj.nameEn || 'Category');
    const created: Category = {
      id: nextId,
      slug: nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      parent_type: bodyObj.parentType === 'supplements' ? 'supplements' : 'apparel',
      name_en: nameEn,
      name_ar: String(bodyObj.nameAr || nameEn),
      description_en: String(bodyObj.descriptionEn || ''),
      description_ar: String(bodyObj.descriptionAr || ''),
      banner_url: '',
      sort_order: Number(bodyObj.sortOrder) || nextId,
      is_active: 1,
    };
    db.categories.push(created);
    writeDb(db);
    return { category: created } as T;
  }

  if (pathname.startsWith('/api/admin/categories/') && method === 'DELETE') {
    const id = Number(pathname.slice('/api/admin/categories/'.length));
    db.categories = db.categories.filter((c) => c.id !== id);
    writeDb(db);
    return { ok: true } as T;
  }

  if (pathname === '/api/admin/orders' && method === 'GET') {
    let list = db.orders.slice();
    const status = params.get('status');
    const search = params.get('search')?.trim().toLowerCase();
    const fromDate = params.get('fromDate');
    const toDate = params.get('toDate');
    if (status) list = list.filter((o) => o.order_status === status);
    if (search) {
      list = list.filter(
        (o) =>
          o.order_number.toLowerCase().includes(search) ||
          o.customer_name.toLowerCase().includes(search) ||
          o.phone.toLowerCase().includes(search)
      );
    }
    if (fromDate) list = list.filter((o) => o.created_at.slice(0, 10) >= fromDate);
    if (toDate) list = list.filter((o) => o.created_at.slice(0, 10) <= toDate);
    const paged = paginate(list, Number(params.get('page')) || 1, params.get('limit') || '12');
    return { orders: paged.items, pagination: paged.pagination } as T;
  }

  if (pathname.startsWith('/api/admin/orders/') && pathname.endsWith('/status') && method === 'PUT') {
    const id = Number(pathname.slice('/api/admin/orders/'.length, -'/status'.length));
    const order = db.orders.find((o) => o.id === id);
    if (!order) throw new Error('Order not found');
    if (bodyObj.orderStatus) order.order_status = bodyObj.orderStatus as Order['order_status'];
    if (bodyObj.paymentStatus) order.payment_status = bodyObj.paymentStatus as Order['payment_status'];
    order.updated_at = nowIso;
    writeDb(db);
    return { order } as T;
  }

  if (pathname === '/api/admin/inventory' && method === 'GET') {
    let list = db.products.slice();
    const search = params.get('search')?.trim().toLowerCase();
    if (search) {
      list = list.filter(
        (p) => p.nameEn.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search)
      );
    }
    const paged = paginate(list, Number(params.get('page')) || 1, params.get('limit') || '15');
    return {
      products: paged.items.map((p) => ({
        id: p.id,
        sku: p.sku,
        name_en: p.nameEn,
        type: p.type,
        stock: p.stock,
        price_qar: p.priceQar,
      })),
      pagination: paged.pagination,
      logs: db.inventoryLogs.slice(0, 25),
    } as T;
  }

  if (pathname === '/api/admin/inventory/adjust' && method === 'POST') {
    const productId = Number(bodyObj.productId);
    const newStock = Math.max(0, Number(bodyObj.newStock) || 0);
    const prod = db.products.find((p) => p.id === productId);
    if (!prod) throw new Error('Product not found');
    const prev = prod.stock;
    prod.stock = newStock;
    prod.updatedAt = nowIso;
    db.inventoryLogs.unshift({
      id: Date.now(),
      product_id: prod.id,
      sku: prod.sku,
      product_name: prod.nameEn,
      change_delta: newStock - prev,
      previous_stock: prev,
      new_stock: newStock,
      reason: String(bodyObj.reason || 'Admin Adjustment'),
      created_at: nowIso,
    });
    writeDb(db);
    return { ok: true } as T;
  }

  if (pathname === '/api/admin/customers' && method === 'GET') {
    let list = db.customers.slice();
    const search = params.get('search')?.trim().toLowerCase();
    if (search) {
      list = list.filter(
        (c) =>
          c.fullName.toLowerCase().includes(search) ||
          c.email.toLowerCase().includes(search) ||
          c.phone.toLowerCase().includes(search)
      );
    }
    const paged = paginate(list, Number(params.get('page')) || 1, params.get('limit') || '12');
    return {
      customers: paged.items.map((c) => {
        const custOrders = db.orders.filter(
          (o) => o.customer_id === c.id || o.email.toLowerCase() === c.email.toLowerCase()
        );
        return {
          id: c.id,
          full_name: c.fullName,
          email: c.email,
          phone: c.phone,
          whatsapp: c.whatsapp,
          created_at: c.createdAt || nowIso,
          order_count: custOrders.length,
          total_spent_qar: custOrders.reduce((s, o) => s + o.total_qar, 0),
        };
      }),
      pagination: paged.pagination,
    } as T;
  }

  if (pathname === '/api/admin/coupons' && method === 'GET') {
    return { coupons: db.coupons } as T;
  }

  if (pathname === '/api/admin/coupons' && method === 'POST') {
    const code = String(bodyObj.code || '').trim().toUpperCase();
    if (!code) throw new Error('Coupon code required.');
    const created: CouponRecord = {
      id: Date.now(),
      code,
      discount_type: bodyObj.discountType === 'fixed' ? 'fixed' : 'percentage',
      discount_value: Number(bodyObj.discountValue) || 10,
      min_order_qar: Number(bodyObj.minOrderQar) || 0,
      expires_at: String(bodyObj.expiresAt || '2027-12-31'),
      usage_limit: Number(bodyObj.usageLimit) || 500,
      used_count: 0,
      is_active: 1,
    };
    db.coupons.unshift(created);
    writeDb(db);
    return { coupon: created } as T;
  }

  if (pathname.startsWith('/api/admin/coupons/') && method === 'PUT') {
    const id = Number(pathname.slice('/api/admin/coupons/'.length));
    const c = db.coupons.find((cp) => cp.id === id);
    if (c) {
      c.is_active = bodyObj.isActive ? 1 : 0;
      writeDb(db);
    }
    return { ok: true } as T;
  }

  if (pathname.startsWith('/api/admin/coupons/') && method === 'DELETE') {
    const id = Number(pathname.slice('/api/admin/coupons/'.length));
    db.coupons = db.coupons.filter((c) => c.id !== id);
    writeDb(db);
    return { ok: true } as T;
  }

  if (pathname === '/api/admin/partnerships' && method === 'GET') {
    let list = db.partnerships.slice();
    const search = params.get('search')?.trim().toLowerCase();
    const type = params.get('type');
    const status = params.get('status');
    if (type) list = list.filter((p) => p.partnership_type === type);
    if (status) list = list.filter((p) => p.status === status);
    if (search) {
      list = list.filter(
        (p) =>
          p.gym_name.toLowerCase().includes(search) ||
          p.contact_person.toLowerCase().includes(search) ||
          p.business_email.toLowerCase().includes(search) ||
          p.gym_location.toLowerCase().includes(search)
      );
    }
    const paged = paginate(list, Number(params.get('page')) || 1, params.get('limit') || '12');
    return { partnerships: paged.items, pagination: paged.pagination } as T;
  }

  if (pathname.startsWith('/api/admin/partnerships/') && method === 'PUT') {
    const id = Number(pathname.slice('/api/admin/partnerships/'.length));
    const item = db.partnerships.find((p) => p.id === id);
    if (!item) throw new Error('Partnership not found');
    if (bodyObj.status) item.status = bodyObj.status as GymPartnership['status'];
    if (bodyObj.internalNotes !== undefined) item.internal_notes = String(bodyObj.internalNotes);
    item.updated_at = nowIso;
    writeDb(db);
    return { partnership: item } as T;
  }

  if (pathname.startsWith('/api/admin/partnerships/') && method === 'DELETE') {
    const id = Number(pathname.slice('/api/admin/partnerships/'.length));
    db.partnerships = db.partnerships.filter((p) => p.id !== id);
    writeDb(db);
    return { ok: true } as T;
  }

  if (pathname === '/api/admin/reviews' && method === 'GET') {
    let list: AdminReview[] = db.reviews.map((r) => {
      const prod = db.products.find((p) => p.id === r.product_id);
      return {
        ...r,
        product_name_en: prod?.nameEn,
        product_sku: prod?.sku,
      };
    });
    const search = params.get('search')?.trim().toLowerCase();
    if (search) {
      list = list.filter(
        (r) =>
          r.author_name.toLowerCase().includes(search) ||
          (r.product_name_en || '').toLowerCase().includes(search) ||
          (r.product_sku || '').toLowerCase().includes(search)
      );
    }
    const paged = paginate(list, Number(params.get('page')) || 1, params.get('limit') || '12');
    return { reviews: paged.items, pagination: paged.pagination } as T;
  }

  if (pathname.startsWith('/api/admin/reviews/') && method === 'DELETE') {
    const id = Number(pathname.slice('/api/admin/reviews/'.length));
    db.reviews = db.reviews.filter((r) => r.id !== id);
    writeDb(db);
    return { ok: true } as T;
  }

  if (pathname === '/api/admin/subscribers' && method === 'GET') {
    let list = db.subscribers.slice();
    const search = params.get('search')?.trim().toLowerCase();
    if (search) list = list.filter((s) => s.email.toLowerCase().includes(search));
    const paged = paginate(list, Number(params.get('page')) || 1, params.get('limit') || '15');
    return { subscribers: paged.items, pagination: paged.pagination } as T;
  }

  if (pathname === '/api/admin/messages' && method === 'GET') {
    const paged = paginate(db.messages, Number(params.get('page')) || 1, params.get('limit') || '10');
    return { messages: paged.items, pagination: paged.pagination } as T;
  }

  if (pathname === '/api/admin/homepage' && method === 'PUT') {
    db.homepage = bodyObj as unknown as HomepageContent;
    writeDb(db);
    return { homepage: db.homepage } as T;
  }

  if (pathname === '/api/admin/settings' && method === 'PUT') {
    db.settings = bodyObj as unknown as WebsiteSettings;
    writeDb(db);
    return { settings: db.settings } as T;
  }

  if (pathname === '/api/admin/media' && method === 'GET') {
    return { assets: db.media, cloudinaryConfigured: false } as T;
  }

  if (pathname === '/api/admin/media/upload' && method === 'POST') {
    // Support client-side File -> DataURL for Demo Mode persistence
    const fd = options.body instanceof FormData ? options.body : null;
    const file = fd?.get('file') as File | null;
    const title = String(fd?.get('title') || file?.name || 'Uploaded Media');
    if (!file) throw new Error('No file provided.');
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read media file.'));
      reader.readAsDataURL(file);
    });
    const asset: MediaAsset = {
      id: Date.now(),
      title,
      url: dataUrl,
      media_type: file.type.startsWith('video/') ? 'video' : 'image',
      provider: 'local',
      created_at: nowIso,
    };
    db.media.unshift(asset);
    writeDb(db);
    return { asset } as T;
  }

  if (pathname.startsWith('/api/admin/media/') && method === 'DELETE') {
    const id = Number(pathname.slice('/api/admin/media/'.length));
    db.media = db.media.filter((m) => m.id !== id);
    writeDb(db);
    return { ok: true } as T;
  }

  throw new Error(`Unsupported demo operation: ${method} ${pathname}`);
}
