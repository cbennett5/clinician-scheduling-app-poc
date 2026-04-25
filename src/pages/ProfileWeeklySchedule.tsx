import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSchedule } from '@/state/scheduleStore';
import type { ScheduleExceptionType } from '@/state/scheduleStore';
import WeeklyScheduleEditor from '@/components/profile/WeeklyScheduleEditor';
import { AddToScheduleDialog } from '@/components/modals/AddToScheduleDialog';
import { useIsMobile } from '@/viewport/ViewportContext';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function parseHoursFromRange(start: string, end: string): number {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  return Math.max(0, (eh * 60 + em - (sh * 60 + sm)) / 60);
}

// ---------------------------------------------------------------------------
// Summary card
// ---------------------------------------------------------------------------

function SummaryCard({
  label,
  value,
  sub,
  progress,
}: {
  label: string;
  value: string;
  sub?: string;
  progress?: { pct: number; green: boolean };
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-xl font-semibold text-gray-900 mt-1">{value}</p>
      {progress && (
        <div className="mt-2 w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${progress.green ? 'bg-emerald-500' : 'bg-blue-500'}`}
            style={{ width: `${Math.min(100, progress.pct)}%` }}
          />
        </div>
      )}
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Exception pill
// ---------------------------------------------------------------------------

function ExceptionPill({ type }: { type: ScheduleExceptionType }) {
  const styles: Record<ScheduleExceptionType, string> = {
    pto: 'bg-blue-100 text-blue-700',
    sick: 'bg-red-100 text-red-700',
    training: 'bg-green-100 text-green-700',
    modified_hours: 'bg-purple-100 text-purple-700',
    stop: 'bg-yellow-100 text-yellow-700',
    other: 'bg-gray-100 text-gray-700',
  };
  const labels: Record<ScheduleExceptionType, string> = {
    pto: 'PTO',
    sick: 'Sick',
    training: 'Training',
    modified_hours: 'Modified Hours',
    stop: 'Stop',
    other: 'Other',
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${styles[type]}`}>{labels[type]}</span>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function ProfileWeeklySchedule() {
  const { state } = useSchedule();
  const { weeklySchedule } = state;
  const [addExceptionOpen, setAddExceptionOpen] = useState(false);
  const isMobile = useIsMobile();

  // Compute summary stats from weeklySchedule
  const enabledDays = Object.values(weeklySchedule).filter(d => d.enabled);
  const totalPoints = enabledDays.reduce((s, d) => s + d.points, 0);
  const totalHours = enabledDays.reduce((s, d) => s + parseHoursFromRange(d.start, d.end), 0);
  const workingDays = enabledDays.length;
  const dailyAvgHours = workingDays > 0 ? totalHours / workingDays : 0;

  const COMPLETION_TARGET = 28;
  const ptsPct = (totalPoints / COMPLETION_TARGET) * 100;

  const currentWeekLabel = 'Week of Apr 20 – Apr 26';

  const fallbackExceptions: Array<{ type: ScheduleExceptionType; dates: string; time: string | null; notes: string }> = [
    { type: 'pto', dates: 'Apr 27 – 29', time: null, notes: 'Family trip' },
    { type: 'modified_hours', dates: 'May 5', time: '08:00 – 12:00', notes: 'Afternoon training' },
  ];

  const stateExceptions = state.scheduleExceptions;
  const hasStateExceptions = stateExceptions.length > 0;

  return (
    <div className={`max-w-5xl mx-auto ${isMobile ? 'p-3' : 'p-6'}`}>
      {/* Back link */}
      <Link to="/schedule" className="text-sm text-blue-600 hover:underline">
        ← Back to My Schedule
      </Link>

      <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-semibold text-gray-900 mt-3`}>
        Clinician Profile — Weekly Schedule
      </h1>
      <p className="text-sm text-gray-500 mt-1">
        View and edit your availability, working hours, and productivity targets.
      </p>

      {/* Summary cards — 4 cols on desktop, 2 cols on mobile */}
      <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-4'} gap-3 mt-6`}>
        <SummaryCard
          label="Total Points This Week"
          value={`${totalPoints} / ${COMPLETION_TARGET}`}
          sub="vs. completion expectation"
          progress={{ pct: ptsPct, green: totalPoints >= COMPLETION_TARGET }}
        />
        <SummaryCard
          label="Total Working Hours"
          value={`${totalHours.toFixed(1)} hrs`}
          sub="Across all working days"
        />
        <SummaryCard
          label="Working Days"
          value={`${workingDays} / 7`}
          sub="Days scheduled"
        />
        <SummaryCard
          label="Daily Avg Hours"
          value={`${dailyAvgHours.toFixed(1)} hrs`}
          sub="Per working day"
        />
      </div>

      {/* Week selector — inline on desktop, stacked on mobile */}
      {isMobile ? (
        <div className="mt-6 space-y-2">
          <span className="text-sm font-medium text-gray-700 block text-center">{currentWeekLabel}</span>
          <div className="flex items-center justify-center gap-3">
            <button
              className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100"
              title="Previous week"
            >
              ‹
            </button>
            <button
              className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100"
              title="Next week"
            >
              ›
            </button>
            <a
              href="#"
              title="Calendar view coming in V2"
              className="text-xs text-blue-500 hover:underline"
            >
              Jump to calendar
            </a>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 mt-6">
          <button
            className="w-7 h-7 border border-gray-200 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100"
            title="Previous week"
          >
            ‹
          </button>
          <span className="text-sm font-medium text-gray-700">{currentWeekLabel}</span>
          <button
            className="w-7 h-7 border border-gray-200 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100"
            title="Next week"
          >
            ›
          </button>
          <a
            href="#"
            title="Calendar view coming in V2"
            className="ml-2 text-xs text-blue-500 hover:underline"
          >
            Jump to calendar view
          </a>
        </div>
      )}

      {/* Weekly schedule editor card */}
      <div className={`bg-white border border-gray-200 rounded-2xl mt-4 ${isMobile ? 'p-3' : 'p-5'}`}>
        <h2 className="text-sm font-semibold text-gray-900 mb-1">Weekly Schedule (current week)</h2>
        <p className="text-xs text-gray-400 mb-4">
          Editing updates your standing schedule. Per-week overrides (PRD §7.1.1) and full calendar
          view (§7.1.2) are deferred to a later phase.
        </p>
        <WeeklyScheduleEditor showDailyTarget={true} />
      </div>

      {/* Exceptions */}
      <div className={`bg-white border border-gray-200 rounded-2xl mt-5 ${isMobile ? 'p-3' : 'p-5'}`}>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Exceptions for this week</h2>
        <div className="space-y-2">
          {hasStateExceptions
            ? stateExceptions.map(ex => (
                isMobile ? (
                  /* Mobile: stacked card layout */
                  <div
                    key={ex.id}
                    className="border border-gray-100 rounded-xl px-3 py-3 text-sm space-y-2"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <ExceptionPill type={ex.type} />
                      <span className="text-gray-700 font-medium">
                        {ex.endDate && ex.endDate !== ex.startDate
                          ? `${ex.startDate} – ${ex.endDate}`
                          : ex.startDate}
                      </span>
                    </div>
                    {ex.startTime && ex.endTime && (
                      <p className="text-gray-500 text-xs">{ex.startTime} – {ex.endTime}</p>
                    )}
                    {ex.description && (
                      <p className="text-gray-500 text-xs">{ex.description}</p>
                    )}
                    {ex.notes && (
                      <p className="text-gray-400 text-xs">{ex.notes}</p>
                    )}
                    <div className="flex items-center gap-3 pt-1 border-t border-gray-100">
                      <button className="text-xs text-blue-500 hover:underline">Edit</button>
                      <button className="text-xs text-red-400 hover:underline">Delete</button>
                    </div>
                  </div>
                ) : (
                  /* Desktop: horizontal flex layout */
                  <div
                    key={ex.id}
                    className="flex items-center gap-3 border border-gray-100 rounded-xl px-4 py-3 text-sm"
                  >
                    <ExceptionPill type={ex.type} />
                    <span className="text-gray-700 font-medium">
                      {ex.endDate && ex.endDate !== ex.startDate
                        ? `${ex.startDate} – ${ex.endDate}`
                        : ex.startDate}
                    </span>
                    {ex.startTime && ex.endTime && (
                      <span className="text-gray-500 text-xs">· {ex.startTime} – {ex.endTime}</span>
                    )}
                    {ex.description && (
                      <span className="text-gray-500 text-xs truncate max-w-[160px]">· {ex.description}</span>
                    )}
                    {ex.notes && (
                      <span className="text-gray-400 text-xs truncate max-w-[120px]">· {ex.notes}</span>
                    )}
                    <div className="ml-auto flex items-center gap-3">
                      <button className="text-xs text-blue-500 hover:underline">Edit</button>
                      <button className="text-xs text-red-400 hover:underline">Delete</button>
                    </div>
                  </div>
                )
              ))
            : fallbackExceptions.map((ex, i) => (
                isMobile ? (
                  /* Mobile: stacked card layout */
                  <div
                    key={i}
                    className="border border-gray-100 rounded-xl px-3 py-3 text-sm space-y-2"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <ExceptionPill type={ex.type} />
                      <span className="text-gray-700 font-medium">{ex.dates}</span>
                    </div>
                    {ex.time && (
                      <p className="text-gray-500 text-xs">{ex.time}</p>
                    )}
                    <p className="text-gray-400 text-xs">{ex.notes}</p>
                    <div className="flex items-center gap-3 pt-1 border-t border-gray-100">
                      <button className="text-xs text-blue-500 hover:underline">Edit</button>
                      <button className="text-xs text-red-400 hover:underline">Delete</button>
                    </div>
                  </div>
                ) : (
                  /* Desktop: horizontal flex layout */
                  <div
                    key={i}
                    className="flex items-center gap-3 border border-gray-100 rounded-xl px-4 py-3 text-sm"
                  >
                    <ExceptionPill type={ex.type} />
                    <span className="text-gray-700 font-medium">{ex.dates}</span>
                    {ex.time && (
                      <span className="text-gray-500 text-xs">· {ex.time}</span>
                    )}
                    <span className="text-gray-400 text-xs">· {ex.notes}</span>
                    <div className="ml-auto flex items-center gap-3">
                      <button className="text-xs text-blue-500 hover:underline">Edit</button>
                      <button className="text-xs text-red-400 hover:underline">Delete</button>
                    </div>
                  </div>
                )
              ))}
        </div>

        <button
          className={`mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium border border-blue-200 rounded-lg px-4 py-2 hover:bg-blue-50 ${isMobile ? 'w-full' : ''}`}
          onClick={() => setAddExceptionOpen(true)}
        >
          + Add Exception
        </button>
      </div>

      <AddToScheduleDialog open={addExceptionOpen} onOpenChange={setAddExceptionOpen} />
    </div>
  );
}
