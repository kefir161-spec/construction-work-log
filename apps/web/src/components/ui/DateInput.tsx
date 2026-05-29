import { useEffect, useId, useState, type InputHTMLAttributes } from 'react';
import { isoToRuDate, ruDateToIso } from '../../lib/format';
import { cn } from '../../lib/cn';

interface DateInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  /** Значение в формате YYYY-MM-DD (для API). */
  value: string;
  onChange: (iso: string) => void;
  /** Подпись внутри группы, например «с» или «по». */
  subLabel?: string;
  invalid?: boolean;
  /** Максимальная дата (ISO), например сегодня для журнала. */
  maxIso?: string;
  minIso?: string;
}

/**
 * Поле даты с отображением в русском формате дд.мм.гггг.
 * Внутренне хранит и отдаёт ISO YYYY-MM-DD.
 */
export function DateInput({
  value,
  onChange,
  subLabel,
  invalid,
  maxIso,
  minIso,
  className,
  id: externalId,
  ...props
}: DateInputProps) {
  const autoId = useId();
  const id = externalId ?? autoId;
  const [text, setText] = useState(() => isoToRuDate(value));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setText(isoToRuDate(value));
    setError(null);
  }, [value]);

  const commit = (raw: string) => {
    if (!raw.trim()) {
      onChange('');
      setError(null);
      return;
    }
    const iso = ruDateToIso(raw);
    if (iso === null) {
      setError('Формат: дд.мм.гггг');
      return;
    }
    if (maxIso && iso > maxIso) {
      setError('Дата не может быть позже допустимой');
      return;
    }
    if (minIso && iso < minIso) {
      setError('Дата не может быть раньше допустимой');
      return;
    }
    setError(null);
    onChange(iso);
    setText(isoToRuDate(iso));
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      {subLabel && (
        <label htmlFor={id} className="text-xs font-medium text-slate-500">
          {subLabel}
        </label>
      )}
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="дд.мм.гггг"
        value={text}
        aria-invalid={invalid || Boolean(error)}
        onChange={(e) => setText(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit(text);
        }}
        className={cn(
          'h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400',
          error || invalid
            ? 'border-red-400 focus:border-red-500'
            : 'border-slate-300 focus:border-brand-500',
          className,
        )}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
