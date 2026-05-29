import { z } from 'zod';

/**
 * Роль исполнителя работ. Используется и на backend, и на frontend,
 * чтобы значения и подписи не расходились между слоями.
 */
export const PERFORMER_ROLES = ['BRIGADIER', 'WORKER', 'CONTRACTOR'] as const;

export const performerRoleSchema = z.enum(PERFORMER_ROLES);

export type PerformerRole = z.infer<typeof performerRoleSchema>;

/** Человекочитаемые подписи ролей (русский интерфейс). */
export const PERFORMER_ROLE_LABELS: Record<PerformerRole, string> = {
  BRIGADIER: 'Бригадир',
  WORKER: 'Работник',
  CONTRACTOR: 'Подрядчик',
};
