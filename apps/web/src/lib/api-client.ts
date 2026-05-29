import type { ApiErrorBody } from '@journal/shared';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

/**
 * Ошибка вызова API с распознанным форматом backend-а.
 * Несёт человекочитаемое сообщение и детализацию по полям.
 */
export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Array<{ field: string; message: string }>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = options;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch {
    // Сетевая ошибка: сервер недоступен, нет соединения и т.п.
    throw new ApiClientError(
      0,
      'NETWORK_ERROR',
      'Не удалось связаться с сервером. Проверьте, что backend запущен.',
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload: unknown = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const errorBody = payload as Partial<ApiErrorBody>;
    if (errorBody?.error) {
      throw new ApiClientError(
        response.status,
        errorBody.error.code,
        errorBody.error.message,
        errorBody.error.details,
      );
    }
    throw new ApiClientError(response.status, 'UNKNOWN_ERROR', 'Произошла непредвиденная ошибка');
  }

  return payload as T;
}

/** Сериализует объект параметров в query-строку, отбрасывая пустые значения. */
export function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}
