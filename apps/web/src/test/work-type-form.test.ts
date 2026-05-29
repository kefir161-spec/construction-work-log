import { describe, expect, it } from 'vitest';
import { createWorkTypeSchema } from '@journal/shared';

describe('createWorkTypeSchema (форма справочника)', () => {
  it('принимает корректные данные', () => {
    const result = createWorkTypeSchema.safeParse({ name: 'Кладка перегородок', unit: 'м²' });
    expect(result.success).toBe(true);
  });

  it('отклоняет слишком короткое наименование', () => {
    const result = createWorkTypeSchema.safeParse({ name: 'К', unit: 'м²' });
    expect(result.success).toBe(false);
  });

  it('требует единицу измерения', () => {
    const result = createWorkTypeSchema.safeParse({ name: 'Бетонирование', unit: '' });
    expect(result.success).toBe(false);
  });
});
