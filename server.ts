import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './server/config/env.ts';
import { connectDatabase } from './server/config/database.ts';
import { apiRouter } from './server/routes/apiRoutes.ts';
import { errorHandler, notFoundApiHandler } from './server/middleware/errorMiddleware.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function bootstrapServer() {
  await connectDatabase();

  const app = express();
  app.set('trust proxy', 1);

  // Security headers configured for SPA + AI Studio iframe embedding
  app.use(
    helmet({
      contentSecurityPolicy: false,
      frameguard: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  // Optional strict CORS allowlist when serving cross-origin clients
  if (env.corsOrigin) {
    const allowedOrigins = env.corsOrigin
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);

    app.use('/api', (req, res, next) => {
      const origin = req.headers.origin;
      if (origin && allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
      }
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
      next();
    });
  }

  app.use(express.json({ limit: '100kb' }));

  // Mount RESTful API routes
  app.use('/api', apiRouter);
  app.use('/api', notFoundApiHandler);

  if (env.isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.use(errorHandler);

  app.listen(env.port, '0.0.0.0', () => {
    console.info(`[server] Full-stack portfolio server listening on http://0.0.0.0:${env.port}`);
  });
}

bootstrapServer().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
