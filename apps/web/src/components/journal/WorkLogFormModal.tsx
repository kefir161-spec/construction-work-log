import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  PERFORMER_ROLES,
  PERFORMER_ROLE_LABELS,
  performerRoleSchema,
  type WorkLogEntry,
  type WorkType,
} from '@journal/shared';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { DateInput } from '../ui/DateInput';
import { Textarea } from '../ui/Textarea';
import { useToast } from '../ui/Toast';
import { ApiClientError } from '../../lib/api-client';
import { todayIso } from '../../lib/format';
import { useCreateWorkLogEntry, useUpdateWorkLogEntry } from '../../hooks/useWorkLog';

const formSchema = z.object({
  workDate: z.string().min(1, 'Укажите дату выполнения работ'),
  workTypeId: z.string().min(1, 'Выберите вид работ'),
  volume: z
    .number({ invalid_type_error: 'Укажите корректный объём' })
    .positive('Объём должен быть больше 0')
    .max(1_000_000, 'Слишком большое значение объёма'),
  performerFullName: z
    .string()
    .trim()
    .min(2, 'ФИО должно содержать минимум 2 символа')
    .max(120, 'ФИО не должно превышать 120 символов'),
  performerRole: performerRoleSchema,
  comment: z.string().max(500, 'Комментарий не должен превышать 500 символов').optional(),
});

type FormValues = z.infer<typeof formSchema>;

const FIELD_NAMES = new Set<keyof FormValues>([
  'workDate',
  'workTypeId',
  'volume',
  'performerFullName',
  'performerRole',
  'comment',
]);

interface WorkLogFormModalProps {
  open: boolean;
  onClose: () => void;
  entry: WorkLogEntry | null;
  workTypes: WorkType[];
  /** Уникальные ФИО из журнала — для выбора из списка. */
  performers: string[];
}

function buildDefaults(entry: WorkLogEntry | null): FormValues {
  if (entry) {
    return {
      workDate: entry.workDate,
      workTypeId: entry.workTypeId,
      volume: entry.volume,
      performerFullName: entry.performerFullName,
      performerRole: entry.performerRole,
      comment: entry.comment ?? '',
    };
  }
  return {
    workDate: todayIso(),
    workTypeId: '',
    volume: undefined as unknown as number,
    performerFullName: '',
    performerRole: 'WORKER',
    comment: '',
  };
}

export function WorkLogFormModal({ open, onClose, entry, workTypes, performers }: WorkLogFormModalProps) {
  const { notify } = useToast();
  const isEdit = Boolean(entry);
  const createMutation = useCreateWorkLogEntry();
  const updateMutation = useUpdateWorkLogEntry();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: buildDefaults(entry),
  });

  // При каждом открытии синхронизируем форму с выбранной записью.
  useEffect(() => {
    if (open) reset(buildDefaults(entry));
  }, [open, entry, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      workDate: values.workDate,
      workTypeId: values.workTypeId,
      volume: values.volume,
      performerFullName: values.performerFullName.trim(),
      performerRole: values.performerRole,
      comment: values.comment?.trim() ? values.comment.trim() : null,
    };

    try {
      if (entry) {
        await updateMutation.mutateAsync({ id: entry.id, input: payload });
        notify('Запись обновлена');
      } else {
        await createMutation.mutateAsync(payload);
        notify('Запись успешно добавлена');
      }
      onClose();
    } catch (error) {
      if (error instanceof ApiClientError && error.details?.length) {
        // Раскладываем ошибки валидации backend по соответствующим полям.
        for (const detail of error.details) {
          if (FIELD_NAMES.has(detail.field as keyof FormValues)) {
            setError(detail.field as keyof FormValues, { message: detail.message });
          }
        }
        notify('Проверьте правильность заполнения полей', 'error');
      } else {
        notify(error instanceof Error ? error.message : 'Не удалось сохранить запись', 'error');
      }
    }
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Редактирование записи' : 'Новая запись'}
      description={
        isEdit
          ? 'Измените данные о выполненной работе'
          : 'Добавьте информацию о выполненной за день работе'
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>
            Отмена
          </Button>
          <Button type="submit" form="work-log-form" loading={isSubmitting}>
            {isEdit ? 'Сохранить' : 'Добавить запись'}
          </Button>
        </>
      }
    >
      <form id="work-log-form" onSubmit={onSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2" noValidate>
        <Field label="Дата выполнения" required error={errors.workDate?.message}>
          {(props) => (
            <DateInput
              value={watch('workDate')}
              maxIso={todayIso()}
              onChange={(iso) => setValue('workDate', iso, { shouldValidate: true })}
              aria-invalid={props['aria-invalid']}
              aria-describedby={props['aria-describedby']}
              id={props.id}
            />
          )}
        </Field>

        <Field label="Вид работ" required error={errors.workTypeId?.message}>
          {(props) => (
            <Select {...props} {...register('workTypeId')} defaultValue="">
              <option value="" disabled>
                Выберите вид работ
              </option>
              {workTypes.map((wt) => (
                <option key={wt.id} value={wt.id}>
                  {wt.name} ({wt.unit})
                </option>
              ))}
            </Select>
          )}
        </Field>

        <Field label="Объём" required error={errors.volume?.message} hint="Число больше 0">
          {(props) => (
            <Input
              type="number"
              step="0.001"
              min="0"
              placeholder="Например: 24"
              {...props}
              {...register('volume', { valueAsNumber: true })}
            />
          )}
        </Field>

        <Field label="Роль исполнителя" required error={errors.performerRole?.message}>
          {(props) => (
            <Select {...props} {...register('performerRole')}>
              {PERFORMER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {PERFORMER_ROLE_LABELS[role]}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <div className="sm:col-span-2">
          <Field
            label="ФИО исполнителя"
            required
            error={errors.performerFullName?.message}
            hint="Выберите из списка или введите новое ФИО"
          >
            {(props) => (
              <>
                <Input
                  placeholder="Иванов Иван Иванович"
                  list="journal-performers"
                  {...props}
                  {...register('performerFullName')}
                />
                <datalist id="journal-performers">
                  {performers.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </>
            )}
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field
            label="Комментарий"
            error={errors.comment?.message}
            hint="Необязательно, до 500 символов"
          >
            {(props) => (
              <Textarea rows={3} placeholder="Дополнительная информация" {...props} {...register('comment')} />
            )}
          </Field>
        </div>
      </form>
    </Modal>
  );
}
