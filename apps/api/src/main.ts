import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Railway terminates TLS and forwards the client address in
  // X-Forwarded-For; without this every request looks like it comes from the
  // proxy and the per-address rate limit would throttle everyone at once.
  app.set('trust proxy', 1);

  app.use(cookieParser());
  app.enableCors({
    origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
    // Not a CORS-safelisted header: without this the web app cannot read how
    // long a rate-limited person has to wait (src/rate-limit).
    exposedHeaders: ['Retry-After'],
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Without this, SIGTERM (a Railway redeploy) kills the process before
  // PrismaService.onModuleDestroy runs and the pool is left to time out.
  app.enableShutdownHooks();

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
