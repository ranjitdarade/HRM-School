import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { SERVER_CONFIG } from './config.js';
import { initDatabase } from './db/database.js';
import { seedDatabaseIfNeeded } from './db/seed.js';
import { requireAdminAuth } from './middleware/auth.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import adminSectionsRoutes from './routes/adminSectionsRoutes.js';
import adminCollectionsRoutes from './routes/adminCollectionsRoutes.js';
import adminMediaRoutes from './routes/adminMediaRoutes.js';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    frameguard: false,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

// Serve uploaded media files persistently from disk
app.use(
  '/uploads',
  express.static(SERVER_CONFIG.uploadsDir, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.svg')) {
        res.setHeader('Content-Security-Policy', "script-src 'none'");
        res.setHeader('X-Content-Type-Options', 'nosniff');
      }
    },
  })
);

// Public & Auth APIs
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);

// Protected Admin CMS APIs
app.use('/api/admin', requireAdminAuth, adminSectionsRoutes);
app.use('/api/admin', requireAdminAuth, adminCollectionsRoutes);
app.use('/api/admin', requireAdminAuth, adminMediaRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Serve built React app in production
const distDir = path.join(SERVER_CONFIG.rootDir, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (
      req.method !== 'GET' ||
      req.path.startsWith('/api/') ||
      req.path.startsWith('/uploads/')
    ) {
      return next();
    }
    return res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
});

async function startServer() {
  await initDatabase();
  await seedDatabaseIfNeeded();

  app.listen(SERVER_CONFIG.port, '0.0.0.0', () => {
    console.log(
      `Quest Center CMS server listening on http://0.0.0.0:${SERVER_CONFIG.port}`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start Quest Center CMS server:', err.message);
  process.exit(1);
});
