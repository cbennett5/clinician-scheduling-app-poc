import { useSchedule } from '@/state/scheduleStore';
import { TimeAssignmentModal } from './TimeAssignmentModal';
import { MileageModal } from './MileageModal';
import { MarkMissedModal } from './MarkMissedModal';
import { CancelVisitModal } from './CancelVisitModal';
import { ChartingHandoffModal } from './ChartingHandoffModal';

/** Looks up a visit by id across all visit collections in state. */
function useVisitById(visitId: string | undefined) {
  const { state } = useSchedule();
  if (!visitId) return undefined;
  for (const visits of Object.values(state.visitsByDate)) {
    const found = visits.find(v => v.id === visitId);
    if (found) return found;
  }
  for (const list of [state.unconfirmedVisits, state.pullableFutureVisits, state.needsAttentionVisits, state.qaRejectionVisits]) {
    const found = list.find(v => v.id === visitId);
    if (found) return found;
  }
  return undefined;
}

/**
 * Single page-level mount for all per-visit modals.
 * Mount once at AppInner level. Reads openVisitModal from store and renders
 * the appropriate modal; dispatches CLOSE_VISIT_MODAL when it closes.
 */
export function VisitModalsHost() {
  const { state, dispatch } = useSchedule();
  const modal = state.openVisitModal;
  const visit = useVisitById(modal?.visitId);

  const close = () => dispatch({ type: 'CLOSE_VISIT_MODAL' });

  if (!modal) return null;

  if (modal.type === 'time') {
    // TimeAssignmentModal needs the full visit object
    if (!visit) return null;
    return <TimeAssignmentModal open onOpenChange={open => { if (!open) close(); }} visit={visit} />;
  }

  if (modal.type === 'mileage') {
    return <MileageModal open onOpenChange={open => { if (!open) close(); }} visitId={modal.visitId} />;
  }

  if (modal.type === 'missed') {
    return <MarkMissedModal open onOpenChange={open => { if (!open) close(); }} visitId={modal.visitId} />;
  }

  if (modal.type === 'cancel') {
    return <CancelVisitModal open onOpenChange={open => { if (!open) close(); }} visitId={modal.visitId} />;
  }

  if (modal.type === 'open-visit') {
    return <ChartingHandoffModal open onOpenChange={open => { if (!open) close(); }} flow="open-visit" />;
  }

  if (modal.type === 'view-docs') {
    return <ChartingHandoffModal open onOpenChange={open => { if (!open) close(); }} flow="complete-docs" />;
  }

  return null;
}
