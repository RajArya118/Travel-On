import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Request, Response } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { getEnv } from './config/env.js';
import { handlePaymentWebhook } from './controllers/payment.controller.js';
import { verifyCsrf } from './middleware/csrf.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { globalRateLimiter } from './middleware/rateLimiter.js';
import v1Routes from './routes/index.js';

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Wanderlust 3D Travel API',
    version: '1.0.0',
    description: 'Production Auth & Travel REST API for Wanderlust 3D Travel Platform'
  },
  servers: [{ url: '/api/v1', description: 'API v1' }]
};

export function createApp() {
  const app = express();
  const { CLIENT_URL, FRONTEND_URL, COOKIE_SECRET, NODE_ENV } = getEnv();

  // Required behind Render's HTTPS reverse proxy for rate-limiting and secure cookies
  app.set('trust proxy', 1);

  const allowedOrigins = Array.from(
    new Set(
      `${CLIENT_URL},${FRONTEND_URL}`
        .split(',')
        .map((o) => o.trim().replace(/\/$/, ''))
        .filter(Boolean)
    )
  );

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        const normalized = origin.replace(/\/$/, '');
        const isAllowed = allowedOrigins.some((allowed) => {
          if (allowed === normalized) return true;
          if (allowed === 'https://*.vercel.app' && normalized.endsWith('.vercel.app') && normalized.startsWith('https://')) {
            return true;
          }
          return false;
        });

        if (isAllowed) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin not allowed by CORS: ${origin}`));
      },
      credentials: true
    })
  );
  // Raw-body payment webhook (mounted before express.json and verifyCsrf)
  app.post(
    '/api/v1/payments/webhook',
    express.raw({ type: 'application/json' }),
    handlePaymentWebhook
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser(COOKIE_SECRET));
  app.use('/api', globalRateLimiter);

  // Render health check endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      uptime: Math.round(process.uptime()),
      environment: NODE_ENV
    });
  });

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.use('/api/v1', verifyCsrf, v1Routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
