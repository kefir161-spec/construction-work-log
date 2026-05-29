import type { FastifyInstance } from 'fastify';
import { prisma } from '../../lib/prisma.js';

export async function healthRoutes(app: FastifyInstance): Promise<void> {
  app.get('/health', async (_request, reply) => {
    try {
      // Проверяем доступность БД простым запросом.
      await prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', database: 'up', timestamp: new Date().toISOString() };
    } catch {
      return reply
        .status(503)
        .send({ status: 'error', database: 'down', timestamp: new Date().toISOString() });
    }
  });
}
