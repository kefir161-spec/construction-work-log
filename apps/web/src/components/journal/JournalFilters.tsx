import { useId } from 'react';
import type { WorkType } from '@journal/shared';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { DateRangePicker } from '../ui/DateRangePicker';
import { todayIso } from '../../lib/format';

export interface FiltersState {
  dateFrom: string;
  dateTo: string;
  workTypeId: string;
  sortOrder: 'asc' | 'desc';
}

interface JournalFiltersProps {
  value: FiltersState;
  workTypes: WorkType[];
  onChange: (patch: Partial<FiltersState>) => void;
  onReset: () => void;
}

export function JournalFilters({ value, workTypes, onChange, onReset }: JournalFiltersProps) {
  const typeId = useId();
  const sortId = useId();

  const hasActiveFilters =
    value.dateFrom !== '' ||
    value.dateTo !== '' ||
    value.workTypeId !== '' ||
    value.sortOrder !== 'desc';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <DateRangePicker
          dateFrom={value.dateFrom}
          dateTo={value.dateTo}
          maxIso={todayIso()}
          onChange={({ dateFrom, dateTo }) => onChange({ dateFrom, dateTo })}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor={typeId} className="text-sm font-medium text-slate-700">
            Вид работ
          </label>
          <Select
            id={typeId}
            value={value.workTypeId}
            onChange={(e) => onChange({ workTypeId: e.target.value })}
          >
            <option value="">Все виды работ</option>
            {workTypes.map((wt) => (
              <option key={wt.id} value={wt.id}>
                {wt.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={sortId} className="text-sm font-medium text-slate-700">
            Сортировка по дате
          </label>
          <Select
            id={sortId}
            value={value.sortOrder}
            onChange={(e) => onChange({ sortOrder: e.target.value as 'asc' | 'desc' })}
          >
            <option value="desc">Сначала новые</option>
            <option value="asc">Сначала старые</option>
          </Select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onReset}>
            Сбросить фильтры
          </Button>
        </div>
      )}
    </div>
  );
}
