import { useState, useMemo } from 'react';
import { useSchedule, addDaysISO } from '@/state/scheduleStore';
import { StatusPills } from './StatusPills';
import { CheckCircle2, AlertTriangle, Pencil } from 'lucide-react';
import { useIsMobile as useIsMobileLocal } from '@/viewport/ViewportContext';

function greeting(): 'morning' | 'afternoon' | 'evening' {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function fmtTime12(time?: string): string {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

function timePart(iso?: string): string | undefined {
  // Accepts either "HH:MM" or "YYYY-MM-DDTHH:MM" — returns "HH:MM"
  if (!iso) return undefined;
  if (iso.includes('T')) return iso.split('T')[1].slice(0, 5);
  return iso.slice(0, 5);
}

function EditTimeButton({ time, onSave, label = 'Edit start time' }: { time: string; onSave: (t: string) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(time);
  if (!open) {
    return (
      <button
        onClick={() => { setDraft(time); setOpen(true); }}
        className="inline-flex items-center gap-1 hover:bg-white/40 rounded px-1 py-0.5"
        title={label}
      >
        <span className="font-medium">{fmtTime12(time)}</span>
        <Pencil className="w-3 h-3 opacity-60" />
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded px-2 py-1">
      <input
        type="time"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="text-sm border-0 outline-none"
      />
      <button onClick={() => { onSave(draft); setOpen(false); }} className="text-xs text-blue-600 hover:underline">Save</button>
      <button onClick={() => setOpen(false)} className="text-xs text-gray-500 hover:underline">Cancel</button>
    </span>
  );
}

export function StartMyDayBanner() {
  const { state, dispatch } = useSchedule();
  const isMobile = useIsMobileLocal();
  const today = state.currentDate;
  const day = state.clinicianDays[today] ?? {};
  const visits = state.todayVisits;
  const tomorrowVisits = state.visitsByDate[addDaysISO(today, 1)] ?? [];
  const tomorrowCount = tomorrowVisits.length;
  const [dismissed, setDismissed] = useState(false);

  const allTerminal = visits.length > 0 && visits.every(v => v.state === 'completed' || v.state === 'missed' || v.state === 'canceled');
  const allCompleted = visits.length > 0 && visits.every(v => v.state === 'completed');
  const openVisits = useMemo(
    () => visits.filter(v => !(v.state === 'completed' || v.state === 'missed' || v.state === 'canceled')),
    [visits]
  );

  const startTimePart = timePart(day.startTime);
  const endTimePart = timePart(day.endTime);

  // ---- State 1: pre-day ----
  if (!day.startTime) {
    const greet = greeting();
    return (
      <div className={`rounded-2xl bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 p-5 mb-4 flex gap-4 justify-between ${isMobile ? 'flex-col items-start' : 'flex-col sm:flex-row items-start sm:items-center'}`}>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-semibold text-gray-900">Good {greet}, {state.clinicianFirstName}</h2>
          <p className="text-sm text-gray-700 mt-1">
            {visits.length === 0
              ? 'You have no appointments scheduled for today.'
              : `You have ${visits.length} appointment${visits.length !== 1 ? 's' : ''} scheduled for today.`}
          </p>
          {visits.length > 0 && (
            <div className="mt-2.5 w-full max-w-full overflow-hidden">
              <StatusPills visits={visits} oneLine />
            </div>
          )}
        </div>
        <button
          onClick={() => dispatch({ type: 'START_DAY', date: today, startTime: nowHHMM() })}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow-sm whitespace-nowrap w-full sm:w-auto"
        >
          Start My Day →
        </button>
      </div>
    );
  }

  // ---- State 3: day complete (cleanly) ----
  if (day.endTime && allTerminal && allCompleted && !dismissed) {
    return (
      <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 p-5 mb-4 text-center">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h2 className="text-xl font-semibold text-gray-900 mt-2">You're all done for today! 🎉</h2>
        <p className="text-sm text-gray-700 mt-1">
          Day complete: {fmtTime12(startTimePart!)} – {fmtTime12(endTimePart!)} · {visits.length} visit{visits.length !== 1 ? 's' : ''} completed
        </p>
        {tomorrowCount > 0 && (
          <p className="text-sm text-emerald-800 mt-1">{tomorrowCount} appointment{tomorrowCount !== 1 ? 's' : ''} waiting to be scheduled tomorrow.</p>
        )}
        <div className="mt-4 flex flex-col sm:flex-row gap-2 justify-center items-center">
          {tomorrowCount > 0 && (
            <button
              onClick={() => dispatch({ type: 'GO_TO_RELATIVE_DAY', offset: 1 })}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg"
            >Plan Tomorrow →</button>
          )}
          <button onClick={() => setDismissed(true)} className="text-xs text-gray-600 hover:underline">Dismiss</button>
        </div>
      </div>
    );
  }

  // ---- State 4: day ended with incomplete work ----
  if (day.endTime && (!allTerminal || !allCompleted)) {
    return (
      <div className="rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 p-5 mb-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-semibold text-amber-900">Day ended with {openVisits.length} open item{openVisits.length !== 1 ? 's' : ''}</h2>
            <div className="mt-2 max-w-full overflow-hidden"><StatusPills visits={visits} onlyNonTerminal oneLine /></div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <button
              onClick={() => dispatch({ type: 'RESUME_DAY', date: today })}
              className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2 rounded-lg whitespace-nowrap"
            >Resume Day</button>
            <button className="text-xs text-amber-800 hover:underline">View open items</button>
          </div>
        </div>
      </div>
    );
  }

  // ---- State 2: day in progress ----
  if (isMobile) {
    return (
      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 mb-4 space-y-2">
        <div className="flex items-center justify-between gap-2 text-sm text-emerald-900">
          <span className="flex items-center gap-1.5">
            Day started at
            <EditTimeButton
              time={startTimePart!}
              onSave={(t) => dispatch({ type: 'EDIT_DAY_START_TIME', date: today, startTime: t })}
            />
          </span>
          <button
            onClick={() => dispatch({ type: 'END_DAY', date: today, endTime: nowHHMM() })}
            className="border border-emerald-300 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap"
          >End Day</button>
        </div>
        {visits.length > 0 && (
          <div className="w-full max-w-full overflow-hidden">
            <StatusPills visits={visits} oneLine />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 mb-4 flex gap-4 items-center justify-between">
      <div className="flex flex-wrap items-center gap-2 text-sm text-emerald-900 min-w-0 flex-1">
        <span>Day started at</span>
        <EditTimeButton
          time={startTimePart!}
          onSave={(t) => dispatch({ type: 'EDIT_DAY_START_TIME', date: today, startTime: t })}
        />
        <span className="text-emerald-700/60">·</span>
        <div className="min-w-0 max-w-full overflow-hidden">
          <StatusPills visits={visits} oneLine />
        </div>
      </div>
      <button
        onClick={() => dispatch({ type: 'END_DAY', date: today, endTime: nowHHMM() })}
        className="border border-emerald-300 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0"
      >End Day</button>
    </div>
  );
}
