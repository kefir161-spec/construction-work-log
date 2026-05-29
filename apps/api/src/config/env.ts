import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

// Загружаем .env из директории пакета при локальном запуске.
// В Docker файла нет — используются переменные окружения контейнера.
loadDotenv();

/**
 * Валидация переменных окружения при старте приложения.
 * Если конфигурация некорректна — процесс падает с понятной ошибкой,
 * а не «молча» работает с неверными значениями.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL обязателен'),
  CORS_ORIGIN: z.string().default('*'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Некорректные переменные окружения:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
