import type { WorkType } from '@journal/shared';

interface WorkTypesTableProps {
  items: WorkType[];
  onEdit: (item: WorkType) => void;
  onDelete: (item: WorkType) => void;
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

function Actions({ item, onEdit, onDelete }: { item: WorkType } & Pick<WorkTypesTableProps, 'onEdit' | 'onDelete'>) {
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => onEdit(item)}
        aria-label={`Редактировать «${item.name}»`}
        className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-600"
      >
        <EditIcon />
      </button>
      <button
        type="button"
        onClick={() => onDelete(item)}
        aria-label={`Удалить «${item.name}»`}
        className="rounded-md p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
      >
        <DeleteIcon />
      </button>
    </div>
  );
}

export function WorkTypesTable({ items, onEdit, onDelete }: WorkTypesTableProps) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3 font-medium">Наименование</th>
              <th className="px-4 py-3 font-medium">Единица измерения</th>
              <th className="px-4 py-3 text-right font-medium">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                <td className="px-4 py-3 font-medium text-slate-800">{item.name}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {item.unit}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Actions item={item} onEdit={onEdit} onDelete={onDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {items.map((item) => (
          <article
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-800">{item.name}</p>
              <p className="mt-1 text-xs text-slate-500">
                Ед. изм.:{' '}
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
                  {item.unit}
                </span>
              </p>
            </div>
            <Actions item={item} onEdit={onEdit} onDelete={onDelete} />
          </article>
        ))}
      </div>
    </>
  );
}
