import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    const invalid = props['aria-invalid'] === true;
    return (
      <textarea
        ref={ref}
        className={cn(
          'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 transition-colors',
          invalid ? 'border-red-400 focus:border-red-500' : 'border-slate-300 focus:border-brand-500',
          className,
        )}
        {...props}
      />
    );
  },
);
