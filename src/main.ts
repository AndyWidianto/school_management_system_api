import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express, { type Request, type Response } from 'express';
import { AppModule } from './app.module.js';

const server = express();
let isInitialized = false;

async function createApp() {
  if (isInitialized) return server;

  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const allowedOrigins = (process.env.ORIGIN || 'http://localhost:3001')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const config = new DocumentBuilder()
    .setTitle('School Management System API')
    .setDescription('API documentation for School Management System')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  
  await app.init();
  isInitialized = true;
  return server;
}


export default async function handler(req: Request, res: Response) {
  const expressApp = await createApp();
  return expressApp(req, res);
}

// Untuk lokal / dev (tidak dieksekusi saat di Vercel)
if (process.env.VERCEL === "true") {
  const port = process.env.PORT ?? 3000;
  createApp().then(() => {
    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  });
}