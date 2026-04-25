import { useSchedule } from '@/state/scheduleStore';
import { CheckCircle2 } from 'lucide-react';
import { TerminalVisitRow } from './TerminalVisitRow';

export function VisitsClosedSection() {
  const { state } = useSchedule();
  const closed = state.todayVisits.filter(v => v.state === 'completed');
  return (
    <>
      {closed.map(v => (
        <TerminalVisitRow
          key={v.id}
          visit={v}
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          cta={
            <a href="#" className="text-sm text-blue-600 hover:underline whitespace-nowrap">View visit →</a>
          }
        />
      ))}
    </>
  );
}
