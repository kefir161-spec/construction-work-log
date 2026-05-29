import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateWorkLogEntryInput, UpdateWorkLogEntryInput } from '@journal/shared';
import { workLogApi, type WorkLogFilters } from '../api/work-log';

const WORK_LOG_KEY = 'work-log';

export function useWorkLog(filters: WorkLogFilters) {
  return useQuery({
    queryKey: [WORK_LOG_KEY, 'list', filters],
    queryFn: () => workLogApi.list(filters),
    // Сохраняем предыдущие данные при смене фильтров — таблица не «мигает».
    placeholderData: (previous) => previous,
  });
}

export function usePerformers() {
  return useQuery({
    queryKey: [WORK_LOG_KEY, 'performers'],
    queryFn: () => workLogApi.performers(),
    staleTime: 60_000,
  });
}

export function useWorkLogStats(
  filters: Pick<WorkLogFilters, 'dateFrom' | 'dateTo' | 'workTypeId'>,
) {
  return useQuery({
    queryKey: [WORK_LOG_KEY, 'stats', filters],
    queryFn: () => workLogApi.stats(filters),
    placeholderData: (previous) => previous,
  });
}

export function usePerformerSummary(
  filters: Pick<WorkLogFilters, 'dateFrom' | 'dateTo' | 'workTypeId'>,
) {
  return useQuery({
    queryKey: [WORK_LOG_KEY, 'by-performer', filters],
    queryFn: () => workLogApi.byPerformer(filters),
    placeholderData: (previous) => previous,
  });
}

/** Инвалидация всех списков журнала после мутаций — аккуратный refetch. */
function useInvalidateWorkLog() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: [WORK_LOG_KEY] });
  };
}

export function useCreateWorkLogEntry() {
  const invalidate = useInvalidateWorkLog();
  return useMutation({
    mutationFn: (input: CreateWorkLogEntryInput) => workLogApi.create(input),
    onSuccess: invalidate,
  });
}

export function useUpdateWorkLogEntry() {
  const invalidate = useInvalidateWorkLog();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateWorkLogEntryInput }) =>
      workLogApi.update(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteWorkLogEntry() {
  const invalidate = useInvalidateWorkLog();
  return useMutation({
    mutationFn: (id: string) => workLogApi.remove(id),
    onSuccess: invalidate,
  });
}
