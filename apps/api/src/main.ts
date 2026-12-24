import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function iniciar(): Promise<void> {
  // Los proyectores mantienen una conexión abierta que, si no, impediría apagar la API.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { forceCloseConnections: true });
  // Un cancionero completo no cabe en los 100 KB que se admiten por defecto.
  app.useBodyParser('json', { limit: '20mb' });
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  await app.listen(Number(process.env.API_PORT ?? 3101), '0.0.0.0');
}

void iniciar();
