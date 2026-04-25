import { useSchedule } from '@/state/scheduleStore';
import { XCircle } from 'lucide-react';
import { TerminalVisitRow } from './TerminalVisitRow';

export function MissedVisitsSection() {
  const { state } = useSchedule();
  const missed = state.todayVisits.filter(v => v.state === 'missed');
  if (missed.length === 0) return null;

  return (
    <>
      {missed.map(v => (
        <TerminalVisitRow
          key={v.id}
          visit={v}
          icon={<XCircle className="w-4 h-4 text-rose-500" />}
        >
          {v.missedReason && (
            <p className="text-xs text-gray-700 mt-1">
              <span className="text-gray-500">Reason:</span> {v.missedReason}
            </p>
          )}
          {v.missedNotes && (
            <p className="text-xs text-gray-600 mt-0.5 italic">"{v.missedNotes}"</p>
          )}
        </TerminalVisitRow>
      ))}
    </>
  );
}
