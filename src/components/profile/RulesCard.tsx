import { useSchedule } from '@/state/scheduleStore';
import type { WeeklySchedule, EmploymentType } from '@/state/scheduleStore';

// ---------------------------------------------------------------------------
// Validation logic
// ---------------------------------------------------------------------------

export interface ScheduleValidation {
  valid: boolean;
  errors: string[];
  total: number;
}

export function computeScheduleValidation(
  weeklySchedule: WeeklySchedule,
  employmentType: EmploymentType,
): ScheduleValidation {
  const days = Object.values(weeklySchedule);
  const total = days.reduce((sum, d) => sum + (d.enabled ? d.points : 0), 0);

  if (employmentType === 'part_time') {
    return { valid: true, errors: [], total };
  }

  // Full-time validation
  const errors: string[] = [];
  const weekdays: (keyof WeeklySchedule)[] = ['mon', 'tue', 'wed', 'thu', 'fri'];
  const enabledWeekdays = weekdays.filter(d => weeklySchedule[d].enabled).length;

  if (total < 35) {
    errors.push(
      `Full-time clinicians must set availability to 35 points per week. You're currently at ${total}.`,
    );
  }
  if (enabledWeekdays < 5) {
    errors.push('Full-time clinicians must be available Monday through Friday.');
  }

  return { valid: errors.length === 0, errors, total };
}

/** Hook version — reads directly from store. */
export function useScheduleValidation(): ScheduleValidation {
  const { state } = useSchedule();
  return computeScheduleValidation(state.weeklySchedule, state.employmentType);
}

// ---------------------------------------------------------------------------
// RulesCard component
// ---------------------------------------------------------------------------

export default function RulesCard() {
  const { state } = useSchedule();
  const { employmentType } = state;
  const { total, errors } = useScheduleValidation();

  const isFT = employmentType === 'full_time';
  const TARGET = 35;

  const progressPercent = isFT ? Math.min(100, (total / TARGET) * 100) : 0;
  const progressColor =
    total === TARGET ? 'bg-emerald-500' : total > TARGET ? 'bg-blue-500' : 'bg-red-400';

  return (
    <div className="space-y-3">
      <div className={`rounded-2xl p-5 border ${isFT ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
        {/* Headline */}
        <h2 className={`text-sm font-semibold ${isFT ? 'text-blue-900' : 'text-gray-800'}`}>
          {isFT
            ? `Weekly Availability: ${total} / ${TARGET} points`
            : `Weekly Availability: ${total} points`}
        </h2>

        {/* Progress bar — FT only */}
        {isFT && (
          <div className="mt-2 w-full h-2 bg-blue-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${progressColor}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}

        {/* Guidance text */}
        {isFT ? (
          <>
            <p className="text-xs text-blue-800 mt-2 font-semibold">
              Full-time availability: 35 points/week (required)
            </p>
            <p className="text-xs text-blue-700 mt-0.5">
              Expected completion: 28 points/week to maintain full-time status
            </p>
          </>
        ) : (
          <p className="text-xs text-gray-500 mt-2">
            Part-time clinicians have no minimum. Set availability that works for you.
          </p>
        )}
      </div>

      {/* Validation error banner */}
      {errors.length > 0 && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 space-y-1">
          {errors.map(err => (
            <p key={err} className="text-sm text-red-700 flex gap-2 items-start">
              <span className="text-red-500 mt-0.5">⚠</span>
              {err}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
