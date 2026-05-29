import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';

// Мокаем Prisma-клиент, чтобы тестировать маршруты, сервисы и сериализацию
// без реальной БД. Так тесты быстрые и воспроизводимые в любом окружении.
vi.mock('../src/lib/prisma.js', () => ({
  prisma: {
    workType: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    workLogEntry: {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    $queryRaw: vi.fn(),
  },
}));

import { prisma } from '../src/lib/prisma.js';
import { buildApp } from '../src/app.js';

const date = new Date('2026-05-20T00:00:00.000Z');

const workTypeRow = {
  id: '11111111-1111-1111-1111-111111111111',
  name: 'Кладка перегородок',
  unit: 'м²',
  createdAt: date,
  updatedAt: date,
};

const entryRow = {
  id: '22222222-2222-2222-2222-222222222222',
  workDate: date,
  workTypeId: workTypeRow.id,
  volume: { toNumber: () => 12.5 },
  performerFullName: 'Иванов Иван',
  performerRole: 'WORKER',
  comment: null,
  createdAt: date,
  updatedAt: date,
  workType: workTypeRow,
};

let app: FastifyInstance;

beforeAll(async () => {
  app = await buildApp();
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe('GET /api/work-types', () => {
  it('возвращает список видов работ', async () => {
    vi.mocked(prisma.workType.findMany).mockResolvedValue([workTypeRow] as never);

    const res = await app.inject({ method: 'GET', url: '/api/work-types' });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body).toHaveLength(1);
    expect(body[0].name).toBe('Кладка перегородок');
  });
});

describe('GET /api/work-log', () => {
  it('возвращает пагинированный список с распарсенным объёмом', async () => {
    vi.mocked(prisma.workLogEntry.count).mockResolvedValue(1 as never);
    vi.mocked(prisma.workLogEntry.findMany).mockResolvedValue([entryRow] as never);

    const res = await app.inject({ method: 'GET', url: '/api/work-log?page=1&limit=20' });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.meta).toMatchObject({ page: 1, limit: 20, total: 1, totalPages: 1 });
    expect(body.data[0].volume).toBe(12.5);
    expect(body.data[0].workDate).toBe('2026-05-20');
    expect(body.data[0].workType.name).toBe('Кладка перегородок');
  });

  it('отклоняет некорректный sortOrder с ошибкой 400', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/work-log?sortOrder=weird' });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /api/work-log', () => {
  it('создаёт запись и возвращает 201', async () => {
    vi.mocked(prisma.workType.findUnique).mockResolvedValue(workTypeRow as never);
    vi.mocked(prisma.workLogEntry.create).mockResolvedValue(entryRow as never);

    const res = await app.inject({
      method: 'POST',
      url: '/api/work-log',
      payload: {
        workDate: '2026-05-20',
        workTypeId: workTypeRow.id,
        volume: 12.5,
        performerFullName: 'Иванов Иван',
        performerRole: 'WORKER',
      },
    });

    expect(res.statusCode).toBe(201);
    expect(res.json().volume).toBe(12.5);
  });

  it('возвращает 400 с детализацией при невалидном теле', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/work-log',
      payload: { workDate: 'bad', volume: -5, performerFullName: 'И', performerRole: 'X' },
    });

    expect(res.statusCode).toBe(400);
    const body = res.json();
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(body.error.details)).toBe(true);
    expect(body.error.details.length).toBeGreaterThan(0);
  });

  it('возвращает 404, если вид работ не найден', async () => {
    vi.mocked(prisma.workType.findUnique).mockResolvedValue(null as never);

    const res = await app.inject({
      method: 'POST',
      url: '/api/work-log',
      payload: {
        workDate: '2026-05-20',
        workTypeId: '33333333-3333-3333-3333-333333333333',
        volume: 5,
        performerFullName: 'Петров Пётр',
        performerRole: 'BRIGADIER',
      },
    });

    expect(res.statusCode).toBe(404);
    expect(res.json().error.code).toBe('NOT_FOUND');
  });
});

describe('DELETE /api/work-types/:id', () => {
  it('возвращает 409, если вид работ используется в журнале', async () => {
    vi.mocked(prisma.workType.findUnique).mockResolvedValue(workTypeRow as never);
    vi.mocked(prisma.workLogEntry.count).mockResolvedValue(3 as never);

    const res = await app.inject({
      method: 'DELETE',
      url: `/api/work-types/${workTypeRow.id}`,
    });

    expect(res.statusCode).toBe(409);
    expect(res.json().error.code).toBe('CONFLICT');
  });
});

describe('Несуществующий маршрут', () => {
  it('возвращает единый формат 404', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/does-not-exist' });
    expect(res.statusCode).toBe(404);
    expect(res.json().error.code).toBe('NOT_FOUND');
  });
});
