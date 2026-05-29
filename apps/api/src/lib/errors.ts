import { API_ERROR_CODES, type ApiErrorCode } from '@journal/shared';

/**
 * Базовая ошибка приложения с HTTP-статусом и машиночитаемым кодом.
 * Обрабатывается централизованно в error-handler-е Fastify.
 */
export class AppError extends Error {
  readonly statusCode: number;
  readonly code: ApiErrorCode;
  readonly details?: Array<{ field: string; message: string }>;

  constructor(
    statusCode: number,
    code: ApiErrorCode,
    message: string,
    details?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Запись не найдена') {
    super(404, API_ERROR_CODES.NOT_FOUND, message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, API_ERROR_CODES.CONFLICT, message);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Array<{ field: string; message: string }>) {
    super(400, API_ERROR_CODES.VALIDATION_ERROR, message, details);
  }
}
