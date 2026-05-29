import type { CreateWorkTypeInput, UpdateWorkTypeInput, WorkType } from '@journal/shared';
import { apiRequest } from '../lib/api-client';

export const workTypesApi = {
  list: () => apiRequest<WorkType[]>('/api/work-types'),

  create: (input: CreateWorkTypeInput) =>
    apiRequest<WorkType>('/api/work-types', { method: 'POST', body: input }),

  update: (id: string, input: UpdateWorkTypeInput) =>
    apiRequest<WorkType>(`/api/work-types/${id}`, { method: 'PATCH', body: input }),

  remove: (id: string) => apiRequest<void>(`/api/work-types/${id}`, { method: 'DELETE' }),
};
