import { useSchedule } from '@/state/scheduleStore';

export function VisitsThatNeedDocsSection() {
  const { state } = useSchedule();
  const docs = state.todayVisits.filter(v => v.state === 'completed_no_docs');
  return (
    <>
      {docs.map(v => (
        <div key={v.id} className="bg-white border border-gray-200 rounded-xl p-3 flex justify-between items-center">
          <div>
            <h4 className="text-sm font-semibold text-gray-900">{v.patient.name}</h4>
            <p className="text-xs text-gray-500 mt-0.5">{v.serviceCode} · Completed</p>
          </div>
          <button className="text-sm text-blue-600 hover:underline font-medium whitespace-nowrap">Complete Documentation →</button>
        </div>
      ))}
    </>
  );
}
