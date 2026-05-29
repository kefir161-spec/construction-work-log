import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { API_ERROR_CODES, type ApiErrorBody } from '@journal/shared';
import { AppError } from './errors.js';

function send(reply: FastifyReply, statusCode: number, body: ApiErrorBody): void {
  void reply.status(statusCode).send(body);
}

/**
 * Централизованный обработчик ошибок: приводит любые исключения
 * к единому формату ApiErrorBody с понятными сообщениями.
 */
export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
    if (error instanceof AppError) {
      send(reply, error.statusCode, {
        error: { code: error.code, message: error.message, details: error.details },
      });
      return;
    }

    if (error instanceof ZodError) {
      send(reply, 400, {
        error: {
          code: API_ERROR_CODES.VALIDATION_ERROR,
          message: 'Ошибка валидации данных',
          details: error.errors.map((issue) => ({
            field: issue.path.join('.') || '(root)',
            message: issue.message,
          })),
        },
      });
      return;
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      // P2025 — запрашиваемая запись не найдена.
      if (error.code === 'P2025') {
        send(reply, 404, {
          error: { code: API_ERROR_CODES.NOT_FOUND, message: 'Запись не найдена' },
        });
        return;
      }
      // P2002 — нарушение уникальности.
      if (error.code === 'P2002') {
        send(reply, 409, {
          error: { code: API_ERROR_CODES.CONFLICT, message: 'Запись с такими данными уже существует' },
        });
        return;
      }
    }

    // Ошибка парсинга тела запроса Fastify (например, невалидный JSON).
    if (typeof error.statusCode === 'number' && error.statusCode >= 400 && error.statusCode < 500) {
      send(reply, error.statusCode, {
        error: { code: API_ERROR_CODES.VALIDATION_ERROR, message: error.message },
      });
      return;
    }

    request.log.error(error);
    send(reply, 500, {
      error: { code: API_ERROR_CODES.INTERNAL_ERROR, message: 'Внутренняя ошибка сервера' },
    });
  });

  app.setNotFoundHandler((request: FastifyRequest, reply: FastifyReply) => {
    send(reply, 404, {
      error: {
        code: API_ERROR_CODES.NOT_FOUND,
        message: `Маршрут ${request.method} ${request.url} не найден`,
      },
    });
  });
}
