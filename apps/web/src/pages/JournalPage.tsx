import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { WorkLogEntry } from '@journal/shared';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/Toast';
import { KpiCards } from '../components/journal/KpiCards';
import { JournalFilters, type FiltersState } from '../components/journal/JournalFilters';
import { WorkLogTable } from '../components/journal/WorkLogTable';
import { WorkLogFormModal } from '../components/journal/WorkLogFormModal';
import { PerformersSummary } from '../components/journal/PerformersSummary';
import { useWorkTypes } from '../hooks/useWorkTypes';
import {
  useDeleteWorkLogEntry,
  usePerformers,
  usePerformerSummary,
  useWorkLog,
  useWorkLogStats,
} from '../hooks/useWorkLog';
import { ApiClientError } from '../lib/api-client';

const PAGE_SIZE = 20;

const initialFilters: FiltersState = {
  dateFrom: '',
  dateTo: '',
  workTypeId: '',
  sortOrder: 'desc',
};

export function JournalPage() {
  const { notify } = useToast();
  const [filters, setFilters] = useState<FiltersState>(initialFilters);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<WorkLogEntry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkLogEntry | null>(null);

  const listQuery = useWorkLog({ ...filters, page, limit: PAGE_SIZE });
  const statsQuery = useWorkLogStats(filters);
  const performerSummaryQuery = usePerformerSummary(filters);
  const workTypesQuery = useWorkTypes();
  const performersQuery = usePerformers();
  const deleteMutation = useDeleteWorkLogEntry();

  const workTypes = useMemo(() => workTypesQuery.data ?? [], [workTypesQuery.data]);
  const performers = useMemo(() => performersQuery.data ?? [], [performersQuery.data]);
  const entries = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta;

  const updateFilters = (patch: Partial<FiltersState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(initialFilters);
    setPage(1);
  };

  const openCreate = () => {
    setEditingEntry(null);
    setFormOpen(true);
  };

  const openEdit = (entry: WorkLogEntry) => {
    setEditingEntry(entry);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      notify('Запись удалена');
      setDeleteTarget(null);
    } catch (error) {
      notify(error instanceof ApiClientError ? error.message : 'Не удалось удалить запись', 'error');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Журнал работ</h1>
          <p className="mt-1 text-sm text-slate-500">
            Учёт выполненных работ на строительном объекте.{' '}
            <Link
              to="/work-types"
              className="font-medium text-brand-700 underline-offset-2 hover:underline"
            >
              Справочник видов работ
            </Link>
          </p>
        </div>
        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          {workTypes.length === 0 && !workTypesQuery.isLoading && (
            <p className="text-xs text-amber-700 sm:text-right">
              Сначала добавьте виды работ в{' '}
              <Link to="/work-types" className="font-medium underline underline-offset-2">
                справочник
              </Link>
              .
            </p>
          )}
          <Button onClick={openCreate} disabled={workTypes.length === 0}>
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
            Добавить запись
          </Button>
        </div>
      </header>

      <KpiCards
        stats={statsQuery.data}
        workTypesCount={workTypes.length}
        loading={statsQuery.isLoading}
      />

      <JournalFilters
        value={filters}
        workTypes={workTypes}
        onChange={updateFilters}
        onReset={resetFilters}
      />

      <section className="relative">
        {listQuery.isFetching && !listQuery.isLoading && (
          <div className="absolute right-2 top-2 z-10 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs text-slate-500 shadow">
            <Spinner className="h-3.5 w-3.5" />
            Обновление…
          </div>
        )}

        {listQuery.isLoading ? (
          <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-20 text-slate-500">
            <Spinner className="mr-2 h-5 w-5" /> Загрузка записей…
          </div>
        ) : listQuery.isError ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 py-16 text-center">
            <p className="text-sm font-medium text-red-700">
              {listQuery.error instanceof ApiClientError
                ? listQuery.error.message
                : 'Не удалось загрузить записи журнала'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => listQuery.refetch()}>
              Повторить
            </Button>
          </div>
        ) : entries.length === 0 ? (
          <EmptyState
            title="Записей пока нет"
            description={
              filters.dateFrom || filters.dateTo || filters.workTypeId
                ? 'По выбранным фильтрам ничего не найдено. Измените условия поиска.'
                : 'Добавьте первую запись о выполненной работе.'
            }
            action={
              workTypes.length > 0 ? (
                <Button onClick={openCreate} size="sm">
                  Добавить запись
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="flex flex-col gap-4">
            <WorkLogTable entries={entries} onEdit={openEdit} onDelete={setDeleteTarget} />

            {meta && meta.totalPages > 1 && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
                <span className="text-slate-500">
                  Страница {meta.page} из {meta.totalPages} · всего {meta.total}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={meta.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Назад
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={meta.page >= meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Вперёд
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <PerformersSummary
        data={performerSummaryQuery.data}
        loading={performerSummaryQuery.isFetching}
        error={performerSummaryQuery.isError}
      />

      <WorkLogFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        entry={editingEntry}
        workTypes={workTypes}
        performers={performers}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить запись?"
        message={
          deleteTarget
            ? `Запись «${deleteTarget.workType?.name ?? ''}» от ${deleteTarget.workDate} будет удалена без возможности восстановления.`
            : ''
        }
        confirmLabel="Удалить"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
