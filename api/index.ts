import express, { type Request, type Response } from 'express';
import { createNestApp } from '../src/bootstrap.js';

const server = express();
let isInitialized = false;

async function bootstrap() {
  if (isInitialized) return;

  const app = await createNestApp(server);
  await app.init(); // wajib app.init(), bukan app.listen()
  isInitialized = true;
}

export default async function handler(req: Request, res: Response) {
  await bootstrap();
  return server(req, res);
}