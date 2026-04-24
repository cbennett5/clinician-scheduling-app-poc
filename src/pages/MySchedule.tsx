import { PageHeader } from '@/components/schedule/PageHeader';
import { SectionCard } from '@/components/schedule/SectionCard';
import { VisitCard } from '@/components/schedule/VisitCard';
import { UnconfirmedSection } from '@/components/schedule/UnconfirmedSection';
import { DriveTimeChip } from '@/components/schedule/DriveTimeChip';
import { RightHandPanel } from '@/components/schedule/RightHandPanel';
import { mockDriveTime } from '@/lib/driveTime';
import { AlertTriangle, Clock, CheckCircle, Calendar, FileText, CheckSquare } from 'lucide-react';
import { useSchedule } from '@/state/scheduleStore';

export default function MySchedule() {
  const { state } = useSchedule();
  const confirmed = state.todayVisits;
  const closed = confirmed.filter(v => v.state === 'completed');
  const needsDocs = confirmed.filter(v => v.state === 'completed_no_docs');

  return (
    <div className="flex h-full">
      <div className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto p-6">
          <PageHeader />
          <SectionCard
            title="Needs Your Attention"
            subtitle={`${state.needsAttentionVisits.length} overdue · ${state.qaRejectionVisits.length} QA rejections`}
            tint="red"
            icon={<AlertTriangle className="w-5 h-5" />}
          >
            <div className="text-sm text-gray-600">Items will render here in the next task.</div>
          </SectionCard>

          {state.unconfirmedVisits.length > 0 && (
            <SectionCard
              title="Unconfirmed Appointments Need Review"
              count={state.unconfirmedVisits.length}
              tint="amber"
              icon={<Clock className="w-5 h-5" />}
            >
              <UnconfirmedSection />
            </SectionCard>
          )}

          <SectionCard
            title="Confirmed Schedule"
            count={confirmed.length}
            tint="neutral"
            icon={<CheckCircle className="w-5 h-5" />}
          >
            {confirmed.map((v, i) => (
              <div key={v.id}>
                <VisitCard visit={v} />
                {i < confirmed.length - 1 && (() => {
                  const dt = mockDriveTime(v, confirmed[i + 1]);
                  return <DriveTimeChip minutes={dt.minutes} miles={dt.miles} />;
                })()}
              </div>
            ))}
          </SectionCard>

          <SectionCard
            title="Pullable Future Appointments"
            count={state.pullableFutureVisits.length}
            tint="blue"
            icon={<Calendar className="w-5 h-5" />}
          >
            <div className="text-sm text-gray-600">{state.pullableFutureVisits.length} potential visits.</div>
          </SectionCard>

          <SectionCard
            title="Visits That Need Documentation"
            count={needsDocs.length}
            tint="yellow"
            icon={<FileText className="w-5 h-5" />}
          >
            <div className="text-sm text-gray-600">{needsDocs.length} visits awaiting documentation.</div>
          </SectionCard>

          <SectionCard
            title="Visits Closed"
            count={closed.length}
            tint="green"
            icon={<CheckSquare className="w-5 h-5" />}
          >
            <div className="text-sm text-gray-600">{closed.length} visits closed.</div>
          </SectionCard>
        </div>
      </div>
      <RightHandPanel />
    </div>
  );
}
