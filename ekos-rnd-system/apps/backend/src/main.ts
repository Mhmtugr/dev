import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerGuard } from '@nestjs/throttler';
import cookieParser from 'cookie-parser';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  const configService = app.get(ConfigService);

  // 🔒 CORS Configuration - Explicit whitelist
  const corsOrigins = (configService.get<string>('CORS_ORIGINS') || 'http://localhost:3001')
    .split(',')
    .map((origin) => origin.trim());

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin || corsOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`❌ CORS policy: origin ${origin} not allowed`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-tenant-id', 'x-csrf-token'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
    maxAge: 3600,
  });

  app.use((req, res, next) => {
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
    const csrfExcludedPaths = ['/auth/login', '/auth/register'];

    if (safeMethods.includes(req.method) || csrfExcludedPaths.includes(req.path)) {
      return next();
    }

    const csrfCookie = req.cookies?.csrfToken;
    const csrfHeader = req.headers['x-csrf-token'];

    if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
      return res.status(403).json({
        statusCode: 403,
        message: 'Invalid CSRF token',
      });
    }

    return next();
  });

  // 🚨 Global Rate Limiting
  app.useGlobalGuards(new ThrottlerGuard());

  // 🔍 Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // 🚨 Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  const port = Number(configService.get<string>('PORT', '3000')) || 3000;
  await app.listen(port);

  console.log(`✅ EKOS R&D System API listening on port ${port}`);
  console.log(`📚 CORS Origins: ${corsOrigins.join(', ')}`);
  console.log(`🚨 Rate Limiting: Enabled (${configService.get<number>('THROTTLE_LIMIT', 100)} req/min)`);
}

bootstrap();
