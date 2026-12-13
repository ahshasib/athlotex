import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import db, { initDatabase } from './server/db.ts';
import { seedDatabaseIfEmpty } from './server/seed.ts';
import { verifyCsrfProtection } from './server/auth.ts';
import publicRoutes from './server/routes/public.ts';
import customerRoutes from './server/routes/customer.ts';
import adminRoutes from './server/routes/admin.ts';

dotenv.config();

initDatabase();
seedDatabaseIfEmpty();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

// Serve uploaded media files securely
const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: 'ATHLOTEX', currency: 'QAR' });
});

// Dynamic XML Sitemap for SEO
app.get('/sitemap.xml', (req, res) => {
  const baseUrl =
    process.env.APP_URL || `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
  const products = db
    .prepare('SELECT slug, updated_at FROM products WHERE is_active = 1')
    .all() as Array<{ slug: string; updated_at: string }>;

  const staticPaths = [
    '/',
    '/shop',
    '/apparel',
    '/supplements',
    '/new-arrivals',
    '/best-sellers',
    '/about',
    '/contact',
    '/gym-collaboration',
    '/track-order',
    '/privacy-policy',
    '/terms',
    '/shipping-returns',
  ];

  const urls = [
    ...staticPaths.map(
      (p) => `<url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`
    ),
    ...products.map(
      (prod) =>
        `<url><loc>${baseUrl}/product/${prod.slug}</loc><lastmod>${prod.updated_at.slice(
          0,
          10
        )}</lastmod><changefreq>weekly</changefreq></url>`
    ),
  ];

  res.setHeader('Content-Type', 'application/xml');
  res.send(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join(
      ''
    )}</urlset>`
  );
});

// Enforce CSRF / same-origin checks on mutating API routes
app.use('/api', verifyCsrfProtection);

app.use('/api', publicRoutes);
app.use('/api', customerRoutes);
app.use('/api/admin', adminRoutes);

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ATHLOTEX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
