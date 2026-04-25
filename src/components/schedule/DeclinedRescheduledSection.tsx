import { useSchedule } from '@/state/scheduleStore';
import { ArrowRightCircle, XCircle } from 'lucide-react';
import { TerminalVisitRow } from './TerminalVisitRow';

export function DeclinedRescheduledSection() {
  const { state } = useSchedule();
  if (state.declinedRescheduledVisits.length === 0) return null;

  return (
    <>
      {state.declinedRescheduledVisits.map(v => {
        const isReschedule = !!v.rescheduleReason;
        const Icon = isReschedule ? ArrowRightCircle : XCircle;
        const iconColor = isReschedule ? 'text-amber-500' : 'text-rose-500';
        const reason = v.rescheduleReason ?? v.declineReason;
        const notes = v.rescheduleNotes ?? v.declineNotes;

        return (
          <TerminalVisitRow
            key={v.id}
            visit={v}
            icon={<Icon className={`w-4 h-4 ${iconColor}`} />}
            badge={
              <span className={`text-[10px] uppercase tracking-wide font-bold px-1.5 py-0.5 rounded ${
                isReschedule ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
              }`}>{isReschedule ? 'Reschedule requested' : 'Declined'}</span>
            }
          >
            {reason && (
              <p className="text-xs text-gray-700 mt-1">
                <span className="text-gray-500">Reason:</span> {reason}
              </p>
            )}
            {notes && (
              <p className="text-xs text-gray-600 mt-0.5 italic">"{notes}"</p>
            )}
          </TerminalVisitRow>
        );
      })}
    </>
  );
}
