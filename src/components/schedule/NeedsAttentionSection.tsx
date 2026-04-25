import { useState } from 'react';
import { useSchedule } from '@/state/scheduleStore';
import { useIsMobile } from '@/viewport/ViewportContext';
import { ChartingHandoffModal } from '@/components/modals/ChartingHandoffModal';

export function NeedsAttentionSection() {
  const { state, dispatch } = useSchedule();
  const isMobile = useIsMobile();
  const [completeDocsOpenFor, setCompleteDocsOpenFor] = useState<string | null>(null);
  const [qaReviewOpenFor, setQaReviewOpenFor] = useState<string | null>(null);

  return (
    <>
      {state.needsAttentionVisits.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Overdue Documentation</p>
          {state.needsAttentionVisits.map(v => (
            <div key={v.id} className="bg-white border border-gray-200 rounded-xl p-3">
              <div className={isMobile ? 'space-y-2' : 'flex justify-between items-start gap-3'}>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-gray-900">{v.patient.name}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {v.startTime ? new Date(v.startTime).toLocaleDateString() : ''} · {v.serviceCode} · {v.overdueDays} day{v.overdueDays !== 1 ? 's' : ''} overdue
                  </p>
                  <div className={`mt-2 ${isMobile ? 'w-full' : 'w-48'} h-1.5 bg-gray-100 rounded-full overflow-hidden`}>
                    <div className="h-full bg-yellow-500" style={{ width: `${v.documentationProgress ?? 0}%` }} />
                  </div>
                </div>
                <button
                  onClick={() => setCompleteDocsOpenFor(v.id)}
                  className={`text-sm text-blue-600 hover:underline font-medium whitespace-nowrap ${isMobile ? 'self-start mt-1' : ''}`}
                >
                  {isMobile ? 'Complete →' : 'Complete Documentation →'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {state.qaRejectionVisits.length > 0 && (
        <div className="space-y-2 mt-4">
          <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">QA Rejections</p>
          {state.qaRejectionVisits.map(v => (
            <div key={v.id} className="bg-white border border-gray-200 rounded-xl p-3">
              <div className={isMobile ? 'space-y-2' : 'flex justify-between items-start gap-3'}>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-gray-900">{v.patient.name}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {v.qaRejection?.visitType} · Returned by {v.qaRejection?.reviewer}
                  </p>
                  <p className="text-sm text-gray-700 mt-1 italic">"{v.qaRejection?.reason}"</p>
                </div>
                <button
                  onClick={() => setQaReviewOpenFor(v.id)}
                  className={`text-sm text-blue-600 hover:underline font-medium whitespace-nowrap ${isMobile ? 'self-start' : ''}`}
                >
                  {isMobile ? 'Review →' : 'Review & Fix →'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <ChartingHandoffModal
        open={!!completeDocsOpenFor}
        onOpenChange={(o) => { if (!o) setCompleteDocsOpenFor(null); }}
        flow="complete-docs"
        onResolve={completeDocsOpenFor ? () => dispatch({ type: 'RESOLVE_NEEDS_ATTENTION', visitId: completeDocsOpenFor }) : undefined}
      />
      <ChartingHandoffModal
        open={!!qaReviewOpenFor}
        onOpenChange={(o) => { if (!o) setQaReviewOpenFor(null); }}
        flow="qa-review"
        onResolve={qaReviewOpenFor ? () => dispatch({ type: 'RESOLVE_QA_REJECTION', visitId: qaReviewOpenFor }) : undefined}
      />
    </>
  );
}
