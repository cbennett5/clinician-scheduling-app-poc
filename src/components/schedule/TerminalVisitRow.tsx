import type { Visit } from '@/data/types';
import type { ReactNode } from 'react';
import { formatTimeOfDay } from '@/lib/formatTime';

interface Props {
  visit: Visit;
  /** Icon shown to the left of the patient name. */
  icon: ReactNode;
  /** Optional small badge shown after the patient name (e.g., "Declined", "Rescheduled"). */
  badge?: ReactNode;
  /** Optional CTA button shown on the right (e.g., "View visit →"). */
  cta?: ReactNode;
  /** Optional secondary line of details below the time row (reason, notes, etc.). */
  children?: ReactNode;
}

/**
 * Shared layout for terminal-state visit rows: VisitsClosedSection (Documentation Complete),
 * MissedVisitsSection, and DeclinedRescheduledSection. DRY for the common card chrome —
 * each consumer passes its own icon, badge, CTA, and detail content.
 */
export function TerminalVisitRow({ visit, icon, badge, cta, children }: Props) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3">
      <div className="flex items-start gap-3">
        <span className="shrink-0 mt-0.5">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h4 className="text-sm font-semibold text-gray-900">{visit.patient.name}</h4>
            {badge}
          </div>
          <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
            {visit.startTime ? `${formatTimeOfDay(visit.startTime)} · ` : ''}
            {visit.serviceCode} · {visit.durationMinutes} min
          </p>
          {children}
        </div>
        {cta && <div className="shrink-0">{cta}</div>}
      </div>
    </div>
  );
}
