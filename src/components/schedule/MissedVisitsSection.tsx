import { useSchedule } from '@/state/scheduleStore';
import { formatTimeOfDay } from '@/lib/formatTime';
import { XCircle } from 'lucide-react';

export function MissedVisitsSection() {
  const { state } = useSchedule();
  const missed = state.todayVisits.filter(v => v.state === 'missed');
  if (missed.length === 0) return null;

  return (
    <>
      {missed.map(v => (
        <div key={v.id} className="bg-white border border-gray-200 rounded-xl p-3">
          <div className="flex items-start gap-3">
            <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-gray-900">{v.patient.name}</h4>
              <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                {formatTimeOfDay(v.startTime)} · {v.serviceCode}
              </p>
              {v.missedReason && (
                <p className="text-xs text-gray-700 mt-1">
                  <span className="text-gray-500">Reason:</span> {v.missedReason}
                </p>
              )}
              {v.missedNotes && (
                <p className="text-xs text-gray-600 mt-0.5 italic">"{v.missedNotes}"</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
