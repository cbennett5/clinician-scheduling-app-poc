import type { LifecycleState } from '@/data/types';
import { Check, Car, Activity, FileText, CheckCircle2, X, Clock } from 'lucide-react';
import type { ReactNode } from 'react';

const PILL: Record<LifecycleState, { label: string; classes: string; icon: ReactNode }> = {
  unscheduled:       { label: 'Unscheduled',  classes: 'bg-gray-100 text-gray-700',         icon: <Clock className="w-3 h-3" /> },
  scheduled:         { label: 'Scheduled',    classes: 'bg-sky-100 text-sky-700',           icon: <Clock className="w-3 h-3" /> },
  confirmed:         { label: 'Confirmed',    classes: 'bg-blue-100 text-blue-700',         icon: <Check className="w-3 h-3" /> },
  en_route:          { label: 'En Route',     classes: 'bg-amber-100 text-amber-800',       icon: <Car className="w-3 h-3" /> },
  in_progress:       { label: 'In Progress',  classes: 'bg-green-100 text-green-700',       icon: <Activity className="w-3 h-3" /> },
  completed_no_docs: { label: 'Docs pending', classes: 'bg-orange-100 text-orange-700',     icon: <FileText className="w-3 h-3" /> },
  completed:         { label: 'Completed',    classes: 'bg-emerald-100 text-emerald-700',   icon: <CheckCircle2 className="w-3 h-3" /> },
  missed:            { label: 'Missed',       classes: 'bg-rose-100 text-rose-700',         icon: <X className="w-3 h-3" /> },
  canceled:          { label: 'Canceled',     classes: 'bg-gray-200 text-gray-600',         icon: <X className="w-3 h-3" /> },
};

export function StatusPill({ state }: { state: LifecycleState }) {
  const cfg = PILL[state];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.classes}`}>
      {cfg.icon}
      {cfg.label}
    </span>
  );
}
