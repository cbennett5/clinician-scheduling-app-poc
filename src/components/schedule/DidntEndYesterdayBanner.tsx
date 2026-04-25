import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useSchedule, addDaysISO } from '@/state/scheduleStore';
import { useIsMobile } from '@/viewport/ViewportContext';

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function fmtTime12(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function DidntEndYesterdayBanner() {
  const { state, dispatch } = useSchedule();
  const isMobile = useIsMobile();
  const yesterday = addDaysISO(state.currentDate, -1);
  const dayEntry = state.clinicianDays[yesterday];

  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [pickerTime, setPickerTime] = useState('17:00');

  // Only show when yesterday has a startTime but no endTime.
  if (!dayEntry?.startTime || dayEntry.endTime) return null;

  const startLabel = fmtTime12(dayEntry.startTime.includes('T')
    ? dayEntry.startTime.split('T')[1].slice(0, 5)
    : dayEntry.startTime);

  const handleEndNow = () => {
    dispatch({ type: 'END_DAY', date: yesterday, endTime: nowHHMM() });
  };

  const handleSetTime = () => {
    dispatch({ type: 'END_DAY', date: yesterday, endTime: pickerTime });
    setTimePickerOpen(false);
  };

  if (isMobile) {
    return (
      <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-3 mb-3">
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-amber-900 leading-tight">
              You didn't end your day yesterday
            </p>
            <p className="text-xs text-amber-700 mt-1">
              Started at {startLabel}. Tap below to finalize.
            </p>
          </div>
        </div>
        {timePickerOpen ? (
          <div className="mt-3 flex items-center gap-2 bg-white border border-amber-300 rounded-lg px-2 py-2">
            <input
              type="time"
              value={pickerTime}
              onChange={(e) => setPickerTime(e.target.value)}
              className="text-sm border-0 outline-none flex-1"
            />
            <button
              onClick={handleSetTime}
              className="text-xs text-blue-600 font-medium hover:underline whitespace-nowrap px-1"
            >Save</button>
            <button
              onClick={() => setTimePickerOpen(false)}
              className="text-xs text-gray-500 hover:underline px-1"
            >Cancel</button>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={() => setTimePickerOpen(true)}
              className="border border-amber-400 hover:bg-amber-100 text-amber-900 text-xs font-semibold py-2 rounded-lg"
            >Set end time</button>
            <button
              onClick={handleEndNow}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold py-2 rounded-lg"
            >End now</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 mb-3 flex flex-row gap-3 items-center">
      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-amber-900">
          You didn't end your day yesterday — Started at {startLabel}
        </p>
        <p className="text-xs text-amber-700 mt-0.5">
          Set an end time to finalize {yesterday}.
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {timePickerOpen ? (
          <span className="inline-flex items-center gap-2 bg-white border border-amber-300 rounded px-2 py-1">
            <input
              type="time"
              value={pickerTime}
              onChange={(e) => setPickerTime(e.target.value)}
              className="text-sm border-0 outline-none"
            />
            <button
              onClick={handleSetTime}
              className="text-xs text-blue-600 font-medium hover:underline whitespace-nowrap"
            >Save</button>
            <button
              onClick={() => setTimePickerOpen(false)}
              className="text-xs text-gray-500 hover:underline"
            >Cancel</button>
          </span>
        ) : (
          <button
            onClick={() => setTimePickerOpen(true)}
            className="border border-amber-400 hover:bg-amber-100 text-amber-900 text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap"
          >Set End Time</button>
        )}
        <button
          onClick={handleEndNow}
          className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap"
        >End now as current time</button>
      </div>
    </div>
  );
}
