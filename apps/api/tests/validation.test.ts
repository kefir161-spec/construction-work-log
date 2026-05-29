import { describe, expect, it } from 'vitest';
import {
  createWorkLogEntrySchema,
  createWorkTypeSchema,
  workLogQuerySchema,
} from '@journal/shared';

const validEntry = {
  workDate: '2026-05-20',
  workTypeId: '11111111-1111-1111-1111-111111111111',
  volume: 12.5,
  performerFullName: 'Иванов Иван',
  performerRole: 'WORKER' as const,
  comment: 'Комментарий',
};

describe('createWorkLogEntrySchema', () => {
  it('принимает корректные данные', () => {
    const result = createWorkLogEntrySchema.safeParse(validEntry);
    expect(result.success).toBe(true);
  });

  it('отклоняет нулевой и отрицательный объём', () => {
    expect(createWorkLogEntrySchema.safeParse({ ...validEntry, volume: 0 }).success).toBe(false);
    expect(createWorkLogEntrySchema.safeParse({ ...validEntry, volume: -1 }).success).toBe(false);
  });

  it('требует ФИО минимум из 2 символов', () => {
    const result = createWorkLogEntrySchema.safeParse({ ...validEntry, performerFullName: 'И' });
    expect(result.success).toBe(false);
  });

  it('отклоняет некорректный формат даты', () => {
    expect(createWorkLogEntrySchema.safeParse({ ...validEntry, workDate: '20.05.2026' }).success).toBe(
      false,
    );
  });

  it('отклоняет неизвестную роль исполнителя', () => {
    expect(
      createWorkLogEntrySchema.safeParse({ ...validEntry, performerRole: 'BOSS' }).success,
    ).toBe(false);
  });

  it('ограничивает длину комментария 500 символами', () => {
    const result = createWorkLogEntrySchema.safeParse({
      ...validEntry,
      comment: 'я'.repeat(501),
    });
    expect(result.success).toBe(false);
  });
});

describe('workLogQuerySchema', () => {
  it('подставляет значения по умолчанию', () => {
    const result = workLogQuerySchema.parse({});
    expect(result).toMatchObject({ sortBy: 'workDate', sortOrder: 'desc', page: 1, limit: 20 });
  });

  it('приводит строковые page/limit к числам', () => {
    const result = workLogQuerySchema.parse({ page: '3', limit: '50' });
    expect(result.page).toBe(3);
    expect(result.limit).toBe(50);
  });

  it('отклоняет limit больше 100', () => {
    expect(workLogQuerySchema.safeParse({ limit: '500' }).success).toBe(false);
  });
});

describe('createWorkTypeSchema', () => {
  it('требует наименование и единицу измерения', () => {
    expect(createWorkTypeSchema.safeParse({ name: 'Кладка', unit: 'м²' }).success).toBe(true);
    expect(createWorkTypeSchema.safeParse({ name: 'К', unit: 'м²' }).success).toBe(false);
    expect(createWorkTypeSchema.safeParse({ name: 'Кладка', unit: '' }).success).toBe(false);
  });
});
