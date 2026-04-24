import { createContext, useContext, useReducer } from 'react';
import type { ReactNode, Dispatch } from 'react';
import type { Visit, LifecycleState, ConfirmationMethod } from '@/data/types';
import { todayVisits, unconfirmedVisits, pullableFutureVisits, needsAttentionVisits, qaRejectionVisits } from '@/data/mockData';

export interface ScheduleState {
  todayVisits: Visit[];
  unconfirmedVisits: Visit[];
  pullableFutureVisits: Visit[];
  needsAttentionVisits: Visit[];
  qaRejectionVisits: Visit[];
}

export const initialState: ScheduleState = {
  todayVisits,
  unconfirmedVisits,
  pullableFutureVisits,
  needsAttentionVisits,
  qaRejectionVisits,
};

export type ScheduleAction =
  | { type: 'ACCEPT_VISIT'; visitId: string }
  | { type: 'DECLINE_VISIT'; visitId: string; reason: string; notes?: string }
  | { type: 'RESCHEDULE_VISIT'; visitId: string; reason: string; notes?: string }
  | { type: 'SET_TIME'; visitId: string; startTime: string; endTime: string }
  | { type: 'CLEAR_TIME'; visitId: string }
  | { type: 'CONFIRM_VISIT'; visitId: string; method: ConfirmationMethod; notes?: string }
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
  | { type: 'SET_NOTES'; visitId: string; notes: string };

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
  return {
    ...state,
    todayVisits: update(state.todayVisits),
    unconfirmedVisits: update(state.unconfirmedVisits),
    pullableFutureVisits: update(state.pullableFutureVisits),
    needsAttentionVisits: update(state.needsAttentionVisits),
    qaRejectionVisits: update(state.qaRejectionVisits),
  };
};

export const scheduleReducer = (state: ScheduleState, action: ScheduleAction): ScheduleState => {
  switch (action.type) {
    case 'ACCEPT_VISIT': {
      const visit = state.unconfirmedVisits.find(v => v.id === action.visitId);
      if (!visit) return state;
      return {
        ...state,
        unconfirmedVisits: state.unconfirmedVisits.filter(v => v.id !== action.visitId),
        todayVisits: [...state.todayVisits, { ...visit, state: 'unscheduled', isUnconfirmed: false }],
      };
    }
    case 'DECLINE_VISIT':
      return {
        ...state,
        unconfirmedVisits: state.unconfirmedVisits.filter(v => v.id !== action.visitId),
      };
    case 'RESCHEDULE_VISIT':
      return updateVisit(state, action.visitId, v => ({
        ...v, rescheduleReason: action.reason, rescheduleNotes: action.notes,
      }));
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
      const idx = state.todayVisits.findIndex(v => v.id === action.visitId);
      if (idx < 0) return state;
      const target = action.direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= state.todayVisits.length) return state;
      const next = [...state.todayVisits];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...state, todayVisits: next };
    }
    case 'PULL_TO_TODAY': {
      const visit = state.pullableFutureVisits.find(v => v.id === action.visitId);
      if (!visit) return state;
      return {
        ...state,
        pullableFutureVisits: state.pullableFutureVisits.filter(v => v.id !== action.visitId),
        todayVisits: [...state.todayVisits, { ...visit, state: 'unscheduled', isPullableFromDate: undefined }],
      };
    }
    case 'SET_MILEAGE':
      return updateVisit(state, action.visitId, v => ({ ...v, mileage: action.mileage }));
    case 'SET_NOTES':
      return updateVisit(state, action.visitId, v => ({ ...v, notes: action.notes }));
    case 'SET_DURATION':
      return updateVisit(state, action.visitId, v => {
        // If the visit has a startTime, recompute endTime based on the new duration.
        if (!v.startTime) return { ...v, durationMinutes: action.durationMinutes };
        const datePart = v.startTime.split('T')[0];
        const [h, m] = v.startTime.split('T')[1].slice(0, 5).split(':').map(Number);
        const endMinutes = h * 60 + m + action.durationMinutes;
        const endTime = `${datePart}T${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;
        return { ...v, durationMinutes: action.durationMinutes, endTime };
      });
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
