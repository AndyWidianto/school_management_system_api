import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AppModule } from './app.module.js';
import type { Express } from 'express';

let cachedServer: Express | null = null;

async function createServer(): Promise<Express> {
  if (cachedServer) return cachedServer;

  const app = await NestFactory.create(AppModule);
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

  if (process.env.ENABLE_SWAGGER === 'true' || !process.env.VERCEL) {
    const config = new DocumentBuilder()
      .setTitle('School Management System API')
      .setDescription('API documentation for School Management System')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.init();
  const instance = app.getHttpAdapter().getInstance() as Express;
  cachedServer = instance;
  return instance;
}

export default async function handler(req: Request, res: Response) {
  const server = await createServer();
  return server(req, res);
}

if (!process.env.VERCEL) {
  createServer().then((server) => {
    const port = Number(process.env.PORT ?? 3000);
    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  });
}