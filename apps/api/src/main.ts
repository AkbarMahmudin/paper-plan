import { createApp } from './app.factory.js';

async function bootstrap() {
  const app = await createApp();

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`API running on http://localhost:${port}/api`);
}

void bootstrap();
