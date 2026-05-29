import { useState } from 'react';
import { Link } from 'react-router-dom';
import { API_ERROR_CODES, type WorkType } from '@journal/shared';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Alert } from '../components/ui/Alert';
import { useToast } from '../components/ui/Toast';
import { WorkTypesTable } from '../components/work-types/WorkTypesTable';
import { WorkTypeFormModal } from '../components/work-types/WorkTypeFormModal';
import { useDeleteWorkType, useWorkTypes } from '../hooks/useWorkTypes';
import { ApiClientError } from '../lib/api-client';

/** Текст ошибки при попытке удалить вид работ, используемый в журнале. */
const WORK_TYPE_IN_USE_MESSAGE =
  'Этот вид работ используется в журнале и не может быть удалён';

export function WorkTypesPage() {
  const { notify } = useToast();
  const { data: items = [], isLoading, isError, error, refetch } = useWorkTypes();
  const deleteMutation = useDeleteWorkType();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<WorkType | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkType | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (item: WorkType) => {
    setEditing(item);
    setFormOpen(true);
  };

  const openDelete = (item: WorkType) => {
    setDeleteTarget(item);
    setDeleteError(null);
  };

  const closeDelete = () => {
    setDeleteTarget(null);
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      notify('Вид работ удалён');
      closeDelete();
    } catch (err) {
      if (err instanceof ApiClientError && err.code === API_ERROR_CODES.CONFLICT) {
        const message = err.message || WORK_TYPE_IN_USE_MESSAGE;
        setDeleteError(message);
        notify(message, 'error');
        return;
      }
      const message = err instanceof ApiClientError ? err.message : 'Не удалось удалить вид работ';
      notify(message, 'error');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-brand-600">Справочник</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Виды работ</h1>
          <p className="mt-1 max-w-xl text-sm text-slate-500">
            Предзаполненный список для журнала. При добавлении записи выбирайте вид работ из
            справочника — свободный ввод не используется.
          </p>
        </div>
        <Button onClick={openCreate}>
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          Добавить вид работ
        </Button>
      </header>

      <Alert variant="info">
        Вид работ, который уже есть в записях журнала,{' '}
        <strong className="font-medium">нельзя удалить</strong> — сначала удалите или измените
        связанные записи в{' '}
        <Link to="/" className="font-medium text-brand-700 underline-offset-2 hover:underline">
          журнале работ
        </Link>
        .
      </Alert>

      <section>
        {isLoading ? (
          <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-20 text-slate-500">
            <Spinner className="mr-2 h-5 w-5" />
            Загрузка справочника…
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 py-16 text-center">
            <p className="text-sm font-medium text-red-700">
              {error instanceof ApiClientError
                ? error.message
                : 'Не удалось загрузить справочник видов работ'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Повторить
            </Button>
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Справочник пуст"
            description="Добавьте первый вид работ — он появится в форме журнала."
            action={
              <Button onClick={openCreate} size="sm">
                Добавить вид работ
              </Button>
            }
          />
        ) : (
          <WorkTypesTable items={items} onEdit={openEdit} onDelete={openDelete} />
        )}
      </section>

      <p className="text-center text-xs text-slate-400">
        Всего в справочнике: {items.length}{' '}
        {items.length === 1 ? 'позиция' : items.length < 5 ? 'позиции' : 'позиций'}
      </p>

      <WorkTypeFormModal open={formOpen} onClose={() => setFormOpen(false)} workType={editing} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить вид работ?"
        message={
          deleteTarget
            ? `«${deleteTarget.name}» (${deleteTarget.unit}) будет удалён из справочника.`
            : ''
        }
        error={deleteError}
        confirmLabel="Удалить"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onCancel={closeDelete}
      />
    </div>
  );
}
