import type { LifecycleState, Visit } from '@/data/types';

const ORDER: { state: LifecycleState; label: string; classes: string }[] = [
  { state: 'scheduled',         label: 'Scheduled',    classes: 'bg-sky-100 text-sky-700' },
  { state: 'confirmed',         label: 'Confirmed',    classes: 'bg-blue-100 text-blue-700' },
  { state: 'en_route',          label: 'En Route',     classes: 'bg-amber-100 text-amber-800' },
  { state: 'in_progress',       label: 'In Progress',  classes: 'bg-green-100 text-green-700 animate-pulse' },
  { state: 'completed_no_docs', label: 'Docs Incomplete', classes: 'bg-orange-100 text-orange-700' },
  { state: 'completed',         label: 'Completed (Docs)', classes: 'bg-emerald-100 text-emerald-700' },
  { state: 'missed',            label: 'Missed',       classes: 'bg-rose-100 text-rose-700' },
  { state: 'canceled',          label: 'Canceled',     classes: 'bg-gray-200 text-gray-600' },
];

export function StatusPills({
  visits, onlyNonTerminal, onPillClick,
}: {
  visits: Visit[];
  onlyNonTerminal?: boolean;
  onPillClick?: (state: LifecycleState) => void;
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

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {filtered.map(item => (
        <button
          key={item.state}
          onClick={() => onPillClick?.(item.state)}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${item.classes} hover:ring-2 hover:ring-offset-1 hover:ring-gray-300/50 transition`}
        >
          <span className="font-semibold tabular-nums">{counts[item.state]}</span> {item.label}
        </button>
      ))}
    </div>
  );
}
