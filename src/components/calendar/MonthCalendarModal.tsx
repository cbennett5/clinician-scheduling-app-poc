import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useSchedule } from '@/state/scheduleStore';
import { useIsMobile } from '@/viewport/ViewportContext';

import {
  TODAY_ISO,
  formatMonthYear,
  buildCellEvents,
  computeMonthlyTotals,
} from './calendarHelpers';
import type { CellEvent } from './calendarTypes';
import { CalendarGrid } from './CalendarGrid';
import type { CalendarGridProps } from './CalendarGrid';
import { DayBottomSheet } from './DayBottomSheet';
import { MobileTotalsCard } from './MonthlyTotals';

// ─── Props ────────────────────────────────────────────────────────────────────

interface MonthCalendarModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialDate?: string;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function MonthCalendarModal({ open, onOpenChange, initialDate }: MonthCalendarModalProps) {
  const { state, dispatch } = useSchedule();
  const isMobile = useIsMobile();

  const seed = initialDate ?? state.currentDate ?? TODAY_ISO;
  const [seedY, seedM] = seed.split('-').map(Number);

  const [viewYear, setViewYear] = useState(seedY);
  const [viewMonth, setViewMonth] = useState(seedM - 1); // 0-indexed
  const [selectedISO, setSelectedISO] = useState<string | null>(null);
  const [popoverISO, setPopoverISO] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isSearching = searchQuery.trim() !== '';

  // Sync view to open/initialDate changes
  useEffect(() => {
    if (open) {
      const anchor = initialDate ?? state.currentDate ?? TODAY_ISO;
      const [y, m] = anchor.split('-').map(Number);
      setViewYear(y);
      setViewMonth(m - 1);
    }
  }, [open, initialDate, state.currentDate]);

  // ── Navigation ───────────────────────────────────────────────────────────────

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else { setViewMonth(m => m - 1); }
    setPopoverISO(null);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else { setViewMonth(m => m + 1); }
    setPopoverISO(null);
  }

  function goToToday() {
    const [ty, tm] = TODAY_ISO.split('-').map(Number);
    setViewYear(ty);
    setViewMonth(tm - 1);
    setSelectedISO(TODAY_ISO);
    setPopoverISO(null);
  }

  // ── Cell interaction ─────────────────────────────────────────────────────────

  const handleCellClick = useCallback((iso: string, events: CellEvent[]) => {
    // Treat a second click within 250ms as a double-click → navigate
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
      dispatch({ type: 'SET_CURRENT_DATE', date: iso });
      onOpenChange(false);
      return;
    }
    clickTimerRef.current = setTimeout(() => {
      clickTimerRef.current = null;
      setSelectedISO(iso);
      if (events.length > 0) {
        setPopoverISO(prev => prev === iso ? null : iso);
      } else {
        setPopoverISO(null);
      }
    }, 250);
  }, [dispatch, onOpenChange]);

  function handleGoToDay(iso: string) {
    dispatch({ type: 'SET_CURRENT_DATE', date: iso });
    setSearchQuery('');
    onOpenChange(false);
  }

  function getPopoverSide(cellIndex: number): 'right' | 'left' {
    return cellIndex % 7 >= 5 ? 'left' : 'right';
  }

  const popoverEvents = useMemo(() =>
    popoverISO
      ? buildCellEvents(popoverISO, state.visitsByDate[popoverISO] ?? [], state.scheduleExceptions)
      : [],
    [popoverISO, state.visitsByDate, state.scheduleExceptions]
  );

  const totals = useMemo(
    () => computeMonthlyTotals(viewYear, viewMonth, state.visitsByDate),
    [viewYear, viewMonth, state.visitsByDate]
  );

  const gridProps: CalendarGridProps = {
    viewYear, viewMonth, selectedISO, popoverISO,
    searchQuery, isSearching, isMobile,
    onCellClick: handleCellClick,
    onPopoverClose: () => setPopoverISO(null),
    onGoToDay: handleGoToDay,
    getPopoverSide,
  };

  // ── Shared search bar ────────────────────────────────────────────────────────

  const searchBar = (compact: boolean) => (
    <div className={`relative ${compact ? '' : 'mt-2'}`}>
      <Search className={`absolute left-2.5 top-1/2 -translate-y-1/2 ${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-gray-400 pointer-events-none`} />
      <input
        type="text"
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        placeholder="Search patient name…"
        className={`w-full ${compact ? 'pl-8 pr-7 py-1.5 w-52' : 'pl-9 pr-8 py-2'} text-sm rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-300`}
      />
      {searchQuery && (
        <button
          onClick={() => setSearchQuery('')}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          aria-label="Clear search"
        >
          <X className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        </button>
      )}
    </div>
  );

  // ── Mobile path: inline absolute overlay inside the phone frame ──────────────

  if (isMobile) {
    if (!open) return null;

    return (
      <div className="absolute inset-0 z-50 bg-white flex flex-col overflow-hidden">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-3 pt-3 pb-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-0.5">
              <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors" aria-label="Previous month">
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              <span className="text-sm font-semibold text-gray-900 min-w-[130px] text-center">
                {formatMonthYear(viewYear, viewMonth)}
              </span>
              <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors" aria-label="Next month">
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={goToToday} className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 rounded-md hover:bg-blue-50 transition-colors">
                Today
              </button>
              <button onClick={() => onOpenChange(false)} className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors" aria-label="Close calendar">
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>
          {searchBar(false)}
        </div>

        {/* Scrollable grid */}
        <div className="flex-1 overflow-y-auto">
          <CalendarGrid {...gridProps} />
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 z-10 bg-white border-t border-gray-100 px-3 py-3 shrink-0">
          {!isSearching && (
            <MobileTotalsCard viewYear={viewYear} viewMonth={viewMonth} totals={totals} />
          )}
          <button
            onClick={() => onOpenChange(false)}
            className="w-full text-sm font-semibold text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 px-4 py-3 rounded-xl transition-colors"
          >
            Close
          </button>
        </div>

        {/* Day detail bottom sheet — Sheet primitive, slides up from viewport bottom */}
        <DayBottomSheet
          iso={popoverISO ?? ''}
          events={popoverEvents}
          open={!!popoverISO && popoverEvents.length > 0}
          onClose={() => setPopoverISO(null)}
          onGoToDay={handleGoToDay}
        />
      </div>
    );
  }

  // ── Desktop / tablet path: Dialog + Portal ───────────────────────────────────

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[960px] w-[calc(100vw-2rem)] p-6">
        <DialogTitle className="sr-only">Month Calendar</DialogTitle>

        {/* Header row */}
        <div className="mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors" aria-label="Previous month">
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              <h2 className="text-lg font-semibold text-gray-900 min-w-[140px] text-center">
                {formatMonthYear(viewYear, viewMonth)}
              </h2>
              <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors" aria-label="Next month">
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              {searchBar(true)}
              <button onClick={goToToday} className="text-sm text-blue-600 font-medium hover:text-blue-700 hover:underline whitespace-nowrap">
                Today
              </button>
            </div>
          </div>
        </div>

        <CalendarGrid {...gridProps} />

        <div className="flex justify-end mt-4 pt-2 border-t border-gray-100">
          <button
            onClick={() => onOpenChange(false)}
            className="text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
