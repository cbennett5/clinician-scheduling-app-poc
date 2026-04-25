import { mockDriveTime } from '@/lib/driveTime';
import type { Visit } from '@/data/types';
import type { ScheduleException } from '@/state/scheduleStore';
import type { CellEvent, MonthlyTotals } from './calendarTypes';

// ─── Constants ────────────────────────────────────────────────────────────────

export const TODAY_ISO = '2026-04-21';

export const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAY_LABELS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// ─── Date utilities ───────────────────────────────────────────────────────────

export function isoToDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function dateToISO(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

export function formatMonthYear(year: number, month: number): string {
  return new Date(Date.UTC(year, month, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatFullDate(iso: string): string {
  const dt = isoToDate(iso);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatTime(isoWithTime: string): string {
  const timePart = isoWithTime.split('T')[1];
  if (!timePart) return '';
  const [h, m] = timePart.split(':').map(Number);
  const ampm = h >= 12 ? 'pm' : 'am';
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, '0')} ${ampm}`;
}

/** Returns "h:MM AM/PM" from an ISO datetime string's time portion */
export function formatTime24(isoWithTime: string): string {
  const timePart = isoWithTime.split('T')[1];
  if (!timePart) return '';
  const [h, m] = timePart.slice(0, 5).split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/** e.g. "Tue, Apr 21" */
export function formatSearchDate(iso: string): string {
  const dt = isoToDate(iso);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

// ─── Grid / cell helpers ──────────────────────────────────────────────────────

export function dayKeyFromDate(iso: string): string {
  const dt = isoToDate(iso);
  return DAY_KEYS[dt.getUTCDay()];
}

/** Returns array of ISO dates that should appear in the calendar grid for the given month (always 42 cells = 6×7). */
export function buildCalendarGrid(year: number, month: number): string[] {
  const firstOfMonth = new Date(Date.UTC(year, month, 1));
  const startDow = firstOfMonth.getUTCDay(); // 0=Sun
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const cells: string[] = [];
  for (let i = startDow - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(year, month, -i));
    cells.push(dateToISO(d));
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(dateToISO(new Date(Date.UTC(year, month, d))));
  }
  while (cells.length < 42) {
    const d = new Date(Date.UTC(year, month + 1, cells.length - startDow - daysInMonth + 1));
    cells.push(dateToISO(d));
  }
  return cells;
}

export function buildCellEvents(
  iso: string,
  visits: Visit[],
  exceptions: ScheduleException[]
): CellEvent[] {
  const events: CellEvent[] = [];

  for (const v of visits) {
    events.push({ kind: 'visit', visit: v });
  }

  for (const ex of exceptions) {
    if (ex.type === 'stop') {
      if (ex.startDate === iso) {
        events.push({ kind: 'stop', exception: ex });
      }
    } else {
      const start = ex.startDate;
      const end = ex.endDate ?? ex.startDate;
      if (iso >= start && iso <= end) {
        events.push({ kind: 'exception', exception: ex });
      }
    }
  }

  events.sort((a, b) => {
    const timeA = a.kind === 'visit' ? (a.visit.startTime ?? '') : '';
    const timeB = b.kind === 'visit' ? (b.visit.startTime ?? '') : '';
    return timeA.localeCompare(timeB);
  });

  return events;
}

// ─── Label helpers ────────────────────────────────────────────────────────────

export function patientShortName(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length < 2) return name;
  return `${parts[0][0]}. ${parts[parts.length - 1]}`;
}

export function exceptionLabel(type: ScheduleException['type']): string {
  switch (type) {
    case 'pto': return 'PTO';
    case 'sick': return 'Sick';
    case 'training': return 'Training';
    case 'modified_hours': return 'Modified Hours';
    case 'other': return 'Other';
    case 'stop': return 'Stop';
  }
}

// ─── Monthly totals ───────────────────────────────────────────────────────────

export function computeMonthlyTotals(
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
