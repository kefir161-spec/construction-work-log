import { z } from 'zod';

export const workTypeSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  unit: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type WorkType = z.infer<typeof workTypeSchema>;

/** Тело запроса на создание вида работ. */
export const createWorkTypeSchema = z.object({
  name: z
    .string({ required_error: 'Укажите наименование вида работ' })
    .trim()
    .min(2, 'Наименование должно содержать минимум 2 символа')
    .max(120, 'Наименование не должно превышать 120 символов'),
  unit: z
    .string({ required_error: 'Укажите единицу измерения' })
    .trim()
    .min(1, 'Укажите единицу измерения')
    .max(20, 'Единица измерения не должна превышать 20 символов'),
});

export type CreateWorkTypeInput = z.infer<typeof createWorkTypeSchema>;

/** Тело запроса на обновление вида работ (частичное). */
export const updateWorkTypeSchema = createWorkTypeSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Не передано ни одного поля для обновления' },
);

export type UpdateWorkTypeInput = z.infer<typeof updateWorkTypeSchema>;
