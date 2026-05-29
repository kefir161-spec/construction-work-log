import { useState } from 'react';
import type { PerformerSummary } from '@journal/shared';
import { PERFORMER_ROLE_LABELS } from '@journal/shared';
import { formatDateShort, formatNumber } from '../../lib/format';
import { Spinner } from '../ui/Spinner';

interface PerformersSummaryProps {
  data?: PerformerSummary[];
  loading: boolean;
  error?: boolean;
}

function VolumeChips({ volumeByUnit }: { volumeByUnit: PerformerSummary['volumeByUnit'] }) {
  if (volumeByUnit.length === 0) return <span className="text-slate-400">—</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {volumeByUnit.map((v) => (
        <span
          key={v.unit}
          className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-700"
        >
          {formatNumber(v.total)} {v.unit}
        </span>
      ))}
    </div>
  );
}

function PerformerRow({ performer }: { performer: PerformerSummary }) {
  const [expanded, setExpanded] = useState(false);
  const rolesLabel = performer.roles.map((r) => PERFORMER_ROLE_LABELS[r]).join(', ');

  return (
    <div className="overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50"
      >
        <svg
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${expanded ? 'rotate-90' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
          {performer.performerFullName.slice(0, 2).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-slate-800">{performer.performerFullName}</p>
          <p className="truncate text-xs text-slate-500">
            {rolesLabel} · {performer.totalEntries}{' '}
            {performer.totalEntries === 1 ? 'запись' : performer.totalEntries < 5 ? 'записи' : 'записей'}
            {performer.lastWorkDate ? ` · посл. ${formatDateShort(performer.lastWorkDate)}` : ''}
          </p>
        </div>

        <div className="hidden shrink-0 sm:block">
          <VolumeChips volumeByUnit={performer.volumeByUnit} />
        </div>
      </button>

      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 pl-16">
          <div className="mb-2 sm:hidden">
            <VolumeChips volumeByUnit={performer.volumeByUnit} />
          </div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
            Объём по видам работ
          </p>
          <ul className="divide-y divide-slate-200/70 overflow-hidden rounded-lg border border-slate-200 bg-white">
            {performer.workTypes.map((wt) => (
              <li key={wt.workTypeId} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                <span className="min-w-0 truncate text-slate-700">{wt.name}</span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="text-xs text-slate-400">
                    {wt.entries} {wt.entries === 1 ? 'запись' : wt.entries < 5 ? 'записи' : 'записей'}
                  </span>
                  <span className="tabular-nums font-medium text-slate-800">
                    {formatNumber(wt.total)} {wt.unit}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function PerformersSummary({ data, loading, error }: PerformersSummaryProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">Объём работ по исполнителям</h2>
          <p className="text-xs text-slate-500">
            Нажмите на исполнителя, чтобы увидеть детализацию по видам работ
          </p>
        </div>
        {loading && <Spinner className="h-4 w-4 text-slate-400" />}
      </header>

      {error ? (
        <p className="px-4 py-8 text-center text-sm text-red-600">Не удалось загрузить сводку</p>
      ) : !data || data.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-slate-500">
          {loading ? 'Загрузка…' : 'Нет данных за выбранный период'}
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {data.map((performer) => (
            <PerformerRow key={performer.performerFullName} performer={performer} />
          ))}
        </div>
      )}
    </section>
  );
}
