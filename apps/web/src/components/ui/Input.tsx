import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const baseControl =
  'h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400 transition-colors disabled:bg-slate-50 disabled:text-slate-400';

function controlBorder(invalid: boolean): string {
  return invalid
    ? 'border-red-400 focus:border-red-500'
    : 'border-slate-300 focus:border-brand-500';
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(baseControl, controlBorder(props['aria-invalid'] === true), className)}
        {...props}
      />
    );
  },
);
