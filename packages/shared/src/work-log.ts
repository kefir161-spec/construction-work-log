import { z } from 'zod';
import { performerRoleSchema, type PerformerRole } from './enums.js';
import { workTypeSchema } from './work-type.js';

/** Дата в формате YYYY-MM-DD. */
const workDateSchema = z
  .string({ required_error: 'Укажите дату выполнения работ' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата должна быть в формате ГГГГ-ММ-ДД')
  .refine((value) => !Number.isNaN(Date.parse(value)), 'Некорректная дата');

export const workLogEntrySchema = z.object({
  id: z.string().uuid(),
  workDate: z.string(),
  workTypeId: z.string().uuid(),
  workType: workTypeSchema.optional(),
  volume: z.number(),
  performerFullName: z.string(),
  performerRole: performerRoleSchema,
  comment: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type WorkLogEntry = z.infer<typeof workLogEntrySchema>;

/** Базовые поля записи журнала — общие для создания и обновления. */
const workLogEntryFields = {
  workDate: workDateSchema,
  workTypeId: z
    .string({ required_error: 'Выберите вид работ' })
    .uuid('Некорректный идентификатор вида работ'),
  volume: z
    .number({
      required_error: 'Укажите объём работ',
      invalid_type_error: 'Объём должен быть числом',
    })
    .positive('Объём должен быть больше 0')
    .max(1_000_000, 'Слишком большое значение объёма'),
  performerFullName: z
    .string({ required_error: 'Укажите ФИО исполнителя' })
    .trim()
    .min(2, 'ФИО должно содержать минимум 2 символа')
    .max(120, 'ФИО не должно превышать 120 символов'),
  performerRole: performerRoleSchema,
  comment: z
    .string()
    .trim()
    .max(500, 'Комментарий не должен превышать 500 символов')
    .optional()
    .nullable(),
};

export const createWorkLogEntrySchema = z.object(workLogEntryFields);

export type CreateWorkLogEntryInput = z.infer<typeof createWorkLogEntrySchema>;

export const updateWorkLogEntrySchema = z
  .object(workLogEntryFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Не передано ни одного поля для обновления',
  });

export type UpdateWorkLogEntryInput = z.infer<typeof updateWorkLogEntrySchema>;

/** Параметры фильтрации, сортировки и пагинации для списка записей. */
export const workLogQuerySchema = z.object({
  dateFrom: workDateSchema.optional(),
  dateTo: workDateSchema.optional(),
  workTypeId: z.string().uuid().optional(),
  sortBy: z.enum(['workDate', 'createdAt']).default('workDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type WorkLogQuery = z.infer<typeof workLogQuerySchema>;

/** Параметры агрегированной статистики (только фильтры, без пагинации). */
export const workLogStatsQuerySchema = workLogQuerySchema.pick({
  dateFrom: true,
  dateTo: true,
  workTypeId: true,
});

export type WorkLogStatsQuery = z.infer<typeof workLogStatsQuerySchema>;

/** Объём по единице измерения. */
export interface VolumeByUnit {
  unit: string;
  total: number;
}

/** Агрегаты по выборке журнала. Объём считается отдельно по каждой единице измерения. */
export interface WorkLogStats {
  totalEntries: number;
  performersCount: number;
  lastWorkDate: string | null;
  volumeByUnit: VolumeByUnit[];
}

/** Детализация работ исполнителя по конкретному виду работ. */
export interface PerformerWorkTypeBreakdown {
  workTypeId: string;
  name: string;
  unit: string;
  total: number;
  entries: number;
}

/** Сводка по одному исполнителю в рамках выборки (фильтров). */
export interface PerformerSummary {
  performerFullName: string;
  roles: PerformerRole[];
  totalEntries: number;
  lastWorkDate: string | null;
  volumeByUnit: VolumeByUnit[];
  workTypes: PerformerWorkTypeBreakdown[];
}

/** Ответ списка с метаданными пагинации. */
export interface PaginatedWorkLog {
  data: WorkLogEntry[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type { PerformerRole };
