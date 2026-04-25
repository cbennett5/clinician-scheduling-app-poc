import { createContext, useContext, useReducer } from 'react';
import type { ReactNode, Dispatch } from 'react';
import type { Visit, LifecycleState, ConfirmationMethod } from '@/data/types';
import { visitsByDate, DEFAULT_DATE, unconfirmedVisits, pullableFutureVisits, needsAttentionVisits, qaRejectionVisits } from '@/data/mockData';

// ---------------------------------------------------------------------------
// Visit Modal
// ---------------------------------------------------------------------------

export type VisitModalType = 'time' | 'mileage' | 'missed' | 'cancel' | 'open-visit' | 'view-docs';

// ---------------------------------------------------------------------------
// Schedule Exceptions
// ---------------------------------------------------------------------------

export type ScheduleExceptionType = 'stop' | 'pto' | 'sick' | 'training' | 'modified_hours' | 'other';

export interface ScheduleException {
  id: string;
  type: ScheduleExceptionType;
  startDate: string;       // ISO date
  endDate?: string;        // for ranges
  fullDay?: boolean;
  startTime?: string;      // "HH:MM"
  endTime?: string;
  description?: string;    // for stop/other
  address?: string;        // for stop
  durationMinutes?: number; // for stop
  productivityTargetOverride?: number; // for modified hours
  notes?: string;
}

// ---------------------------------------------------------------------------
// Visit Restrictions
// ---------------------------------------------------------------------------

export interface VisitRestriction {
  id: string;
  visitType: string;         // e.g. "SOC", "OASIS", "All visit types", or a service code "SN11"
  scope: 'daily' | 'weekly';
  maxCount: number;
  active: boolean;
  notes?: string;
}

export interface ClinicianDay {
  startTime?: string; // ISO with time, in local clock — e.g. "2026-04-21T08:14"
  endTime?: string;
}

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type EmploymentType = 'full_time' | 'part_time';

export interface DaySchedule {
  enabled: boolean;
  start: string;   // "HH:MM"
  end: string;     // "HH:MM"
  points: number;  // integer
  dailyTarget?: number;  // distinct from points; what they aim to complete
  onCallAvailable?: boolean;  // for Sat/Sun
}

export type WeeklySchedule = Record<DayKey, DaySchedule>;

export interface ScheduleState {
  visitsByDate: Record<string, Visit[]>;
  currentDate: string;
  todayVisits: Visit[]; // derived: === visitsByDate[currentDate] ?? []
  clinicianDays: Record<string, ClinicianDay>;
  unconfirmedVisits: Visit[];
  pullableFutureVisits: Visit[];
  needsAttentionVisits: Visit[];
  qaRejectionVisits: Visit[];
  /** Visits that were declined or had reschedule requested — kept as a record for the bottom-of-page archive. */
  declinedRescheduledVisits: Visit[];
  clinicianFirstName: string;
  /** Visit id that was just moved by REORDER_VISIT — used to flash a brief animation on the card. */
  recentlyReorderedVisitId?: string;
  employmentType: EmploymentType;
  weeklySchedule: WeeklySchedule;
  branchId?: string;
  podId?: string;
  onboardingComplete: boolean;
  scheduleExceptions: ScheduleException[];
  visitRestrictions: VisitRestriction[];
  calendarOpen: boolean;
  calendarOpenForDate?: string;
  openVisitModal: { type: VisitModalType; visitId: string } | null;
}

const defaultWeekdaySchedule = (enabled: boolean): DaySchedule => ({
  enabled,
  start: enabled ? '08:00' : '',
  end: enabled ? '17:00' : '',
  points: enabled ? 7 : 0,
});

const defaultWeeklySchedule: WeeklySchedule = {
  mon: defaultWeekdaySchedule(true),
  tue: defaultWeekdaySchedule(true),
  wed: defaultWeekdaySchedule(true),
  thu: defaultWeekdaySchedule(true),
  fri: defaultWeekdaySchedule(true),
  sat: { enabled: false, start: '', end: '', points: 0, onCallAvailable: false },
  sun: { enabled: false, start: '', end: '', points: 0, onCallAvailable: false },
};

export const initialState: ScheduleState = {
  visitsByDate: {
    ...visitsByDate,
    // ── Calendar sample dates for April 2026 ──────────────────────────────
    '2026-04-07': [
      { id: 'c407a', patient: { id: 'cpt_ew', name: 'Emily Wang', address: '706 S 14th St, Midlothian, TX 76065', phone: '(469) 555-0367' }, serviceCode: 'SN11', durationMinutes: 45, startTime: '2026-04-07T09:00', endTime: '2026-04-07T09:45', state: 'completed', buddyCodes: [] },
      { id: 'c407b', patient: { id: 'cpt_fr', name: 'Frank Ramirez', address: '3755 Silken Crossing, Midlothian, TX 76065', phone: '(972) 555-0724' }, serviceCode: 'SN11', durationMinutes: 30, startTime: '2026-04-07T10:30', endTime: '2026-04-07T11:00', state: 'completed', buddyCodes: [] },
    ],
    '2026-04-08': [
      { id: 'c408a', patient: { id: 'cpt_tw', name: 'Thomas Wright', address: '4212 Ridgeview Dr, Midlothian, TX 76065', phone: '(972) 555-0801' }, serviceCode: 'SN11', durationMinutes: 45, startTime: '2026-04-08T10:00', endTime: '2026-04-08T10:45', state: 'completed', buddyCodes: [] },
    ],
    '2026-04-09': [
      { id: 'c409a', patient: { id: 'cpt_ew', name: 'Emily Wang', address: '706 S 14th St, Midlothian, TX 76065', phone: '(469) 555-0367' }, serviceCode: 'SN11', durationMinutes: 45, startTime: '2026-04-09T08:30', endTime: '2026-04-09T09:15', state: 'completed', buddyCodes: [] },
      { id: 'c409b', patient: { id: 'cpt_fr', name: 'Frank Ramirez', address: '3755 Silken Crossing, Midlothian, TX 76065', phone: '(972) 555-0724' }, serviceCode: 'SN11', durationMinutes: 30, startTime: '2026-04-09T10:00', endTime: '2026-04-09T10:30', state: 'completed', buddyCodes: [] },
    ],
    '2026-04-10': [
      { id: 'c410a', patient: { id: 'cpt_ml', name: 'Margaret Lopez', address: '12 Elm St, Midlothian, TX 76065', phone: '(469) 555-1001' }, serviceCode: 'SN11', durationMinutes: 45, startTime: '2026-04-10T08:00', endTime: '2026-04-10T08:45', state: 'completed', buddyCodes: [] },
      { id: 'c410b', patient: { id: 'cpt_wh', name: 'William Harris', address: '88 Oak Ave, Midlothian, TX 76065', phone: '(469) 555-1010' }, serviceCode: 'PT30', durationMinutes: 30, startTime: '2026-04-10T09:30', endTime: '2026-04-10T10:00', state: 'completed', buddyCodes: [] },
      { id: 'c410c', patient: { id: 'cpt_gt', name: 'Gloria Tanaka', address: '1580 Walnut Grove Rd, Midlothian, TX 76065', phone: '(972) 555-0231' }, serviceCode: 'SN11', durationMinutes: 45, startTime: '2026-04-10T11:00', endTime: '2026-04-10T11:45', state: 'completed', buddyCodes: [] },
      { id: 'c410d', patient: { id: 'cpt_tn', name: 'Theodore Nguyen', address: '4421 McAlpin Rd, Midlothian, TX 76065', phone: '(972) 555-0419' }, serviceCode: 'SN11', durationMinutes: 30, startTime: '2026-04-10T13:00', endTime: '2026-04-10T13:30', state: 'completed', buddyCodes: [] },
    ],
    '2026-04-11': [
      { id: 'c411a', patient: { id: 'cpt_ew', name: 'Emily Wang', address: '706 S 14th St, Midlothian, TX 76065', phone: '(469) 555-0367' }, serviceCode: 'SN11', durationMinutes: 45, startTime: '2026-04-11T09:00', endTime: '2026-04-11T09:45', state: 'completed', buddyCodes: [] },
    ],
  },
  currentDate: DEFAULT_DATE,
  todayVisits: visitsByDate[DEFAULT_DATE] ?? [],
  // Seed yesterday (2026-04-20) with a started-but-never-ended day so the
  // "You didn't end your day yesterday" banner is visible by default.
  clinicianDays: { '2026-04-20': { startTime: '08:14' } },
  unconfirmedVisits,
  pullableFutureVisits,
  needsAttentionVisits,
  qaRejectionVisits,
  declinedRescheduledVisits: [],
  clinicianFirstName: 'Sarah',
  employmentType: 'full_time',
  weeklySchedule: defaultWeeklySchedule,
  onboardingComplete: false,
  scheduleExceptions: [
    {
      id: 'exc_stop_409',
      type: 'stop',
      startDate: '2026-04-09',
      description: 'Stop at office to pick up supplies',
      address: '100 Adaptive HQ, Midlothian, TX 76065',
      durationMinutes: 20,
    },
    {
      id: 'exc_stop_410',
      type: 'stop',
      startDate: '2026-04-10',
      description: 'Pharmacy pickup',
      address: '250 CVS Pharmacy, Midlothian, TX 76065',
      durationMinutes: 15,
    },
    {
      id: 'exc_pto_apr',
      type: 'pto',
      startDate: '2026-04-27',
      endDate: '2026-04-29',
      fullDay: true,
      notes: 'Family trip',
    },
    {
      id: 'exc_mh_may',
      type: 'modified_hours',
      startDate: '2026-05-05',
      endDate: '2026-05-05',
      startTime: '13:00',
      endTime: '17:00',
      notes: 'Afternoon training',
      productivityTargetOverride: 4,
    },
  ],
  visitRestrictions: [
    { id: 'vr1', visitType: 'SOC', scope: 'daily', maxCount: 2, active: true },
    { id: 'vr2', visitType: 'OASIS', scope: 'weekly', maxCount: 5, active: true },
    { id: 'vr3', visitType: 'All visit types', scope: 'daily', maxCount: 8, active: false },
  ],
  calendarOpen: false,
  calendarOpenForDate: undefined,
  openVisitModal: null,
};

const recomputeToday = (state: ScheduleState): ScheduleState => ({
  ...state,
  todayVisits: state.visitsByDate[state.currentDate] ?? [],
});

// Add an iso date helper for arithmetic without timezones tripping us up.
function addDaysISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}
export { addDaysISO };

export type ScheduleAction =
  | { type: 'ACCEPT_VISIT'; visitId: string; insertAt?: number }
  | { type: 'DECLINE_VISIT'; visitId: string; reason: string; notes?: string }
  | { type: 'RESCHEDULE_VISIT'; visitId: string; reason: string; notes?: string }
  | { type: 'SET_TIME'; visitId: string; startTime: string; endTime: string }
  | { type: 'CLEAR_TIME'; visitId: string }
  | { type: 'CONFIRM_VISIT'; visitId: string; method?: ConfirmationMethod; notes?: string }
  | { type: 'MARK_EN_ROUTE'; visitId: string }
  | { type: 'START_VISIT'; visitId: string }
  | { type: 'COMPLETE_VISIT'; visitId: string }
  | { type: 'CLOSE_OUT_VISIT'; visitId: string }
  | { type: 'REVERT_STATE'; visitId: string }
  | { type: 'MARK_MISSED'; visitId: string; reason: string; notes?: string }
  | { type: 'CANCEL_VISIT'; visitId: string; reason: string; notes?: string }
  | { type: 'ATTEST_CODE'; visitId: string; code: string }
  | { type: 'UNDO_ATTEST'; visitId: string; code: string }
  | { type: 'REORDER_VISIT'; visitId: string; direction: 'up' | 'down' }
  | { type: 'PULL_TO_TODAY'; visitId: string }
  | { type: 'SET_MILEAGE'; visitId: string; mileage: Visit['mileage'] }
  | { type: 'SET_DURATION'; visitId: string; durationMinutes: number }
  | { type: 'SET_NOTES'; visitId: string; notes: string }
  | { type: 'SET_CURRENT_DATE'; date: string }
  | { type: 'GO_TO_RELATIVE_DAY'; offset: number }
  | { type: 'START_DAY'; date: string; startTime: string }
  | { type: 'EDIT_DAY_START_TIME'; date: string; startTime: string }
  | { type: 'END_DAY'; date: string; endTime: string }
  | { type: 'RESUME_DAY'; date: string }
  | { type: 'UPDATE_DAY_SCHEDULE'; day: DayKey; patch: Partial<DaySchedule> }
  | { type: 'SET_EMPLOYMENT_TYPE'; employmentType: EmploymentType }
  | { type: 'SET_SERVICE_AREA'; branchId: string; podId: string }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'RESET_ONBOARDING' }
  | { type: 'ADD_SCHEDULE_EXCEPTION'; exception: ScheduleException }
  | { type: 'ADD_VISIT_RESTRICTION'; restriction: VisitRestriction }
  | { type: 'UPDATE_VISIT_RESTRICTION'; restriction: VisitRestriction }
  | { type: 'DELETE_VISIT_RESTRICTION'; id: string }
  | { type: 'OPEN_VISIT_MODAL'; modalType: VisitModalType; visitId: string }
  | { type: 'CLOSE_VISIT_MODAL' }
  | { type: 'OPEN_CALENDAR'; date?: string }
  | { type: 'CLOSE_CALENDAR' }
  | { type: 'RESOLVE_NEEDS_ATTENTION'; visitId: string }
  | { type: 'RESOLVE_QA_REJECTION'; visitId: string }
  | { type: 'CLEAR_RECENTLY_REORDERED' };

const FORWARD: Record<LifecycleState, LifecycleState | null> = {
  unscheduled: 'scheduled',
  scheduled: 'confirmed',
  confirmed: 'en_route',
  en_route: 'in_progress',
  in_progress: 'completed_no_docs',
  completed_no_docs: 'completed',
  completed: null,
  missed: null,
  canceled: null,
};

const BACKWARD: Record<LifecycleState, LifecycleState | null> = {
  unscheduled: null,
  scheduled: 'unscheduled',
  confirmed: 'scheduled',
  en_route: 'confirmed',
  in_progress: 'en_route',
  completed_no_docs: 'in_progress',
  completed: 'completed_no_docs',
  missed: 'scheduled',
  canceled: 'scheduled',
};

const updateVisit = (state: ScheduleState, visitId: string, fn: (v: Visit) => Visit): ScheduleState => {
  const update = (visits: Visit[]) => visits.map(v => v.id === visitId ? fn(v) : v);
  const nextVisitsByDate: Record<string, Visit[]> = {};
  for (const date of Object.keys(state.visitsByDate)) {
    nextVisitsByDate[date] = update(state.visitsByDate[date]);
  }
  return recomputeToday({
    ...state,
    visitsByDate: nextVisitsByDate,
    unconfirmedVisits: update(state.unconfirmedVisits),
    pullableFutureVisits: update(state.pullableFutureVisits),
    needsAttentionVisits: update(state.needsAttentionVisits),
    qaRejectionVisits: update(state.qaRejectionVisits),
  });
};

export const scheduleReducer = (state: ScheduleState, action: ScheduleAction): ScheduleState => {
  switch (action.type) {
    case 'ACCEPT_VISIT': {
      const visit = state.unconfirmedVisits.find(v => v.id === action.visitId);
      if (!visit) return state;
      const accepted = { ...visit, state: 'unscheduled' as const, isUnconfirmed: false };
      const dayVisits = state.visitsByDate[state.currentDate] ?? [];
      const insertAt = action.insertAt ?? dayVisits.length;
      const next = [...dayVisits.slice(0, insertAt), accepted, ...dayVisits.slice(insertAt)];
      return recomputeToday({
        ...state,
        unconfirmedVisits: state.unconfirmedVisits.filter(v => v.id !== action.visitId),
        visitsByDate: {
          ...state.visitsByDate,
          [state.currentDate]: next,
        },
      });
    }
    case 'DECLINE_VISIT': {
      const v = state.unconfirmedVisits.find(x => x.id === action.visitId);
      if (!v) return state;
      const archived: Visit = { ...v, declineReason: action.reason, declineNotes: action.notes };
      return {
        ...state,
        unconfirmedVisits: state.unconfirmedVisits.filter(x => x.id !== action.visitId),
        declinedRescheduledVisits: [archived, ...state.declinedRescheduledVisits],
      };
    }
    case 'RESCHEDULE_VISIT': {
      const v = state.unconfirmedVisits.find(x => x.id === action.visitId);
      if (!v) return state;
      const archived: Visit = { ...v, rescheduleReason: action.reason, rescheduleNotes: action.notes };
      return {
        ...state,
        unconfirmedVisits: state.unconfirmedVisits.filter(x => x.id !== action.visitId),
        declinedRescheduledVisits: [archived, ...state.declinedRescheduledVisits],
      };
    }
    case 'SET_TIME':
      return updateVisit(state, action.visitId, v => ({
        ...v, startTime: action.startTime, endTime: action.endTime,
        state: v.state === 'unscheduled' ? 'scheduled' : v.state,
      }));
    case 'CLEAR_TIME':
      return updateVisit(state, action.visitId, v => ({
        ...v, startTime: undefined, endTime: undefined, state: 'unscheduled',
      }));
    case 'CONFIRM_VISIT':
      return updateVisit(state, action.visitId, v => ({
        ...v, state: 'confirmed', confirmationMethod: action.method, confirmationNotes: action.notes,
      }));
    case 'MARK_EN_ROUTE':
    case 'START_VISIT':
    case 'COMPLETE_VISIT':
    case 'CLOSE_OUT_VISIT':
      return updateVisit(state, action.visitId, v => {
        const next = FORWARD[v.state];
        return next ? { ...v, state: next } : v;
      });
    case 'REVERT_STATE':
      return updateVisit(state, action.visitId, v => {
        const prev = BACKWARD[v.state];
        return prev ? { ...v, state: prev } : v;
      });
    case 'MARK_MISSED':
      return updateVisit(state, action.visitId, v => ({
        ...v, state: 'missed', missedReason: action.reason, missedNotes: action.notes,
      }));
    case 'CANCEL_VISIT':
      return updateVisit(state, action.visitId, v => ({
        ...v, state: 'canceled', cancelReason: action.reason, cancelNotes: action.notes,
      }));
    case 'ATTEST_CODE':
      return updateVisit(state, action.visitId, v => ({
        ...v,
        buddyCodes: v.buddyCodes.map(b =>
          b.code === action.code ? { ...b, attested: true, attestedAt: new Date().toISOString() } : b
        ),
      }));
    case 'UNDO_ATTEST':
      return updateVisit(state, action.visitId, v => ({
        ...v,
        buddyCodes: v.buddyCodes.map(b =>
          b.code === action.code ? { ...b, attested: false, attestedAt: undefined } : b
        ),
      }));
    case 'REORDER_VISIT': {
      const dayVisits = state.visitsByDate[state.currentDate] ?? [];
      const idx = dayVisits.findIndex(v => v.id === action.visitId);
      if (idx < 0) return state;
      const target = action.direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= dayVisits.length) return state;
      const next = [...dayVisits];
      [next[idx], next[target]] = [next[target], next[idx]];
      return recomputeToday({
        ...state,
        visitsByDate: { ...state.visitsByDate, [state.currentDate]: next },
        recentlyReorderedVisitId: action.visitId,
      });
    }
    case 'CLEAR_RECENTLY_REORDERED':
      return { ...state, recentlyReorderedVisitId: undefined };
    case 'PULL_TO_TODAY': {
      const visit = state.pullableFutureVisits.find(v => v.id === action.visitId);
      if (!visit) return state;
      const pulled = { ...visit, state: 'unscheduled' as const, isPullableFromDate: undefined };
      return recomputeToday({
        ...state,
        pullableFutureVisits: state.pullableFutureVisits.filter(v => v.id !== action.visitId),
        visitsByDate: {
          ...state.visitsByDate,
          [state.currentDate]: [...(state.visitsByDate[state.currentDate] ?? []), pulled],
        },
      });
    }
    case 'SET_CURRENT_DATE':
      return recomputeToday({ ...state, currentDate: action.date });
    case 'GO_TO_RELATIVE_DAY':
      return recomputeToday({ ...state, currentDate: addDaysISO(state.currentDate, action.offset) });
    case 'START_DAY':
      return {
        ...state,
        clinicianDays: { ...state.clinicianDays, [action.date]: { ...state.clinicianDays[action.date], startTime: action.startTime } },
      };
    case 'EDIT_DAY_START_TIME':
      return {
        ...state,
        clinicianDays: { ...state.clinicianDays, [action.date]: { ...state.clinicianDays[action.date], startTime: action.startTime } },
      };
    case 'END_DAY':
      return {
        ...state,
        clinicianDays: { ...state.clinicianDays, [action.date]: { ...state.clinicianDays[action.date], endTime: action.endTime } },
      };
    case 'RESUME_DAY':
      return {
        ...state,
        clinicianDays: { ...state.clinicianDays, [action.date]: { ...state.clinicianDays[action.date], endTime: undefined } },
      };
    case 'UPDATE_DAY_SCHEDULE':
      return {
        ...state,
        weeklySchedule: {
          ...state.weeklySchedule,
          [action.day]: { ...state.weeklySchedule[action.day], ...action.patch },
        },
      };
    case 'SET_EMPLOYMENT_TYPE':
      return { ...state, employmentType: action.employmentType };
    case 'SET_SERVICE_AREA':
      return { ...state, branchId: action.branchId, podId: action.podId };
    case 'COMPLETE_ONBOARDING':
      return { ...state, onboardingComplete: true };
    case 'RESET_ONBOARDING':
      return { ...state, onboardingComplete: false };
    case 'RESOLVE_NEEDS_ATTENTION':
      return { ...state, needsAttentionVisits: state.needsAttentionVisits.filter(v => v.id !== action.visitId) };
    case 'RESOLVE_QA_REJECTION':
      return { ...state, qaRejectionVisits: state.qaRejectionVisits.filter(v => v.id !== action.visitId) };
    case 'SET_MILEAGE':
      return updateVisit(state, action.visitId, v => ({ ...v, mileage: action.mileage }));
    case 'SET_NOTES':
      return updateVisit(state, action.visitId, v => ({ ...v, notes: action.notes }));
    case 'SET_DURATION': {
      // Find the original visit so we can compute delta and shift later same-day visits.
      let original: Visit | undefined;
      for (const date of Object.keys(state.visitsByDate)) {
        const found = state.visitsByDate[date].find(x => x.id === action.visitId);
        if (found) { original = found; break; }
      }
      if (!original) return state;
      const delta = action.durationMinutes - original.durationMinutes;

      const shiftISO = (iso: string, deltaMin: number): string => {
        const [datePart, timePart] = iso.split('T');
        const [h, m] = timePart.slice(0, 5).split(':').map(Number);
        const totalMin = h * 60 + m + deltaMin;
        const newH = Math.floor(totalMin / 60);
        const newM = ((totalMin % 60) + 60) % 60;
        return `${datePart}T${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
      };

      // First update target visit's own duration + endTime.
      let nextState = updateVisit(state, action.visitId, v => {
        if (!v.startTime) return { ...v, durationMinutes: action.durationMinutes };
        const datePart = v.startTime.split('T')[0];
        const [h, m] = v.startTime.split('T')[1].slice(0, 5).split(':').map(Number);
        const endMinutes = h * 60 + m + action.durationMinutes;
        const endTime = `${datePart}T${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;
        return { ...v, durationMinutes: action.durationMinutes, endTime };
      });

      // Cascade: shift all subsequent same-day non-terminal visits by delta.
      if (delta !== 0 && original.startTime) {
        const dateKey = original.startTime.split('T')[0];
        const dayVisits = nextState.visitsByDate[dateKey] ?? [];
        const TERMINAL = new Set<LifecycleState>(['completed', 'missed', 'canceled']);
        const originalStart = original.startTime;
        const shifted = dayVisits.map(v => {
          if (v.id === action.visitId || !v.startTime) return v;
          if (v.startTime <= originalStart) return v;
          if (TERMINAL.has(v.state)) return v;
          return {
            ...v,
            startTime: shiftISO(v.startTime, delta),
            endTime: v.endTime ? shiftISO(v.endTime, delta) : undefined,
          };
        });
        nextState = recomputeToday({
          ...nextState,
          visitsByDate: { ...nextState.visitsByDate, [dateKey]: shifted },
        });
      }
      return nextState;
    }
    case 'ADD_SCHEDULE_EXCEPTION':
      return { ...state, scheduleExceptions: [...state.scheduleExceptions, action.exception] };
    case 'ADD_VISIT_RESTRICTION':
      return { ...state, visitRestrictions: [...state.visitRestrictions, action.restriction] };
    case 'UPDATE_VISIT_RESTRICTION':
      return {
        ...state,
        visitRestrictions: state.visitRestrictions.map(r =>
          r.id === action.restriction.id ? action.restriction : r
        ),
      };
    case 'DELETE_VISIT_RESTRICTION':
      return { ...state, visitRestrictions: state.visitRestrictions.filter(r => r.id !== action.id) };
    case 'OPEN_VISIT_MODAL':
      return { ...state, openVisitModal: { type: action.modalType, visitId: action.visitId } };
    case 'CLOSE_VISIT_MODAL':
      return { ...state, openVisitModal: null };
    case 'OPEN_CALENDAR':
      return { ...state, calendarOpen: true, calendarOpenForDate: action.date };
    case 'CLOSE_CALENDAR':
      return { ...state, calendarOpen: false, calendarOpenForDate: undefined };
    default:
      return state;
  }
};

const ScheduleContext = createContext<{ state: ScheduleState; dispatch: Dispatch<ScheduleAction> } | null>(null);

export function ScheduleProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(scheduleReducer, initialState);
  return <ScheduleContext.Provider value={{ state, dispatch }}>{children}</ScheduleContext.Provider>;
}

export function useSchedule() {
  const ctx = useContext(ScheduleContext);
  if (!ctx) throw new Error('useSchedule must be used inside ScheduleProvider');
  return ctx;
}
