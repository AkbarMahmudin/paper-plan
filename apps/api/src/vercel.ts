import type { IncomingMessage, ServerResponse } from 'node:http';

import { createApp } from './app.factory.js';

type RequestHandler = (req: IncomingMessage, res: ServerResponse) => void;

let handler: Promise<RequestHandler> | undefined;

async function boot(): Promise<RequestHandler> {
  const app = await createApp();
  await app.init();
  return app.getHttpAdapter().getInstance() as RequestHandler;
}

/**
 * Vercel function entry. The Nest app is created once per function instance
 * and reused for later requests; a failed start is retried on the next one.
 */
export default async function vercelHandler(req: IncomingMessage, res: ServerResponse) {
  handler ??= boot().catch((error: unknown) => {
    handler = undefined;
    throw error;
  });
  (await handler)(req, res);
}
