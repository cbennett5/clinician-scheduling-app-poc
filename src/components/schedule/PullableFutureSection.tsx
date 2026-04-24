import { useSchedule } from '@/state/scheduleStore';
import { MapPin, Phone } from 'lucide-react';
import { phoneHref, addressHref } from '@/lib/contactHref';

export function PullableFutureSection() {
  const { state, dispatch } = useSchedule();
  return (
    <>
      {state.pullableFutureVisits.map(v => (
        <div key={v.id} className="bg-white border border-gray-200 rounded-xl p-3">
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-gray-900">{v.patient.name}</h4>
              <p className="text-xs text-gray-500 mt-0.5">Scheduled: {v.isPullableFromDate}</p>
              <div className="text-xs text-gray-600 mt-1 space-y-0.5">
                <a href={addressHref(v.patient.address)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-blue-600 hover:underline">
                  <MapPin className="w-3 h-3" /> {v.patient.address}
                </a>
                <a href={phoneHref(v.patient.phone)} className="flex items-center gap-1.5 hover:text-blue-600 hover:underline">
                  <Phone className="w-3 h-3" /> {v.patient.phone}
                </a>
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2 py-0.5 rounded">{v.serviceCode}</span>
                <span className="text-xs text-gray-500">{v.durationMinutes} min</span>
              </div>
            </div>
            <button
              onClick={() => dispatch({ type: 'PULL_TO_TODAY', visitId: v.id })}
              className="text-sm bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 py-1.5 rounded-lg whitespace-nowrap"
            >Pull to Today</button>
          </div>
        </div>
      ))}
    </>
  );
}
