import type { Visit } from '@/data/types';
import type { ScheduleException } from '@/state/scheduleStore';
import { StatusPill } from '@/components/schedule/StatusPill';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetHandle,
} from '@/components/ui/sheet';
import type { CellEvent } from './calendarTypes';
import { formatFullDate, formatTime, formatMinutes, exceptionLabel } from './calendarHelpers';

interface DayBottomSheetProps {
  iso: string;
  events: CellEvent[];
  open: boolean;
  onClose: () => void;
  onGoToDay: (iso: string) => void;
}

export function DayBottomSheet({ iso, events, open, onClose, onGoToDay }: DayBottomSheetProps) {
  const visits = events.filter((e): e is { kind: 'visit'; visit: Visit } => e.kind === 'visit');
  const exceptions = events.filter(
    (e): e is { kind: 'exception'; exception: ScheduleException } => e.kind === 'exception'
  );
  const stops = events.filter(
    (e): e is { kind: 'stop'; exception: ScheduleException } => e.kind === 'stop'
  );

  const totalMinutes = visits.reduce((sum, e) => sum + e.visit.durationMinutes, 0);

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <SheetContent side="bottom" aria-describedby="day-sheet-desc">
        {/* Decorative drag handle */}
        <SheetHandle />

        {/* Header */}
        <SheetHeader>
          <SheetTitle>{iso ? formatFullDate(iso) : ''}</SheetTitle>
          <SheetDescription id="day-sheet-desc">
            {visits.length} visit{visits.length !== 1 ? 's' : ''}
            {totalMinutes > 0 && ` · ${formatMinutes(totalMinutes)} total`}
          </SheetDescription>
        </SheetHeader>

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
        <div className="divide-y divide-gray-50">
          {visits.map((e) => (
            <button
              key={e.visit.id}
              className="w-full text-left px-4 py-3 hover:bg-gray-50 active:bg-gray-100 transition-colors"
              onClick={() => onGoToDay(iso)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {e.visit.patient.name}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">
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
            <div key={e.exception.id} className="px-4 py-3">
              <div className="text-sm font-medium text-amber-700">
                {e.exception.description ?? 'Stop'}
              </div>
              {e.exception.address && (
                <div className="text-xs text-gray-500 mt-0.5">{e.exception.address}</div>
              )}
            </div>
          ))}
          {events.length === 0 && (
            <div className="px-4 py-4 text-sm text-gray-400 text-center">No events</div>
          )}
        </div>

        {/* Footer */}
        <SheetFooter>
          <button
            className="w-full text-sm font-medium text-blue-600 hover:text-blue-700 py-2 text-center"
            onClick={() => onGoToDay(iso)}
          >
            Go to this day →
          </button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
