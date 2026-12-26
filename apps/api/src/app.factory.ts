import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

/**
 * Builds the Nest application with the settings shared by the long-running
 * server (`main.ts`) and the Vercel function (`vercel.ts`). It does not start
 * listening; the caller decides how requests reach the app.
 */
export async function createApp(): Promise<INestApplication> {
  // Load .env before any module reads process.env at import time.
  await import('dotenv/config');
  const { AppModule } = await import('./app.module.js');
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  });

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  });

  return app;
}
