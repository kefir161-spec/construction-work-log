import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    const invalid = props['aria-invalid'] === true;
    return (
      <select
        ref={ref}
        className={cn(
          'h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 transition-colors disabled:bg-slate-50',
          invalid ? 'border-red-400 focus:border-red-500' : 'border-slate-300 focus:border-brand-500',
          className,
        )}
        {...props}
      >
        {children}
      </select>
    );
  },
);
