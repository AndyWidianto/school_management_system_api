import { createNestApp } from './bootstrap.js';

async function bootstrap() {
  const app = await createNestApp();
  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();