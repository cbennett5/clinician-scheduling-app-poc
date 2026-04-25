import { useSchedule } from '@/state/scheduleStore';
import { ArrowRightCircle, XCircle } from 'lucide-react';

export function DeclinedRescheduledSection() {
  const { state } = useSchedule();
  if (state.declinedRescheduledVisits.length === 0) return null;

  return (
    <>
      {state.declinedRescheduledVisits.map(v => {
        const isReschedule = !!v.rescheduleReason;
        const Icon = isReschedule ? ArrowRightCircle : XCircle;
        const iconColor = isReschedule ? 'text-amber-500' : 'text-rose-500';
        const label = isReschedule ? 'Reschedule requested' : 'Declined';
        const reason = v.rescheduleReason ?? v.declineReason;
        const notes = v.rescheduleNotes ?? v.declineNotes;

        return (
          <div key={v.id} className="bg-white border border-gray-200 rounded-xl p-3">
            <div className="flex items-start gap-3">
              <Icon className={`w-4 h-4 ${iconColor} shrink-0 mt-0.5`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="text-sm font-semibold text-gray-900">{v.patient.name}</h4>
                  <span className={`text-[10px] uppercase tracking-wide font-bold px-1.5 py-0.5 rounded ${
                    isReschedule ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                  }`}>{label}</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{v.serviceCode} · {v.durationMinutes} min</p>
                {reason && (
                  <p className="text-xs text-gray-700 mt-1">
                    <span className="text-gray-500">Reason:</span> {reason}
                  </p>
                )}
                {notes && (
                  <p className="text-xs text-gray-600 mt-0.5 italic">"{notes}"</p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
