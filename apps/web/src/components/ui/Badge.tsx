import type { PerformerRole } from '@journal/shared';
import { PERFORMER_ROLE_LABELS } from '@journal/shared';
import { cn } from '../../lib/cn';

const roleStyles: Record<PerformerRole, string> = {
  BRIGADIER: 'bg-brand-100 text-brand-700',
  WORKER: 'bg-slate-100 text-slate-600',
  CONTRACTOR: 'bg-sky-100 text-sky-700',
};

export function RoleBadge({ role }: { role: PerformerRole }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        roleStyles[role],
      )}
    >
      {PERFORMER_ROLE_LABELS[role]}
    </span>
  );
}
