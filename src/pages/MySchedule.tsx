import { useEffect } from 'react';
import { PageHeader } from '@/components/schedule/PageHeader';
import { SectionCard } from '@/components/schedule/SectionCard';
import { VisitCard } from '@/components/schedule/VisitCard';
import { UnconfirmedSection } from '@/components/schedule/UnconfirmedSection';
import { NeedsAttentionSection } from '@/components/schedule/NeedsAttentionSection';
import { PullableFutureSection } from '@/components/schedule/PullableFutureSection';
import { VisitsThatNeedDocsSection } from '@/components/schedule/VisitsThatNeedDocsSection';
import { VisitsClosedSection } from '@/components/schedule/VisitsClosedSection';
import { MissedVisitsSection } from '@/components/schedule/MissedVisitsSection';
import { DeclinedRescheduledSection } from '@/components/schedule/DeclinedRescheduledSection';
import { DriveTimeChip } from '@/components/schedule/DriveTimeChip';
import { RightHandPanel } from '@/components/schedule/RightHandPanel';
import { StartMyDayBanner } from '@/components/schedule/StartMyDayBanner';
import { DidntEndYesterdayBanner } from '@/components/schedule/DidntEndYesterdayBanner';
import { mockDriveTime } from '@/lib/driveTime';
import { DayTotalsCard } from '@/components/schedule/DayTotalsCard';
import { AlertTriangle, Clock, CheckCircle, ArrowLeftToLine, FileText, CheckSquare, XCircle, Archive } from 'lucide-react';
import { useSchedule } from '@/state/scheduleStore';
import { useIsMobile } from '@/viewport/ViewportContext';

export default function MySchedule() {
  const { state, dispatch } = useSchedule();

  // Clear the reorder flash from a stable location so the timeout always fires,
  // even if the reordered card unmounts before the 700 ms elapses.
  useEffect(() => {
    if (!state.recentlyReorderedVisitId) return;
    const t = setTimeout(() => dispatch({ type: 'CLEAR_RECENTLY_REORDERED' }), 700);
    return () => clearTimeout(t);
  }, [state.recentlyReorderedVisitId, dispatch]);
  const isMobile = useIsMobile();
  // Confirmed Schedule shows only "in-flight" visits — once a visit hits completed_no_docs
  // or completed, it leaves the timeline and only appears in its downstream section.
  const confirmed = state.todayVisits.filter(
    v => v.state !== 'completed' && v.state !== 'completed_no_docs' && v.state !== 'missed' && v.state !== 'canceled'
  );
  const closed = state.todayVisits.filter(v => v.state === 'completed');
  const needsDocs = state.todayVisits.filter(v => v.state === 'completed_no_docs');
  const missed = state.todayVisits.filter(v => v.state === 'missed');

  return (
    <div className="flex h-full">
      <div className="flex-1 overflow-auto">
        <div className={`max-w-4xl mx-auto ${isMobile ? 'p-3' : 'p-6'}`}>
          <PageHeader />
          <DidntEndYesterdayBanner />
          <StartMyDayBanner />
          {(state.needsAttentionVisits.length > 0 || state.qaRejectionVisits.length > 0) && (
            <SectionCard
              title="Needs Your Attention"
              subtitle={`${state.needsAttentionVisits.length} overdue · ${state.qaRejectionVisits.length} QA rejections`}
              tint="red"
              icon={<AlertTriangle className="w-5 h-5" />}
            >
              <NeedsAttentionSection />
            </SectionCard>
          )}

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

          {state.pullableFutureVisits.length > 0 && (
            <SectionCard
              title="Future appointments that could be pulled to this day"
              count={state.pullableFutureVisits.length}
              tint="blue"
              icon={<ArrowLeftToLine className="w-5 h-5" />}
            >
              <PullableFutureSection />
            </SectionCard>
          )}

          {needsDocs.length > 0 && (
            <SectionCard
              title="Visits That Need Documentation"
              count={needsDocs.length}
              tint="yellow"
              icon={<FileText className="w-5 h-5" />}
            >
              <VisitsThatNeedDocsSection />
            </SectionCard>
          )}

          {closed.length > 0 && (
            <SectionCard
              title="Documentation Complete"
              count={closed.length}
              tint="green"
              icon={<CheckSquare className="w-5 h-5" />}
            >
              <VisitsClosedSection />
            </SectionCard>
          )}

          {missed.length > 0 && (
            <SectionCard
              title="Missed Visits"
              count={missed.length}
              tint="red"
              icon={<XCircle className="w-5 h-5" />}
            >
              <MissedVisitsSection />
            </SectionCard>
          )}

          <DayTotalsCard />

          {state.declinedRescheduledVisits.length > 0 && (
            <div className="mt-4">
              <SectionCard
                title="Declined & Rescheduled (sent back to scheduler)"
                count={state.declinedRescheduledVisits.length}
                tint="neutral"
                icon={<Archive className="w-5 h-5" />}
                defaultOpen={false}
              >
                <DeclinedRescheduledSection />
              </SectionCard>
            </div>
          )}
        </div>
      </div>
      {!isMobile && <RightHandPanel />}
    </div>
  );
}
