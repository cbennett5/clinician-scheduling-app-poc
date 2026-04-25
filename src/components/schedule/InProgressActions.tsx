import { useSchedule } from '@/state/scheduleStore';

export function InProgressActions({
  visitId, unattestedCount, compact = false,
}: { visitId: string; unattestedCount: number; compact?: boolean }) {
  const { dispatch } = useSchedule();
  const blockedFromComplete = unattestedCount > 0;

  const completeWithDocsPending = () => {
    dispatch({ type: 'COMPLETE_VISIT', visitId });
  };
  const completeWithDocsDone = () => {
    if (blockedFromComplete) return;
    dispatch({ type: 'COMPLETE_VISIT', visitId });
    dispatch({ type: 'CLOSE_OUT_VISIT', visitId });
  };

  const blockedReason = `Attest ${unattestedCount} required action${unattestedCount !== 1 ? 's' : ''} first to mark docs complete`;

  return (
    <div className={`flex items-center gap-1.5 ${compact ? 'flex-1' : ''}`}>
      <button
        onClick={completeWithDocsPending}
        className={`border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap ${compact ? 'flex-1' : ''}`}
        title="End the visit but keep documentation pending"
      >
        {compact ? 'Docs pending' : 'Complete · docs pending'}
      </button>
      <button
        onClick={completeWithDocsDone}
        disabled={blockedFromComplete}
        title={blockedFromComplete ? blockedReason : 'End the visit and mark documentation complete'}
        className={`bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap ${compact ? 'flex-1' : ''}`}
      >
        {compact ? 'Docs done' : 'Complete · docs done'}
      </button>
    </div>
  );
}
