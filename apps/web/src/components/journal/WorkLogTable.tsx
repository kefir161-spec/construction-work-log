import type { WorkLogEntry } from '@journal/shared';
import { formatDate, formatDateShort, formatNumber } from '../../lib/format';
import { RoleBadge } from '../ui/Badge';

interface WorkLogTableProps {
  entries: WorkLogEntry[];
  onEdit: (entry: WorkLogEntry) => void;
  onDelete: (entry: WorkLogEntry) => void;
}

function EditIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m5 5v6m4-6v6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ActionButtons({ entry, onEdit, onDelete }: { entry: WorkLogEntry } & Pick<WorkLogTableProps, 'onEdit' | 'onDelete'>) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onEdit(entry)}
        aria-label={`Редактировать запись от ${formatDateShort(entry.workDate)}`}
        className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-600"
      >
        <EditIcon />
      </button>
      <button
        type="button"
        onClick={() => onDelete(entry)}
        aria-label={`Удалить запись от ${formatDateShort(entry.workDate)}`}
        className="rounded-md p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
      >
        <DeleteIcon />
      </button>
    </div>
  );
}

export function WorkLogTable({ entries, onEdit, onDelete }: WorkLogTableProps) {
  return (
    <>
      {/* Desktop: таблица */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3 font-medium">Дата</th>
              <th className="px-4 py-3 font-medium">Вид работ</th>
              <th className="px-4 py-3 text-right font-medium">Объём</th>
              <th className="px-4 py-3 font-medium">Исполнитель</th>
              <th className="px-4 py-3 font-medium">Роль</th>
              <th className="px-4 py-3 font-medium">Комментарий</th>
              <th className="px-4 py-3 text-right font-medium">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map((entry) => (
              <tr key={entry.id} className="transition-colors hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-3 text-slate-700">{formatDate(entry.workDate)}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{entry.workType?.name ?? '—'}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700">
                  {formatNumber(entry.volume)} {entry.workType?.unit ?? ''}
                </td>
                <td className="px-4 py-3 text-slate-700">{entry.performerFullName}</td>
                <td className="px-4 py-3">
                  <RoleBadge role={entry.performerRole} />
                </td>
                <td className="max-w-xs px-4 py-3 text-slate-500">
                  <span className="line-clamp-2">{entry.comment || '—'}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <ActionButtons entry={entry} onEdit={onEdit} onDelete={onDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: карточки */}
      <div className="flex flex-col gap-3 lg:hidden">
        {entries.map((entry) => (
          <article key={entry.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">{entry.workType?.name ?? '—'}</p>
                <p className="text-xs text-slate-500">{formatDate(entry.workDate)}</p>
              </div>
              <ActionButtons entry={entry} onEdit={onEdit} onDelete={onDelete} />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div>
                <dt className="text-xs text-slate-400">Объём</dt>
                <dd className="tabular-nums text-slate-700">
                  {formatNumber(entry.volume)} {entry.workType?.unit ?? ''}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Роль</dt>
                <dd>
                  <RoleBadge role={entry.performerRole} />
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-400">Исполнитель</dt>
                <dd className="text-slate-700">{entry.performerFullName}</dd>
              </div>
              {entry.comment && (
                <div className="col-span-2">
                  <dt className="text-xs text-slate-400">Комментарий</dt>
                  <dd className="text-slate-600">{entry.comment}</dd>
                </div>
              )}
            </dl>
          </article>
        ))}
      </div>
    </>
  );
}
