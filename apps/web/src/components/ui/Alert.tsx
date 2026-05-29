import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

type AlertVariant = 'error' | 'warning' | 'info';

const styles: Record<AlertVariant, string> = {
  error: 'border-red-200 bg-red-50 text-red-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  info: 'border-sky-200 bg-sky-50 text-sky-800',
};

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Alert({ variant = 'info', title, children, className }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn('rounded-lg border px-4 py-3 text-sm', styles[variant], className)}
    >
      {title && <p className="mb-1 font-medium">{title}</p>}
      <div className={title ? 'text-[13px] opacity-90' : undefined}>{children}</div>
    </div>
  );
}
