import { useMemo } from 'react';
import { useSchedule } from '@/state/scheduleStore';
import {
  TODAY_ISO,
  WEEKDAY_LABELS,
  WEEKDAY_LABELS_SHORT,
  buildCalendarGrid,
  buildCellEvents,
  computeMonthlyTotals,
  dayKeyFromDate,
} from './calendarHelpers';
import type { CellEvent } from './calendarTypes';
import { CalendarCell } from './CalendarCell';
import { PatientSearchResults } from './PatientSearchResults';
import { CalendarFooter } from './MonthlyTotals';

export interface CalendarGridProps {
  viewYear: number;
  viewMonth: number;
  selectedISO: string | null;
  popoverISO: string | null;
  searchQuery: string;
  isSearching: boolean;
  isMobile: boolean;
  onCellClick: (iso: string, events: CellEvent[]) => void;
  onPopoverClose: () => void;
  onGoToDay: (iso: string) => void;
  getPopoverSide: (idx: number) => 'right' | 'left';
}

export function CalendarGrid({
  viewYear,
  viewMonth,
  selectedISO,
  popoverISO,
  searchQuery,
  isSearching,
  isMobile,
  onCellClick,
  onPopoverClose,
  onGoToDay,
  getPopoverSide,
}: CalendarGridProps) {
  const { state } = useSchedule();

  const cells = useMemo(
    () => buildCalendarGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const totals = useMemo(
    () => computeMonthlyTotals(viewYear, viewMonth, state.visitsByDate),
    [viewYear, viewMonth, state.visitsByDate]
  );

  if (isSearching) {
    return (
      <div className={`overflow-y-auto ${isMobile ? 'flex-1 px-3 py-2' : 'max-h-[520px]'} pr-0.5`}>
        <PatientSearchResults
          query={searchQuery}
          visitsByDate={state.visitsByDate}
          onRowClick={onGoToDay}
        />
      </div>
    );
  }

  return (
    <div className={isMobile ? 'flex flex-col flex-1 px-2' : ''}>
      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {(isMobile ? WEEKDAY_LABELS_SHORT : WEEKDAY_LABELS).map((label, i) => (
          <div
            key={i}
            className="text-[10px] font-semibold uppercase tracking-wide text-gray-400 text-center py-1"
          >
            {label}
          </div>
        ))}
      </div>

      {/* Grid cells */}
      <div className={`grid grid-cols-7 ${isMobile ? 'gap-0.5 flex-1' : 'gap-1'}`}>
        {cells.map((iso, idx) => {
          const events = buildCellEvents(iso, state.visitsByDate[iso] ?? [], state.scheduleExceptions);
          const dayKey = dayKeyFromDate(iso);
          const isDayOff = !state.weeklySchedule[dayKey as keyof typeof state.weeklySchedule]?.enabled;
          const hasModifiedHours = state.scheduleExceptions.some(
            ex => ex.type === 'modified_hours' && iso >= ex.startDate && iso <= (ex.endDate ?? ex.startDate)
          );
          const hasException = state.scheduleExceptions.some(ex => {
            if (ex.type === 'stop') return false;
            return iso >= ex.startDate && iso <= (ex.endDate ?? ex.startDate);
          });
          return (
            <CalendarCell
              key={iso}
              iso={iso}
              currentMonth={viewMonth}
              isSelected={selectedISO === iso}
              isToday={iso === TODAY_ISO}
              isDayOff={isDayOff}
              hasModifiedHours={hasModifiedHours}
              hasException={hasException}
              events={events}
              isMobile={isMobile}
              onClick={() => onCellClick(iso, events)}
              onDoubleClick={() => onGoToDay(iso)}
              showPopover={popoverISO === iso}
              popoverSide={getPopoverSide(idx)}
              onPopoverClose={onPopoverClose}
              onGoToDay={onGoToDay}
            />
          );
        })}
      </div>

      {/* Desktop footer: legend + monthly totals */}
      {!isMobile && (
        <CalendarFooter
          viewYear={viewYear}
          viewMonth={viewMonth}
          totals={totals}
          isSearching={isSearching}
        />
      )}
    </div>
  );
}
