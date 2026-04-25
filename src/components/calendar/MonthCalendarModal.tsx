import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Minus,
  Search,
  X,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import { useSchedule } from '@/state/scheduleStore';
import type { ScheduleException } from '@/state/scheduleStore';
import { mockDriveTime } from '@/lib/driveTime';
import type { Visit } from '@/data/types';
import { StatusPill } from '@/components/schedule/StatusPill';
import { useIsMobile } from '@/viewport/ViewportContext';

// ─── Constants ────────────────────────────────────────────────────────────────

const TODAY_ISO = '2026-04-21';

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
// Short labels for mobile
const WEEKDAY_LABELS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isoToDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function dateToISO(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

function formatMonthYear(year: number, month: number): string {
  return new Date(Date.UTC(year, month, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatFullDate(iso: string): string {
  const dt = isoToDate(iso);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatTime(isoWithTime: string): string {
  const timePart = isoWithTime.split('T')[1];
  if (!timePart) return '';
  const [h, m] = timePart.split(':').map(Number);
  const ampm = h >= 12 ? 'pm' : 'am';
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, '0')} ${ampm}`;
}

function formatMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function dayKeyFromDate(iso: string): string {
  const dt = isoToDate(iso);
  return DAY_KEYS[dt.getUTCDay()];
}

/** Returns array of ISO dates that should appear in the calendar grid for the given month (always 42 cells = 6×7). */
function buildCalendarGrid(year: number, month: number): string[] {
  const firstOfMonth = new Date(Date.UTC(year, month, 1));
  const startDow = firstOfMonth.getUTCDay(); // 0=Sun
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const cells: string[] = [];
  // padding days from prev month
  for (let i = startDow - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(year, month, -i));
    cells.push(dateToISO(d));
  }
  // days of this month
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(dateToISO(new Date(Date.UTC(year, month, d))));
  }
  // padding days from next month
  while (cells.length < 42) {
    const d = new Date(Date.UTC(year, month + 1, cells.length - startDow - daysInMonth + 1));
    cells.push(dateToISO(d));
  }
  return cells;
}

/** e.g. "Tue, Apr 21" */
function formatSearchDate(iso: string): string {
  const dt = isoToDate(iso);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Returns "h:MM AM/PM" from an ISO datetime string's time portion */
function formatTime24(isoWithTime: string): string {
  const timePart = isoWithTime.split('T')[1];
  if (!timePart) return '';
  const [h, m] = timePart.slice(0, 5).split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

// ─── Cell event types ─────────────────────────────────────────────────────────

type CellEvent =
  | { kind: 'visit'; visit: Visit }
  | { kind: 'stop'; exception: ScheduleException }
  | { kind: 'exception'; exception: ScheduleException };

function buildCellEvents(
  iso: string,
  visits: Visit[],
  exceptions: ScheduleException[]
): CellEvent[] {
  const events: CellEvent[] = [];

  // Patient visits
  for (const v of visits) {
    events.push({ kind: 'visit', visit: v });
  }

  // Stops and other exceptions
  for (const ex of exceptions) {
    if (ex.type === 'stop') {
      if (ex.startDate === iso) {
        events.push({ kind: 'stop', exception: ex });
      }
    } else {
      // PTO, sick, training, modified_hours, other — check range
      const start = ex.startDate;
      const end = ex.endDate ?? ex.startDate;
      if (iso >= start && iso <= end) {
        events.push({ kind: 'exception', exception: ex });
      }
    }
  }

  // Sort: visits by startTime, then stops, then exceptions
  events.sort((a, b) => {
    const timeA = a.kind === 'visit' ? (a.visit.startTime ?? '') : '';
    const timeB = b.kind === 'visit' ? (b.visit.startTime ?? '') : '';
    return timeA.localeCompare(timeB);
  });

  return events;
}

function patientShortName(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length < 2) return name;
  return `${parts[0][0]}. ${parts[parts.length - 1]}`;
}

function exceptionLabel(type: ScheduleException['type']): string {
  switch (type) {
    case 'pto': return 'PTO';
    case 'sick': return 'Sick';
    case 'training': return 'Training';
    case 'modified_hours': return 'Modified Hours';
    case 'other': return 'Other';
    case 'stop': return 'Stop';
  }
}

// ─── Event Pill ───────────────────────────────────────────────────────────────

function EventPill({ event }: { event: CellEvent }) {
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

// ─── Day-detail Popover (desktop) ─────────────────────────────────────────────

interface PopoverProps {
  iso: string;
  events: CellEvent[];
  anchorSide: 'right' | 'left';
  onClose: () => void;
  onGoToDay: (iso: string) => void;
}

function DayPopover({ iso, events, anchorSide, onClose, onGoToDay }: PopoverProps) {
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

  const posClass = anchorSide === 'right'
    ? 'left-full ml-2 top-0'
    : 'right-full mr-2 top-0';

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

// ─── Day-detail Bottom Sheet (mobile) ────────────────────────────────────────
// Uses `absolute` positioning so it stays inside the phone-frame overlay.

interface BottomSheetProps {
  iso: string;
  events: CellEvent[];
  onClose: () => void;
  onGoToDay: (iso: string) => void;
}

function DayBottomSheet({ iso, events, onClose, onGoToDay }: BottomSheetProps) {
  const visits = events.filter((e): e is { kind: 'visit'; visit: Visit } => e.kind === 'visit');
  const exceptions = events.filter(
    (e): e is { kind: 'exception'; exception: ScheduleException } => e.kind === 'exception'
  );
  const stops = events.filter(
    (e): e is { kind: 'stop'; exception: ScheduleException } => e.kind === 'stop'
  );

  const totalMinutes = visits.reduce((sum, e) => sum + e.visit.durationMinutes, 0);

  return (
    <>
      {/* Backdrop — absolute so it stays inside the overlay */}
      <div
        className="absolute inset-0 bg-black/30 z-[105]"
        onClick={onClose}
      />

      {/* Sheet — absolute bottom so it's contained in the phone frame */}
      <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white shadow-2xl border-t border-gray-200 max-h-[70%] overflow-y-auto z-[110]">
        {/* Drag handle */}
        <div className="mx-auto w-8 h-1 bg-gray-300 rounded-full mt-2 mb-2" />

        {/* Header */}
        <div className="px-4 pt-2 pb-3 border-b border-gray-100">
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
        <div className="px-4 py-4 border-t border-gray-100">
          <button
            className="w-full text-sm font-medium text-blue-600 hover:text-blue-700 py-2 text-center"
            onClick={() => onGoToDay(iso)}
          >
            Go to this day →
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Calendar Cell ─────────────────────────────────────────────────────────────

interface CellProps {
  iso: string;
  currentMonth: number;
  isSelected: boolean;
  isToday: boolean;
  isDayOff: boolean;
  hasModifiedHours: boolean;
  hasException: boolean;
  events: CellEvent[];
  isMobile: boolean;
  onClick: () => void;
  onDoubleClick: () => void;
  showPopover: boolean;
  popoverSide: 'right' | 'left';
  onPopoverClose: () => void;
  onGoToDay: (iso: string) => void;
}

function CalendarCell({
  iso,
  currentMonth,
  isSelected,
  isToday,
  isDayOff,
  hasModifiedHours,
  hasException,
  events,
  isMobile,
  onClick,
  onDoubleClick,
  showPopover,
  popoverSide,
  onPopoverClose,
  onGoToDay,
}: CellProps) {
  const parts = iso.split('-').map(Number);
  const dayNum = parts[2];
  const isPadding = parts[1] - 1 !== currentMonth;

  // Mobile shows max 1 pill (date + 1 pill + "+N more" fits cleanly in 80px); desktop shows max 3
  const maxPills = isMobile ? 1 : 3;
  const visibleEvents = events.slice(0, maxPills);
  const extraCount = events.length - maxPills;

  let cellBg = 'bg-white';
  if (isSelected) cellBg = 'bg-blue-600';
  else if (isPadding) cellBg = 'bg-gray-50';
  else if (isDayOff) cellBg = 'bg-gray-50';
  else if (hasException) cellBg = 'bg-amber-50';

  const borderClass = isToday && !isSelected
    ? 'border-2 border-blue-500'
    : 'border border-gray-150';

  const dateNumClass = isSelected
    ? 'text-white font-bold'
    : isToday
    ? 'text-blue-700 font-bold'
    : isPadding || isDayOff
    ? 'text-gray-400'
    : 'text-gray-700';

  // Mobile: fixed touch-friendly height with overflow-hidden so nothing escapes the cell.
  // Desktop: 110px fixed height.
  const sizeClass = isMobile
    ? 'h-[78px] p-1 overflow-hidden'
    : 'h-[110px] p-1.5 overflow-hidden';

  return (
    <div className="relative">
      <div
        className={`
          relative ${sizeClass} rounded-lg cursor-pointer transition-colors
          ${cellBg} ${borderClass}
          hover:ring-1 hover:ring-blue-300 hover:ring-offset-0
        `}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
      >
        {/* Date number — slightly larger on mobile for tappability */}
        <span className={`block ${isMobile ? 'text-sm' : 'text-[11px]'} font-medium mb-0.5 ${dateNumClass}`}>
          {dayNum}
        </span>

        {/* Modified hours clock badge */}
        {hasModifiedHours && !isSelected && (
          <div className="absolute top-1 right-1">
            <Clock className="w-3 h-3 text-amber-500" />
          </div>
        )}

        {/* Event pills */}
        <div className="flex flex-col gap-0.5">
          {visibleEvents.map((ev, i) => (
            <EventPill key={i} event={ev} />
          ))}
          {extraCount > 0 && (
            <div className={`text-[10px] text-blue-600 font-medium ${isMobile ? 'pl-0.5 leading-tight' : 'pl-1'}`}>
              +{extraCount} more
            </div>
          )}
        </div>
      </div>

      {/* Desktop popover — rendered inside cell for positioning */}
      {!isMobile && showPopover && events.length > 0 && (
        <DayPopover
          iso={iso}
          events={events}
          anchorSide={popoverSide}
          onClose={onPopoverClose}
          onGoToDay={onGoToDay}
        />
      )}
    </div>
  );
}

// ─── Monthly Totals Computation ───────────────────────────────────────────────

interface MonthlyTotals {
  driveMinutes: number;
  driveMiles: number;
}

function computeMonthlyTotals(
  year: number,
  month: number,
  visitsByDate: Record<string, Visit[]>
): MonthlyTotals {
  let totalMinutes = 0;
  let totalMiles = 0;

  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const visits = visitsByDate[iso] ?? [];
    for (let i = 0; i < visits.length - 1; i++) {
      const { minutes, miles } = mockDriveTime(visits[i], visits[i + 1]);
      totalMinutes += minutes;
      totalMiles += miles;
    }
  }

  return { driveMinutes: totalMinutes, driveMiles: totalMiles };
}

// ─── Legend ───────────────────────────────────────────────────────────────────

function LegendSwatch({ children, color }: { children: ReactNode; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-3 h-3 rounded-sm shrink-0 ${color}`} />
      <span className="text-[11px] text-gray-600 whitespace-nowrap">{children}</span>
    </div>
  );
}

// ─── Patient Search Results ───────────────────────────────────────────────────

interface SearchVisitRow {
  iso: string;
  visit: Visit;
}

interface PatientGroup {
  patientName: string;
  patientId: string;
  rows: SearchVisitRow[];
  nextUpcomingISO: string | null;
}

interface PatientSearchResultsProps {
  query: string;
  visitsByDate: Record<string, Visit[]>;
  onRowClick: (iso: string) => void;
}

function PatientSearchResults({ query, visitsByDate, onRowClick }: PatientSearchResultsProps) {
  const groups = useMemo<PatientGroup[]>(() => {
    const lower = query.trim().toLowerCase();
    if (!lower) return [];

    // Gather all matching visits across all dates
    const allRows: SearchVisitRow[] = [];
    for (const [iso, visits] of Object.entries(visitsByDate)) {
      for (const visit of visits) {
        if (visit.patient.name.toLowerCase().includes(lower)) {
          allRows.push({ iso, visit });
        }
      }
    }

    // Sort by date ascending, then by startTime within the day
    allRows.sort((a, b) => {
      if (a.iso !== b.iso) return a.iso.localeCompare(b.iso);
      const ta = a.visit.startTime ?? '';
      const tb = b.visit.startTime ?? '';
      return ta.localeCompare(tb);
    });

    // Group by patient id
    const byPatient = new Map<string, PatientGroup>();
    for (const row of allRows) {
      const pid = row.visit.patient.id;
      if (!byPatient.has(pid)) {
        byPatient.set(pid, {
          patientName: row.visit.patient.name,
          patientId: pid,
          rows: [],
          nextUpcomingISO: null,
        });
      }
      byPatient.get(pid)!.rows.push(row);
    }

    // Compute next upcoming ISO per patient (>= TODAY_ISO)
    for (const group of byPatient.values()) {
      const upcoming = group.rows.find(r => r.iso >= TODAY_ISO);
      group.nextUpcomingISO = upcoming ? upcoming.iso : null;
    }

    // Sort groups alphabetically by name
    return Array.from(byPatient.values()).sort((a, b) =>
      a.patientName.localeCompare(b.patientName)
    );
  }, [query, visitsByDate]);

  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
        <Search className="w-8 h-8 mb-3 opacity-40" />
        <p className="text-sm">No appointments found for &lsquo;{query}&rsquo;.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.patientId}>
          {/* Patient summary header */}
          <div className="px-1 mb-2">
            <div className="text-base font-bold text-gray-900 leading-tight">
              {group.patientName}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">
              {group.rows.length} appointment{group.rows.length !== 1 ? 's' : ''}
              {' · '}
              {group.nextUpcomingISO
                ? `Next: ${formatSearchDate(group.nextUpcomingISO)}`
                : 'No upcoming'}
            </div>
          </div>

          {/* Visit rows */}
          <div className="rounded-xl border border-gray-100 overflow-hidden divide-y divide-gray-50">
            {group.rows.map(({ iso, visit }) => (
              <button
                key={visit.id}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => onRowClick(iso)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {/* Date */}
                    <div className="text-xs font-semibold text-gray-700 mb-1">
                      {formatSearchDate(iso)}
                    </div>
                    {/* Time · duration · service code */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-[11px] text-gray-500">
                        {visit.startTime ? formatTime24(visit.startTime) : 'TBD'}
                      </span>
                      <span className="text-[11px] text-gray-400">·</span>
                      <span className="text-[11px] text-gray-500">
                        {formatMinutes(visit.durationMinutes)}
                      </span>
                      <span className="text-[11px] text-gray-400">·</span>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-[10px] font-medium text-sky-700">
                        {visit.serviceCode}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 mt-0.5">
                    <StatusPill state={visit.state} compact />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Shared calendar body (used by both mobile overlay and desktop dialog) ────

interface CalendarBodyProps {
  viewYear: number;
  viewMonth: number;
  cells: string[];
  selectedISO: string | null;
  popoverISO: string | null;
  searchQuery: string;
  isSearching: boolean;
  isMobile: boolean;
  weeklySchedule: ReturnType<typeof useSchedule>['state']['weeklySchedule'];
  scheduleExceptions: ScheduleException[];
  visitsByDate: Record<string, Visit[]>;
  totals: MonthlyTotals;
  onCellClick: (iso: string, events: CellEvent[]) => void;
  onCellDoubleClick: (iso: string) => void;
  onPopoverClose: () => void;
  onGoToDay: (iso: string) => void;
  getPopoverSide: (idx: number) => 'right' | 'left';
  popoverEvents: CellEvent[];
}

function CalendarBody({
  viewYear,
  viewMonth,
  cells,
  selectedISO,
  popoverISO,
  searchQuery,
  isSearching,
  isMobile,
  weeklySchedule,
  scheduleExceptions,
  visitsByDate,
  totals,
  onCellClick,
  onCellDoubleClick,
  onPopoverClose,
  onGoToDay,
  getPopoverSide,
  popoverEvents,
}: CalendarBodyProps) {
  return (
    <>
      {/* ── Calendar grid OR Search results ──────────────────────────────── */}
      {isSearching ? (
        <div className={`overflow-y-auto ${isMobile ? 'flex-1 px-3 py-2' : 'max-h-[520px]'} pr-0.5`}>
          <PatientSearchResults
            query={searchQuery}
            visitsByDate={visitsByDate}
            onRowClick={onGoToDay}
          />
        </div>
      ) : (
        <div className={isMobile ? 'flex flex-col flex-1 px-2' : ''}>
          {/* ── Weekday header ─────────────────────────────────────────────── */}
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

          {/* ── Calendar grid ──────────────────────────────────────────────── */}
          <div className={`grid grid-cols-7 ${isMobile ? 'gap-0.5 flex-1' : 'gap-1'}`}>
            {cells.map((iso, idx) => {
              const events = buildCellEvents(
                iso,
                visitsByDate[iso] ?? [],
                scheduleExceptions
              );
              const dayKey = dayKeyFromDate(iso);
              const isDayOff = !weeklySchedule[dayKey as keyof typeof weeklySchedule]?.enabled;
              const hasModifiedHours = scheduleExceptions.some(
                ex => ex.type === 'modified_hours' && iso >= ex.startDate && iso <= (ex.endDate ?? ex.startDate)
              );
              const hasException = scheduleExceptions.some(ex => {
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
                  onDoubleClick={() => onCellDoubleClick(iso)}
                  showPopover={popoverISO === iso}
                  popoverSide={getPopoverSide(idx)}
                  onPopoverClose={onPopoverClose}
                  onGoToDay={onGoToDay}
                />
              );
            })}
          </div>

          {/* Mobile bottom sheet — rendered inside the overlay (absolute positioned) */}
          {isMobile && popoverISO && popoverEvents.length > 0 && (
            <DayBottomSheet
              iso={popoverISO}
              events={popoverEvents}
              onClose={onPopoverClose}
              onGoToDay={onGoToDay}
            />
          )}
        </div>
      )}

      {/* ── Footer (desktop only — mobile footer is separate sticky bar) ─── */}
      {!isMobile && (
        <div className="mt-4 pt-4 border-t border-gray-100 gap-3 flex flex-col md:flex-row md:items-center md:justify-between md:flex-wrap">
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <LegendSwatch color="bg-sky-100 border-l-2 border-sky-400">Patient Visit</LegendSwatch>
            <LegendSwatch color="bg-amber-100 border-l-2 border-amber-400">Stop / Custom</LegendSwatch>
            <LegendSwatch color="bg-gray-100 border-l-2 border-gray-400">Exception (PTO, Sick…)</LegendSwatch>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm shrink-0 border-2 border-blue-500 bg-white" />
              <span className="text-[11px] text-gray-600">Today</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm shrink-0 bg-blue-600" />
              <span className="text-[11px] text-gray-600">Selected</span>
            </div>
          </div>

          {/* Monthly Totals — hidden during patient search */}
          {!isSearching && (
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-2">
              <div className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold border-r border-gray-300 pr-3">
                {formatMonthYear(viewYear, viewMonth)}<br />totals
              </div>
              <div className="text-center">
                <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold">Drive Time</div>
                <div className="text-sm font-bold text-gray-800 mt-0.5">{formatMinutes(totals.driveMinutes)}</div>
              </div>
              <div className="w-px h-8 bg-gray-200" />
              <div className="text-center">
                <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold">Mileage</div>
                <div className="text-sm font-bold text-gray-800 mt-0.5">{totals.driveMiles.toFixed(1)} mi</div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

// ─── Main Modal Component ─────────────────────────────────────────────────────

interface MonthCalendarModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialDate?: string;
}

export function MonthCalendarModal({ open, onOpenChange, initialDate }: MonthCalendarModalProps) {
  const { state, dispatch } = useSchedule();
  const isMobile = useIsMobile();

  // Determine initial view month
  const seed = initialDate ?? state.currentDate ?? TODAY_ISO;
  const [seedY, seedM] = seed.split('-').map(Number);

  const [viewYear, setViewYear] = useState(seedY);
  const [viewMonth, setViewMonth] = useState(seedM - 1); // 0-indexed

  // Sync view month when initialDate or open changes
  useEffect(() => {
    if (open) {
      const anchor = initialDate ?? state.currentDate ?? TODAY_ISO;
      const [y, m] = anchor.split('-').map(Number);
      setViewYear(y);
      setViewMonth(m - 1);
    }
  }, [open, initialDate, state.currentDate]);

  const [selectedISO, setSelectedISO] = useState<string | null>(null);
  const [popoverISO, setPopoverISO] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isSearching = searchQuery.trim() !== '';

  const cells = buildCalendarGrid(viewYear, viewMonth);

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
    setPopoverISO(null);
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
    setPopoverISO(null);
  }

  function goToToday() {
    const [ty, tm] = TODAY_ISO.split('-').map(Number);
    setViewYear(ty);
    setViewMonth(tm - 1);
    setSelectedISO(TODAY_ISO);
    setPopoverISO(null);
  }

  const handleCellClick = useCallback((iso: string, events: CellEvent[]) => {
    // Debounce to detect double-click
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
      // double-click: navigate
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

  const totals = computeMonthlyTotals(viewYear, viewMonth, state.visitsByDate);

  // Determine popover side for each cell (right-most 2 columns → left)
  function getPopoverSide(cellIndex: number): 'right' | 'left' {
    const col = cellIndex % 7;
    return col >= 5 ? 'left' : 'right';
  }

  // Compute events for the currently open popover/bottom-sheet ISO
  const popoverEvents = popoverISO
    ? buildCellEvents(
        popoverISO,
        state.visitsByDate[popoverISO] ?? [],
        state.scheduleExceptions
      )
    : [];

  // ── Shared header content ────────────────────────────────────────────────────
  // (used by both mobile inline overlay and desktop dialog)

  const MobileHeader = (
    <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-3 pt-3 pb-2 shrink-0">
      {/* Row 1: prev / month name / next + Today + close X */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-0.5">
          <button
            onClick={prevMonth}
            className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <span className="text-sm font-semibold text-gray-900 min-w-[130px] text-center">
            {formatMonthYear(viewYear, viewMonth)}
          </span>
          <button
            onClick={nextMonth}
            className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={goToToday}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 rounded-md hover:bg-blue-50 transition-colors"
          >
            Today
          </button>
          <button
            onClick={() => onOpenChange(false)}
            className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
            aria-label="Close calendar"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Row 2: full-width search input */}
      <div className="relative mt-2">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search patient name…"
          className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  const MobileFooter = (
    <div className="sticky bottom-0 z-10 bg-white border-t border-gray-100 px-3 py-3 shrink-0">
      {/* Monthly Totals card — only when not searching */}
      {!isSearching && (
        <div className="bg-gray-50 rounded-xl px-4 py-2.5 mb-2.5">
          <div className="text-center text-[10px] uppercase tracking-wide text-gray-500 font-semibold mb-1">
            {formatMonthYear(viewYear, viewMonth)} totals
          </div>
          <div className="flex items-center justify-around">
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold">Drive Time</div>
              <div className="text-base font-bold text-gray-800 mt-0.5">{formatMinutes(totals.driveMinutes)}</div>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold">Mileage</div>
              <div className="text-base font-bold text-gray-800 mt-0.5">{totals.driveMiles.toFixed(1)} mi</div>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => onOpenChange(false)}
        className="w-full text-sm font-semibold text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 px-4 py-3 rounded-xl transition-colors"
      >
        Close
      </button>
    </div>
  );

  // ── Mobile path: inline absolute overlay inside the phone frame ──────────────
  if (isMobile) {
    if (!open) return null;

    return (
      <div className="absolute inset-0 z-50 bg-white flex flex-col overflow-hidden">
        {MobileHeader}

        {/* Scrollable middle section */}
        <div className="flex-1 overflow-y-auto">
          <CalendarBody
            viewYear={viewYear}
            viewMonth={viewMonth}
            cells={cells}
            selectedISO={selectedISO}
            popoverISO={popoverISO}
            searchQuery={searchQuery}
            isSearching={isSearching}
            isMobile={true}
            weeklySchedule={state.weeklySchedule}
            scheduleExceptions={state.scheduleExceptions}
            visitsByDate={state.visitsByDate}
            totals={totals}
            onCellClick={handleCellClick}
            onCellDoubleClick={handleGoToDay}
            onPopoverClose={() => setPopoverISO(null)}
            onGoToDay={handleGoToDay}
            getPopoverSide={getPopoverSide}
            popoverEvents={popoverEvents}
          />
        </div>

        {MobileFooter}

        {/* Bottom sheet rendered at overlay level so it sits above the grid */}
        {popoverISO && popoverEvents.length > 0 && (
          <DayBottomSheet
            iso={popoverISO}
            events={popoverEvents}
            onClose={() => setPopoverISO(null)}
            onGoToDay={handleGoToDay}
          />
        )}
      </div>
    );
  }

  // ── Desktop / tablet path: keep the existing Dialog/Portal render ────────────
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[960px] w-[calc(100vw-2rem)] p-6">
        <DialogTitle className="sr-only">Month Calendar</DialogTitle>

        {/* ── Header row ──────────────────────────────────────────────────── */}
        <div className="mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                onClick={prevMonth}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              <h2 className="text-lg font-semibold text-gray-900 min-w-[140px] text-center">
                {formatMonthYear(viewYear, viewMonth)}
              </h2>
              <button
                onClick={nextMonth}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {/* Desktop: search input + Today inline */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search patient name…"
                  className="pl-8 pr-7 py-1.5 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 w-52"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                onClick={goToToday}
                className="text-sm text-blue-600 font-medium hover:text-blue-700 hover:underline whitespace-nowrap"
              >
                Today
              </button>
            </div>
          </div>
        </div>

        {/* ── Calendar body (grid or search) + desktop footer ───────────── */}
        <CalendarBody
          viewYear={viewYear}
          viewMonth={viewMonth}
          cells={cells}
          selectedISO={selectedISO}
          popoverISO={popoverISO}
          searchQuery={searchQuery}
          isSearching={isSearching}
          isMobile={false}
          weeklySchedule={state.weeklySchedule}
          scheduleExceptions={state.scheduleExceptions}
          visitsByDate={state.visitsByDate}
          totals={totals}
          onCellClick={handleCellClick}
          onCellDoubleClick={handleGoToDay}
          onPopoverClose={() => setPopoverISO(null)}
          onGoToDay={handleGoToDay}
          getPopoverSide={getPopoverSide}
          popoverEvents={popoverEvents}
        />

        {/* Desktop close button (footer already renders inside CalendarBody for desktop) */}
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
