import { useSchedule } from '@/state/scheduleStore';
import type { DayKey } from '@/state/scheduleStore';

interface Props {
  showDailyTarget?: boolean; // profile view only
  showOnCall?: boolean;      // both views; defaults true
}

const DAY_LABELS: Record<DayKey, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

const ALL_DAYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const WEEKEND_DAYS: DayKey[] = ['sat', 'sun'];

export default function WeeklyScheduleEditor({ showDailyTarget = false, showOnCall = true }: Props) {
  const { state, dispatch } = useSchedule();
  const { weeklySchedule } = state;

  const updateDay = (day: DayKey, patch: Partial<typeof weeklySchedule[DayKey]>) => {
    dispatch({ type: 'UPDATE_DAY_SCHEDULE', day, patch });
  };

  return (
    <div className="space-y-2">
      {ALL_DAYS.map(day => {
        const sched = weeklySchedule[day];
        const isWeekend = WEEKEND_DAYS.includes(day);

        return (
          <div
            key={day}
            className={`bg-white border rounded-xl p-3 ${sched.enabled ? 'border-gray-200' : 'border-gray-100 bg-gray-50'}`}
          >
            <div className="flex items-center gap-3 flex-wrap">
              {/* Enable/disable checkbox */}
              <input
                type="checkbox"
                checked={sched.enabled}
                onChange={e => {
                  const enabled = e.target.checked;
                  updateDay(day, {
                    enabled,
                    start: enabled ? '08:00' : '',
                    end: enabled ? '17:00' : '',
                    points: enabled ? 7 : 0,
                  });
                }}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 cursor-pointer"
                aria-label={`Enable ${DAY_LABELS[day]}`}
              />

              {/* Day name */}
              <span className="text-sm font-medium text-gray-900 w-24 shrink-0">
                {DAY_LABELS[day]}
              </span>

              {sched.enabled ? (
                <>
                  {/* Time inputs */}
                  <input
                    type="time"
                    value={sched.start}
                    onChange={e => updateDay(day, { start: e.target.value })}
                    className="border border-gray-200 rounded-lg px-2 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-gray-400 text-sm">to</span>
                  <input
                    type="time"
                    value={sched.end}
                    onChange={e => updateDay(day, { end: e.target.value })}
                    className="border border-gray-200 rounded-lg px-2 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  {/* Points stepper */}
                  <div className="ml-auto flex items-center gap-2">
                    <button
                      onClick={() => updateDay(day, { points: Math.max(0, sched.points - 1) })}
                      className="w-7 h-7 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 flex items-center justify-center font-medium"
                      aria-label={`Decrease points for ${DAY_LABELS[day]}`}
                    >
                      −
                    </button>
                    <span className="text-sm font-medium w-6 text-center tabular-nums">{sched.points}</span>
                    <button
                      onClick={() => updateDay(day, { points: sched.points + 1 })}
                      className="w-7 h-7 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 flex items-center justify-center font-medium"
                      aria-label={`Increase points for ${DAY_LABELS[day]}`}
                    >
                      +
                    </button>
                    <span
                      className="text-xs text-gray-500"
                      title="1 point ≈ 1 visit of average complexity."
                    >
                      pts ℹ
                    </span>
                  </div>

                  {/* Daily Target stepper (profile view only) */}
                  {showDailyTarget && (
                    <div className="flex items-center gap-2 ml-4 pl-4 border-l border-gray-100">
                      <span className="text-xs text-gray-500 whitespace-nowrap">Daily target:</span>
                      <button
                        onClick={() => updateDay(day, { dailyTarget: Math.max(0, (sched.dailyTarget ?? sched.points) - 1) })}
                        className="w-6 h-6 border border-gray-200 rounded text-gray-600 hover:bg-gray-100 flex items-center justify-center text-xs"
                        aria-label={`Decrease daily target for ${DAY_LABELS[day]}`}
                      >
                        −
                      </button>
                      <span className="text-sm w-5 text-center tabular-nums">
                        {sched.dailyTarget ?? sched.points}
                      </span>
                      <button
                        onClick={() => updateDay(day, { dailyTarget: (sched.dailyTarget ?? sched.points) + 1 })}
                        className="w-6 h-6 border border-gray-200 rounded text-gray-600 hover:bg-gray-100 flex items-center justify-center text-xs"
                        aria-label={`Increase daily target for ${DAY_LABELS[day]}`}
                      >
                        +
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <span className="text-sm text-gray-400">Day off</span>

                  {/* On-call checkbox for weekends even when disabled */}
                  {showOnCall && isWeekend && (
                    <label className="ml-auto flex items-center gap-1.5 text-sm text-gray-500 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sched.onCallAvailable ?? false}
                        onChange={e => updateDay(day, { onCallAvailable: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600"
                      />
                      <span className="text-xs">On-call available</span>
                    </label>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
