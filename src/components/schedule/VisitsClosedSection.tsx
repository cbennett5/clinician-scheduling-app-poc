import { useSchedule } from '@/state/scheduleStore';
import { CheckCircle2 } from 'lucide-react';

export function VisitsClosedSection() {
  const { state } = useSchedule();
  const closed = state.todayVisits.filter(v => v.state === 'completed');
  return (
    <>
      {closed.map(v => (
        <div key={v.id} className="bg-white border border-gray-200 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <div>
              <span className="text-sm font-medium text-gray-900">{v.patient.name}</span>
              <span className="ml-2 bg-gray-100 text-gray-700 text-xs font-medium px-2 py-0.5 rounded">{v.serviceCode}</span>
            </div>
          </div>
          <a href="#" className="text-sm text-blue-600 hover:underline">View visit →</a>
        </div>
      ))}
    </>
  );
}
