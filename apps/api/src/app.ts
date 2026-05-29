import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env.js';
import { registerErrorHandler } from './lib/error-handler.js';
import { healthRoutes } from './modules/health/health.routes.js';
import { workTypesRoutes } from './modules/work-types/work-types.routes.js';
import { workLogRoutes } from './modules/work-log/work-log.routes.js';

/**
 * Сборка экземпляра Fastify со всеми плагинами и маршрутами.
 * Вынесено отдельно от запуска сервера, чтобы переиспользовать в тестах.
 */
export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger:
      env.NODE_ENV === 'test'
        ? false
        : {
            transport:
              env.NODE_ENV === 'development'
                ? { target: 'pino-pretty', options: { translateTime: 'HH:MM:ss', ignore: 'pid,hostname' } }
                : undefined,
          },
  });

  await app.register(cors, {
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((o) => o.trim()),
  });

  registerErrorHandler(app);

  await app.register(healthRoutes);
  await app.register(workTypesRoutes);
  await app.register(workLogRoutes);

  return app;
}
