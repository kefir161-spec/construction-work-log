import { useEffect, useMemo, useRef, useState } from 'react';
import {
  addDaysIso,
  dateToIso,
  isoToDate,
  isoToRuDate,
  startOfMonthIso,
  todayIso,
} from '../../lib/format';
import { cn } from '../../lib/cn';

interface DateRangePickerProps {
  dateFrom: string;
  dateTo: string;
  onChange: (patch: { dateFrom: string; dateTo: string }) => void;
  /** Максимально допустимая дата (ISO), например сегодня. */
  maxIso?: string;
}

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

/** Сетка 6×7 ISO-дат для месяца (с «хвостами» соседних месяцев), неделя с понедельника. */
function buildMonthGrid(viewIso: string): string[] {
  const first = isoToDate(startOfMonthIso(viewIso));
  const weekdayMonFirst = (first.getUTCDay() + 6) % 7;
  const gridStart = addDaysIso(startOfMonthIso(viewIso), -weekdayMonFirst);
  return Array.from({ length: 42 }, (_, i) => addDaysIso(gridStart, i));
}

function inRange(iso: string, from: string, to: string): boolean {
  if (!from || !to) return false;
  return iso >= from && iso <= to;
}

export function DateRangePicker({ dateFrom, dateTo, onChange, maxIso }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => startOfMonthIso(dateFrom || todayIso()));
  // Промежуточный выбор: первый клик — начало, второй — конец.
  const [pendingFrom, setPendingFrom] = useState(dateFrom);
  const [pendingTo, setPendingTo] = useState(dateTo);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // При открытии синхронизируем промежуточный выбор с актуальными фильтрами.
  useEffect(() => {
    if (open) {
      setPendingFrom(dateFrom);
      setPendingTo(dateTo);
      setView(startOfMonthIso(dateFrom || dateTo || todayIso()));
    }
  }, [open, dateFrom, dateTo]);

  const grid = useMemo(() => buildMonthGrid(view), [view]);
  const monthLabel = `${MONTHS[isoToDate(view).getUTCMonth()]} ${isoToDate(view).getUTCFullYear()}`;

  const shiftMonth = (delta: -1 | 1) => {
    const base = isoToDate(view);
    base.setUTCMonth(base.getUTCMonth() + delta);
    setView(startOfMonthIso(dateToIso(base)));
  };

  const triggerLabel = useMemo(() => {
    if (dateFrom && dateTo) return `${isoToRuDate(dateFrom)} — ${isoToRuDate(dateTo)}`;
    if (dateFrom) return `с ${isoToRuDate(dateFrom)}`;
    if (dateTo) return `по ${isoToRuDate(dateTo)}`;
    return 'Выберите период';
  }, [dateFrom, dateTo]);

  const apply = (from: string, to: string) => {
    onChange({ dateFrom: from, dateTo: to });
    setOpen(false);
  };

  const handleDayClick = (iso: string) => {
    if (maxIso && iso > maxIso) return;

    // Нет начала или диапазон уже полный — начинаем новый выбор.
    if (!pendingFrom || (pendingFrom && pendingTo)) {
      setPendingFrom(iso);
      setPendingTo('');
      return;
    }
    // Есть начало, выбираем конец.
    if (iso < pendingFrom) {
      setPendingFrom(iso);
      return;
    }
    setPendingTo(iso);
    apply(pendingFrom, iso);
  };

  const setPreset = (from: string, to: string) => {
    setPendingFrom(from);
    setPendingTo(to);
    apply(from, to);
  };

  const today = todayIso();
  const presets = [
    { label: 'Сегодня', from: today, to: today },
    { label: 'Последние 7 дней', from: addDaysIso(today, -6), to: today },
    { label: 'Последние 30 дней', from: addDaysIso(today, -29), to: today },
    { label: 'Текущий месяц', from: startOfMonthIso(today), to: today },
  ];

  const hasValue = Boolean(dateFrom || dateTo);

  return (
    <div className="relative" ref={rootRef}>
      <label className="text-sm font-medium text-slate-700">Период</label>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          'mt-1.5 flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-sm transition-colors',
          hasValue ? 'border-slate-300 text-slate-800' : 'border-slate-300 text-slate-400',
          'hover:border-brand-500 focus:border-brand-500',
        )}
      >
        <span className="flex items-center gap-2 truncate">
          <svg className="h-4 w-4 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M8 2v4M16 2v4M3 10h18M5 6h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" strokeLinejoin="round" />
          </svg>
          {triggerLabel}
        </span>
        {hasValue && (
          <span
            role="button"
            tabIndex={0}
            aria-label="Очистить период"
            onClick={(e) => {
              e.stopPropagation();
              apply('', '');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                apply('', '');
              }
            }}
            className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Выбор периода"
          className="absolute left-0 top-full z-30 mt-2 flex w-[min(92vw,34rem)] flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-xl sm:flex-row"
        >
          <div className="flex shrink-0 flex-row flex-wrap gap-1.5 sm:w-40 sm:flex-col">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPreset(p.from, p.to)}
                className="rounded-lg px-3 py-1.5 text-left text-sm text-slate-600 transition-colors hover:bg-brand-50 hover:text-brand-700"
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => apply('', '')}
              className="rounded-lg px-3 py-1.5 text-left text-sm text-slate-500 transition-colors hover:bg-slate-100"
            >
              Сбросить
            </button>
          </div>

          <div className="flex-1">
            <div className="mb-2 flex items-center justify-between">
              <button
                type="button"
                aria-label="Предыдущий месяц"
                onClick={() => shiftMonth(-1)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span className="text-sm font-semibold text-slate-700">{monthLabel}</span>
              <button
                type="button"
                aria-label="Следующий месяц"
                onClick={() => shiftMonth(1)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-1 text-xs font-medium text-slate-400">
                  {w}
                </div>
              ))}
              {grid.map((iso) => {
                const inMonth = iso.slice(0, 7) === view.slice(0, 7);
                const disabled = Boolean(maxIso && iso > maxIso);
                const isFrom = iso === pendingFrom;
                const isTo = iso === pendingTo;
                const within = inRange(iso, pendingFrom, pendingTo);
                const isToday = iso === today;
                const day = Number(iso.slice(8, 10));

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleDayClick(iso)}
                    className={cn(
                      'flex h-9 items-center justify-center rounded-md text-sm transition-colors',
                      !inMonth && 'text-slate-300',
                      inMonth && !within && !isFrom && !isTo && 'text-slate-700 hover:bg-slate-100',
                      within && !isFrom && !isTo && 'bg-brand-50 text-brand-700',
                      (isFrom || isTo) && 'bg-brand-600 font-semibold text-white hover:bg-brand-700',
                      isToday && !isFrom && !isTo && 'ring-1 ring-inset ring-brand-300',
                      disabled && 'cursor-not-allowed text-slate-200 hover:bg-transparent',
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {pendingFrom && !pendingTo && (
              <p className="mt-2 text-xs text-slate-500">
                Начало: {isoToRuDate(pendingFrom)}. Выберите конец периода.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
