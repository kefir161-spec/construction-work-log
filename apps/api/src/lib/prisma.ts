import { PrismaClient } from '@prisma/client';

/**
 * Единый экземпляр Prisma-клиента на всё приложение.
 * Глобальный кэш предотвращает создание лишних подключений
 * при hot-reload в режиме разработки.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
