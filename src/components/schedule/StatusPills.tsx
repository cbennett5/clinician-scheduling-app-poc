import type { LifecycleState, Visit } from '@/data/types';

const ORDER: { state: LifecycleState; label: string; shortLabel: string; classes: string }[] = [
  { state: 'scheduled',         label: 'Scheduled',      shortLabel: 'Sched',  classes: 'bg-sky-100 text-sky-700' },
  { state: 'confirmed',         label: 'Confirmed',      shortLabel: 'Conf',   classes: 'bg-blue-100 text-blue-700' },
  { state: 'en_route',          label: 'En Route',       shortLabel: 'ER',     classes: 'bg-amber-100 text-amber-800' },
  { state: 'in_progress',       label: 'In Progress',    shortLabel: 'IP',     classes: 'bg-green-100 text-green-700 animate-pulse' },
  { state: 'completed_no_docs', label: 'Docs Incomplete', shortLabel: 'Docs', classes: 'bg-orange-100 text-orange-700' },
  { state: 'completed',         label: 'Completed (Docs)', shortLabel: 'Done', classes: 'bg-emerald-100 text-emerald-700' },
  { state: 'missed',            label: 'Missed',         shortLabel: 'Miss',   classes: 'bg-rose-100 text-rose-700' },
  { state: 'canceled',          label: 'Canceled',       shortLabel: 'Cncl',   classes: 'bg-gray-200 text-gray-600' },
];

export function StatusPills({
  visits, onlyNonTerminal, onPillClick, oneLine = false,
}: {
  visits: Visit[];
  onlyNonTerminal?: boolean;
  onPillClick?: (state: LifecycleState) => void;
  /** When true: forces all pills onto one row using horizontal scroll if needed, and uses a responsive label
   *  that drops to a short-form below the `md` breakpoint so they fit without wrapping. */
  oneLine?: boolean;
}) {
  const counts = visits.reduce<Partial<Record<LifecycleState, number>>>((acc, v) => {
    acc[v.state] = (acc[v.state] ?? 0) + 1;
    return acc;
  }, {});

  const filtered = ORDER.filter(item => {
    if ((counts[item.state] ?? 0) === 0) return false;
    if (onlyNonTerminal && (item.state === 'completed' || item.state === 'missed' || item.state === 'canceled')) return false;
    return true;
  });

  if (filtered.length === 0) return null;

  const wrapClass = oneLine ? 'flex flex-nowrap items-center gap-1 overflow-x-auto -mx-1 px-1' : 'flex flex-wrap items-center gap-1.5';

  return (
    <div className={wrapClass}>
      {filtered.map(item => (
        <button
          key={item.state}
          onClick={() => onPillClick?.(item.state)}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 ${item.classes} hover:ring-2 hover:ring-offset-1 hover:ring-gray-300/50 transition`}
        >
          <span className="font-semibold tabular-nums">{counts[item.state]}</span>
          {oneLine ? (
            <>
              <span className="sm:hidden">{item.shortLabel}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </>
          ) : item.label}
        </button>
      ))}
    </div>
  );
}
