import { Clock, CheckCircle2, Minus } from 'lucide-react';
import type { CellEvent } from './calendarTypes';
import { patientShortName, exceptionLabel } from './calendarHelpers';

export function EventPill({ event }: { event: CellEvent }) {
  let label = '';
  let bgClass = '';
  let borderClass = '';

  if (event.kind === 'visit') {
    label = patientShortName(event.visit.patient.name);
    bgClass = 'bg-sky-50';
    borderClass = 'border-sky-400';
  } else if (event.kind === 'stop') {
    label = event.exception.description ?? 'Stop';
    bgClass = 'bg-amber-50';
    borderClass = 'border-amber-400';
  } else {
    label = exceptionLabel(event.exception.type);
    bgClass = 'bg-gray-100';
    borderClass = 'border-gray-400';
  }

  return (
    <div
      className={`flex items-center gap-1 text-[10px] leading-tight rounded px-1 py-0.5 truncate border-l-2 ${bgClass} ${borderClass}`}
      title={label}
    >
      <span className="truncate">{label}</span>
      {event.kind === 'visit' && (
        <span className="ml-auto shrink-0 text-gray-400">
          {event.visit.state === 'completed' || event.visit.state === 'completed_no_docs' ? (
            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />
          ) : event.visit.state === 'missed' || event.visit.state === 'canceled' ? (
            <Minus className="w-2.5 h-2.5 text-rose-400" />
          ) : (
            <Clock className="w-2.5 h-2.5 text-sky-400" />
          )}
        </span>
      )}
    </div>
  );
}
