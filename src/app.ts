import express, { Request, Response } from 'express';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import { v1Router } from './api/v1.routes';
import { errorHandler } from './middleware/error-handler';
import { apiAuth, createApiAuth, VerifyIdToken } from './middleware/api-auth';
import { env } from './config/env';
import { postgresHealth } from './db/postgres';

export function createApp(options: { verifyIdToken?: VerifyIdToken } = {}) {
  const app = express();

  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    frameguard: false
  }));

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  const publicDir = path.resolve(process.cwd(), 'public');

  app.get(['/health', '/healthz'], (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'OHI-ACC',
      version: env.ACC_VERSION,
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString()
    });
  });

  app.get(['/ready', '/readyz'], async (_req: Request, res: Response) => {
    const database = await postgresHealth();
    const remoteRequired = env.NODE_ENV === 'production';
    const expectedDatabase = env.DATABASE_DIALECT === 'mysql' ? 'MySQL/MariaDB' : 'Remote PostgreSQL';
    const remoteSatisfied = !remoteRequired || database.details === expectedDatabase;
    const ready = database.status === 'Healthy' && remoteSatisfied;
    res.status(ready ? 200 : 503).json({
      status: ready ? 'ready' : 'not_ready',
      service: 'OHI-ACC',
      version: env.ACC_VERSION,
      environment: env.NODE_ENV,
      dependencies: { database },
      productionRemoteDatabaseRequired: remoteRequired && env.DATABASE_DIALECT === 'postgres',
      productionDurableDatabaseRequired: remoteRequired,
      databaseDialect: env.DATABASE_DIALECT,
      timestamp: new Date().toISOString()
    });
  });

  app.get('/api/health', (_req, res) => res.json({
    status: 'healthy',
    service: 'OHI-ACC',
    version: env.ACC_VERSION,
    environment: env.NODE_ENV
  }));

  // Runtime callers do not inject a verifier. Explicit dependency injection lets
  // isolated contract tests exercise the real router without Firebase credentials.
  app.use('/api/v1', options.verifyIdToken ? createApiAuth(options.verifyIdToken) : apiAuth, v1Router);
  app.use(express.static(publicDir));

  const spaRoutes = [
    '/',
    '/console',
    '/console/*',
    '/oruvalen',
    '/oruvalen/*',
    '/omos',
    '/omos/*',
    '/agents',
    '/agents/*',
    '/tasks',
    '/tasks/*',
    '/workflows',
    '/workflows/*',
    '/engineering-council',
    '/engineering-council/*',
    '/models',
    '/models/*',
    '/connections',
    '/connections/*',
    '/executions',
    '/executions/*',
    '/approvals',
    '/approvals/*',
    '/governance/*',
    '/deployments',
    '/deployments/*',
    '/verification',
    '/verification/*',
    '/audit',
    '/audit/*',
    '/status',
    '/docs',
    '/settings',
    '/account'
  ];

  const serveIndex = (_req: Request, res: Response) => {
    const indexPath = path.join(publicDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(503).send('<!DOCTYPE html><html><body><div id="root">OHI-ACC client bundle is unavailable.</div></body></html>');
    }
  };

  spaRoutes.forEach(route => {
    app.get(route, serveIndex);
  });
  app.get('*', serveIndex);

  app.use(errorHandler);
  return app;
}
