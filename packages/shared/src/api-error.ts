/** Единый формат ошибок API, общий для backend и frontend. */
export interface ApiErrorBody {
  error: {
    /** Машиночитаемый код ошибки. */
    code: string;
    /** Человекочитаемое сообщение для пользователя. */
    message: string;
    /** Детализация ошибок валидации по полям (опционально). */
    details?: Array<{ field: string; message: string }>;
  };
}

export const API_ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];
