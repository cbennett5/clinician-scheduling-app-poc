import { useRef, useEffect } from 'react';
import type { Visit } from '@/data/types';
import type { ScheduleException } from '@/state/scheduleStore';
import { StatusPill } from '@/components/schedule/StatusPill';
import type { CellEvent } from './calendarTypes';
import { formatFullDate, formatTime, formatMinutes, exceptionLabel } from './calendarHelpers';

interface DayPopoverProps {
  iso: string;
  events: CellEvent[];
  anchorSide: 'right' | 'left';
  onClose: () => void;
  onGoToDay: (iso: string) => void;
}

export function DayPopover({ iso, events, anchorSide, onClose, onGoToDay }: DayPopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const visits = events.filter((e): e is { kind: 'visit'; visit: Visit } => e.kind === 'visit');
  const exceptions = events.filter(
    (e): e is { kind: 'exception'; exception: ScheduleException } => e.kind === 'exception'
  );
  const stops = events.filter(
    (e): e is { kind: 'stop'; exception: ScheduleException } => e.kind === 'stop'
  );

  const totalMinutes = visits.reduce((sum, e) => sum + e.visit.durationMinutes, 0);
  const posClass = anchorSide === 'right' ? 'left-full ml-2 top-0' : 'right-full mr-2 top-0';

  return (
    <div
      ref={ref}
      className={`absolute ${posClass} z-[100] w-80 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-2 border-b border-gray-100">
        <div className="text-sm font-semibold text-gray-900">{formatFullDate(iso)}</div>
        <div className="text-xs text-gray-500 mt-0.5">
          {visits.length} visit{visits.length !== 1 ? 's' : ''}
          {totalMinutes > 0 && ` · ${formatMinutes(totalMinutes)} total`}
        </div>
      </div>

      {/* Exception banners */}
      {exceptions.length > 0 && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-100">
          {exceptions.map((e) => (
            <div key={e.exception.id} className="text-xs text-amber-800 font-medium">
              {exceptionLabel(e.exception.type)}
              {e.exception.notes ? `: ${e.exception.notes}` : ''}
              {e.exception.description ? `: ${e.exception.description}` : ''}
            </div>
          ))}
        </div>
      )}

      {/* Visit list */}
      <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
        {visits.map((e) => (
          <button
            key={e.visit.id}
            className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors"
            onClick={() => onGoToDay(iso)}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-medium text-gray-900 truncate">
                  {e.visit.patient.name}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  {e.visit.startTime ? formatTime(e.visit.startTime) : 'Time TBD'}
                  {' · '}
                  {formatMinutes(e.visit.durationMinutes)}
                  {' · '}
                  {e.visit.serviceCode}
                </div>
              </div>
              <StatusPill state={e.visit.state} compact />
            </div>
          </button>
        ))}
        {stops.map((e) => (
          <div key={e.exception.id} className="px-4 py-2.5">
            <div className="text-xs font-medium text-amber-700">
              {e.exception.description ?? 'Stop'}
            </div>
            {e.exception.address && (
              <div className="text-[11px] text-gray-500 mt-0.5">{e.exception.address}</div>
            )}
          </div>
        ))}
        {events.length === 0 && (
          <div className="px-4 py-3 text-xs text-gray-400 text-center">No events</div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-100">
        <button
          className="w-full text-xs font-medium text-blue-600 hover:text-blue-700 text-center"
          onClick={() => onGoToDay(iso)}
        >
          Go to this day →
        </button>
      </div>
    </div>
  );
}
