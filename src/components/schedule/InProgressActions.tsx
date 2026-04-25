import { useState } from 'react';
import { useSchedule } from '@/state/scheduleStore';
import type { BuddyCode } from '@/data/types';
import { IncompleteActionsModal } from '@/components/modals/IncompleteActionsModal';

export function InProgressActions({
  visitId, codes, compact = false,
}: { visitId: string; codes: BuddyCode[]; compact?: boolean }) {
  const { dispatch } = useSchedule();
  const unattestedCount = codes.filter(c => !c.attested).length;
  const [incompleteModalOpen, setIncompleteModalOpen] = useState(false);
  // Track which path triggered the modal so we can dispatch the right action when the user finishes
  const [pendingDocsDone, setPendingDocsDone] = useState(false);

  const completeWithDocsPending = () => {
    if (unattestedCount > 0) {
      setPendingDocsDone(false);
      setIncompleteModalOpen(true);
      return;
    }
    dispatch({ type: 'COMPLETE_VISIT', visitId });
  };
  const completeWithDocsDone = () => {
    if (unattestedCount > 0) {
      setPendingDocsDone(true);
      setIncompleteModalOpen(true);
      return;
    }
    dispatch({ type: 'COMPLETE_VISIT', visitId });
    dispatch({ type: 'CLOSE_OUT_VISIT', visitId });
  };

  const onAllDone = () => {
    dispatch({ type: 'COMPLETE_VISIT', visitId });
    if (pendingDocsDone) dispatch({ type: 'CLOSE_OUT_VISIT', visitId });
  };

  return (
    <>
      <div className={`flex items-center gap-1.5 ${compact ? 'flex-1' : ''}`}>
        <button
          onClick={completeWithDocsPending}
          className={`border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap ${compact ? 'flex-1' : ''}`}
          title={unattestedCount > 0 ? `${unattestedCount} required action${unattestedCount !== 1 ? 's' : ''} still pending — opens checklist` : 'End the visit but keep documentation pending'}
        >
          {compact ? 'Docs pending' : 'Complete · docs pending'}
        </button>
        <button
          onClick={completeWithDocsDone}
          title={unattestedCount > 0 ? `${unattestedCount} required action${unattestedCount !== 1 ? 's' : ''} still pending — opens checklist` : 'End the visit and mark documentation complete'}
          className={`bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap ${compact ? 'flex-1' : ''}`}
        >
          {compact ? 'Docs done' : 'Complete · docs done'}
        </button>
      </div>
      <IncompleteActionsModal
        open={incompleteModalOpen}
        onOpenChange={setIncompleteModalOpen}
        visitId={visitId}
        codes={codes}
        onAllDone={onAllDone}
      />
    </>
  );
}
