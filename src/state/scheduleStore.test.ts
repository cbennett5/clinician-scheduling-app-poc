import { describe, it, expect } from 'vitest';
import { scheduleReducer, initialState, ScheduleAction } from './scheduleStore';
import { Visit } from '@/data/types';

const baseVisit: Visit = {
  id: 'test-1',
  patient: { id: 'p1', name: 'Test Patient', address: '123 Test St', phone: '555-0000' },
  serviceCode: 'SN11',
  durationMinutes: 30,
  state: 'scheduled',
  buddyCodes: [
    { code: 'SN-LAB', name: 'Lab', description: 'Lab draw', attested: false },
  ],
};

const stateWith = (visits: Visit[]) => ({ ...initialState, todayVisits: visits });

describe('scheduleReducer', () => {
  it('advances Scheduled → Confirmed on CONFIRM action with method', () => {
    const next = scheduleReducer(stateWith([baseVisit]), {
      type: 'CONFIRM_VISIT', visitId: 'test-1', method: 'phone', notes: 'Called',
    });
    const v = next.todayVisits[0];
    expect(v.state).toBe('confirmed');
    expect(v.confirmationMethod).toBe('phone');
  });

  it('advances Confirmed → En Route on MARK_EN_ROUTE', () => {
    const start = stateWith([{ ...baseVisit, state: 'confirmed' }]);
    const next = scheduleReducer(start, { type: 'MARK_EN_ROUTE', visitId: 'test-1' });
    expect(next.todayVisits[0].state).toBe('en_route');
  });

  it('advances En Route → In Progress on START_VISIT', () => {
    const start = stateWith([{ ...baseVisit, state: 'en_route' }]);
    const next = scheduleReducer(start, { type: 'START_VISIT', visitId: 'test-1' });
    expect(next.todayVisits[0].state).toBe('in_progress');
  });

  it('advances In Progress → Completed (no docs) on COMPLETE_VISIT', () => {
    const start = stateWith([{ ...baseVisit, state: 'in_progress' }]);
    const next = scheduleReducer(start, { type: 'COMPLETE_VISIT', visitId: 'test-1' });
    expect(next.todayVisits[0].state).toBe('completed_no_docs');
  });

  it('advances Completed (no docs) → Completed on CLOSE_OUT', () => {
    const start = stateWith([{ ...baseVisit, state: 'completed_no_docs' }]);
    const next = scheduleReducer(start, { type: 'CLOSE_OUT_VISIT', visitId: 'test-1' });
    expect(next.todayVisits[0].state).toBe('completed');
  });

  it('reverts state on REVERT_STATE', () => {
    const start = stateWith([{ ...baseVisit, state: 'in_progress' }]);
    const next = scheduleReducer(start, { type: 'REVERT_STATE', visitId: 'test-1' });
    expect(next.todayVisits[0].state).toBe('en_route');
  });

  it('attests an individual buddy code', () => {
    const next = scheduleReducer(stateWith([baseVisit]), {
      type: 'ATTEST_CODE', visitId: 'test-1', code: 'SN-LAB',
    });
    const code = next.todayVisits[0].buddyCodes[0];
    expect(code.attested).toBe(true);
    expect(code.attestedAt).toBeDefined();
  });

  it('un-attests on UNDO_ATTEST', () => {
    const start = stateWith([{
      ...baseVisit,
      buddyCodes: [{ ...baseVisit.buddyCodes[0], attested: true, attestedAt: '2026-04-21T09:00' }],
    }]);
    const next = scheduleReducer(start, {
      type: 'UNDO_ATTEST', visitId: 'test-1', code: 'SN-LAB',
    });
    expect(next.todayVisits[0].buddyCodes[0].attested).toBe(false);
  });

  it('sets time on an unscheduled visit (SET_TIME) and moves to Scheduled', () => {
    const start = stateWith([{ ...baseVisit, state: 'unscheduled', startTime: undefined }]);
    const next = scheduleReducer(start, {
      type: 'SET_TIME', visitId: 'test-1',
      startTime: '2026-04-21T10:00', endTime: '2026-04-21T10:30',
    });
    expect(next.todayVisits[0].startTime).toBe('2026-04-21T10:00');
    expect(next.todayVisits[0].state).toBe('scheduled');
  });

  it('reorders visits with REORDER_VISIT (move down)', () => {
    const a = { ...baseVisit, id: 'a' };
    const b = { ...baseVisit, id: 'b' };
    const c = { ...baseVisit, id: 'c' };
    const next = scheduleReducer(stateWith([a, b, c]), {
      type: 'REORDER_VISIT', visitId: 'a', direction: 'down',
    });
    expect(next.todayVisits.map(v => v.id)).toEqual(['b', 'a', 'c']);
  });

  it('marks a visit as missed with reason', () => {
    const next = scheduleReducer(stateWith([baseVisit]), {
      type: 'MARK_MISSED', visitId: 'test-1', reason: 'Patient not home', notes: '',
    });
    expect(next.todayVisits[0].state).toBe('missed');
    expect(next.todayVisits[0].missedReason).toBe('Patient not home');
  });

  it('cancels a visit with reason', () => {
    const next = scheduleReducer(stateWith([baseVisit]), {
      type: 'CANCEL_VISIT', visitId: 'test-1', reason: 'Patient canceled', notes: '',
    });
    expect(next.todayVisits[0].state).toBe('canceled');
    expect(next.todayVisits[0].cancelReason).toBe('Patient canceled');
  });
});
