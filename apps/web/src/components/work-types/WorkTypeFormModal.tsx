import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createWorkTypeSchema,
  type CreateWorkTypeInput,
  type WorkType,
} from '@journal/shared';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Input } from '../ui/Input';
import { useToast } from '../ui/Toast';
import { ApiClientError } from '../../lib/api-client';
import { useCreateWorkType, useUpdateWorkType } from '../../hooks/useWorkTypes';

type FormValues = CreateWorkTypeInput;

const COMMON_UNITS = ['м²', 'м³', 'кг', 'п.м.', 'шт.', 'т'];

interface WorkTypeFormModalProps {
  open: boolean;
  onClose: () => void;
  workType: WorkType | null;
}

function buildDefaults(workType: WorkType | null): FormValues {
  if (workType) {
    return { name: workType.name, unit: workType.unit };
  }
  return { name: '', unit: '' };
}

export function WorkTypeFormModal({ open, onClose, workType }: WorkTypeFormModalProps) {
  const { notify } = useToast();
  const isEdit = Boolean(workType);
  const createMutation = useCreateWorkType();
  const updateMutation = useUpdateWorkType();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(createWorkTypeSchema),
    defaultValues: buildDefaults(workType),
  });

  useEffect(() => {
    if (open) reset(buildDefaults(workType));
  }, [open, workType, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const payload = { name: values.name.trim(), unit: values.unit.trim() };

    try {
      if (workType) {
        await updateMutation.mutateAsync({ id: workType.id, input: payload });
        notify('Вид работ обновлён');
      } else {
        await createMutation.mutateAsync(payload);
        notify('Вид работ успешно добавлен');
      }
      onClose();
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.details?.length) {
          for (const detail of error.details) {
            if (detail.field === 'name' || detail.field === 'unit') {
              setError(detail.field, { message: detail.message });
            }
          }
          notify('Проверьте правильность заполнения полей', 'error');
          return;
        }
        notify(error.message, 'error');
        return;
      }
      notify('Не удалось сохранить вид работ', 'error');
    }
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Редактирование вида работ' : 'Новый вид работ'}
      description={
        isEdit
          ? 'Измените наименование или единицу измерения'
          : 'Добавьте вид работ в справочник для выбора в журнале'
      }
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>
            Отмена
          </Button>
          <Button type="submit" form="work-type-form" loading={isSubmitting}>
            {isEdit ? 'Сохранить' : 'Добавить'}
          </Button>
        </>
      }
    >
      <form id="work-type-form" onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Field label="Наименование" required error={errors.name?.message}>
          {(props) => (
            <Input placeholder="Например: Кладка перегородок" {...props} {...register('name')} />
          )}
        </Field>

        <Field
          label="Единица измерения"
          required
          error={errors.unit?.message}
          hint="Используется при отображении объёма в журнале"
        >
          {(props) => (
            <>
              <Input placeholder="м², м³, кг…" list="unit-suggestions" {...props} {...register('unit')} />
              <datalist id="unit-suggestions">
                {COMMON_UNITS.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </>
          )}
        </Field>
      </form>
    </Modal>
  );
}
