import type {
  CreateWorkLogEntryInput,
  PaginatedWorkLog,
  PerformerSummary,
  UpdateWorkLogEntryInput,
  WorkLogEntry,
  WorkLogStats,
} from '@journal/shared';
import { apiRequest, buildQuery } from '../lib/api-client';

export interface WorkLogFilters {
  dateFrom?: string;
  dateTo?: string;
  workTypeId?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export const workLogApi = {
  list: (filters: WorkLogFilters) =>
    apiRequest<PaginatedWorkLog>(
      `/api/work-log${buildQuery({
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        workTypeId: filters.workTypeId,
        sortBy: 'workDate',
        sortOrder: filters.sortOrder,
        page: filters.page,
        limit: filters.limit,
      })}`,
    ),

  performers: () => apiRequest<string[]>('/api/work-log/performers'),

  stats: (filters: Pick<WorkLogFilters, 'dateFrom' | 'dateTo' | 'workTypeId'>) =>
    apiRequest<WorkLogStats>(
      `/api/work-log/stats${buildQuery({
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        workTypeId: filters.workTypeId,
      })}`,
    ),

  byPerformer: (filters: Pick<WorkLogFilters, 'dateFrom' | 'dateTo' | 'workTypeId'>) =>
    apiRequest<PerformerSummary[]>(
      `/api/work-log/by-performer${buildQuery({
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        workTypeId: filters.workTypeId,
      })}`,
    ),

  create: (input: CreateWorkLogEntryInput) =>
    apiRequest<WorkLogEntry>('/api/work-log', { method: 'POST', body: input }),

  update: (id: string, input: UpdateWorkLogEntryInput) =>
    apiRequest<WorkLogEntry>(`/api/work-log/${id}`, { method: 'PATCH', body: input }),

  remove: (id: string) => apiRequest<void>(`/api/work-log/${id}`, { method: 'DELETE' }),
};
