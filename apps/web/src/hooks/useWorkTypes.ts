import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateWorkTypeInput, UpdateWorkTypeInput } from '@journal/shared';
import { workTypesApi } from '../api/work-types';

const WORK_TYPES_KEY = ['work-types'] as const;
const WORK_LOG_KEY = 'work-log';

/** После изменения справочника обновляем и журнал — в записях вложены виды работ. */
function invalidateCatalog(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: WORK_TYPES_KEY });
  void queryClient.invalidateQueries({ queryKey: [WORK_LOG_KEY] });
}

export function useWorkTypes() {
  return useQuery({
    queryKey: WORK_TYPES_KEY,
    queryFn: () => workTypesApi.list(),
  });
}

export function useCreateWorkType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWorkTypeInput) => workTypesApi.create(input),
    onSuccess: () => invalidateCatalog(queryClient),
  });
}

export function useUpdateWorkType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateWorkTypeInput }) =>
      workTypesApi.update(id, input),
    onSuccess: () => invalidateCatalog(queryClient),
  });
}

export function useDeleteWorkType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => workTypesApi.remove(id),
    onSuccess: () => invalidateCatalog(queryClient),
  });
}
