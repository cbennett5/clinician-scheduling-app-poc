import { useState } from 'react';
import { useSchedule } from '@/state/scheduleStore';
import type { Visit } from '@/data/types';
import { useIsMobile } from '@/viewport/ViewportContext';
import { ChartingHandoffModal } from '@/components/modals/ChartingHandoffModal';



// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function relativeTime(isoTime?: string): string {
  if (!isoTime) return 'Completed just now';
  const then = new Date(isoTime).getTime();
  const now = Date.now();
  const diffMs = now - then;
  if (diffMs <= 0) return 'Completed just now';
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return 'Completed just now';
  if (diffMin < 60) return `Completed ${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Completed ${diffH}h ago`;
  const diffD = Math.floor(diffH / 24);
  return `Completed ${diffD}d ago`;
}

// ---------------------------------------------------------------------------
// Row component
// ---------------------------------------------------------------------------

function DocsRow({ visit }: { visit: Visit }) {
  const { dispatch } = useSchedule();
  const isMobile = useIsMobile();
  const [handoffOpen, setHandoffOpen] = useState(false);
  const progress = visit.documentationProgress ?? 0;
  const unattestedCount = visit.buddyCodes.filter(b => !b.attested).length;
  const completedAt = relativeTime(visit.endTime);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 space-y-2">
      {/* Row 1: patient name, service code, CTA */}
      <div className={isMobile ? 'space-y-2' : 'flex justify-between items-center gap-3'}>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900">{visit.patient.name}</h4>
          <p className="text-xs text-gray-500 mt-0.5">{visit.serviceCode}</p>
        </div>
        <button
          onClick={() => setHandoffOpen(true)}
          className={`text-sm text-blue-600 hover:underline font-medium whitespace-nowrap ${isMobile ? 'self-start' : ''}`}
        >
          {isMobile ? 'Complete →' : 'Complete Documentation →'}
        </button>
      </div>
      <ChartingHandoffModal
        open={handoffOpen}
        onOpenChange={setHandoffOpen}
        flow="complete-docs"
        onResolve={() => dispatch({ type: 'CLOSE_OUT_VISIT', visitId: visit.id })}
      />

      {/* Row 2: progress bar + timestamp + unattested warning */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Progress bar */}
        <div className="flex items-center gap-2">
          <div className="w-48 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-yellow-400 rounded-full transition-all"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
          <span className="text-xs text-gray-500 tabular-nums">{progress}%</span>
        </div>

        {/* Timestamp */}
        <span className="text-xs text-gray-400">{completedAt}</span>

        {/* Unattested warning */}
        {unattestedCount > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-0.5">
            <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            {unattestedCount} required action{unattestedCount !== 1 ? 's' : ''} not attested
          </span>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section
// ---------------------------------------------------------------------------

export function VisitsThatNeedDocsSection() {
  const { state } = useSchedule();
  const docs = state.todayVisits.filter(v => v.state === 'completed_no_docs');
  return (
    <>
      {docs.map(v => (
        <DocsRow key={v.id} visit={v} />
      ))}
    </>
  );
}
