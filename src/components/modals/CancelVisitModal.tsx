import { ReasonModal } from './ReasonModal';
import { CANCEL_REASONS } from '@/data/cancelReasons';
import { useSchedule } from '@/state/scheduleStore';

export function CancelVisitModal({ open, onOpenChange, visitId }: { open: boolean; onOpenChange: (b: boolean) => void; visitId: string }) {
  const { dispatch } = useSchedule();
  return (
    <ReasonModal
      open={open} onOpenChange={onOpenChange}
      title="Cancel this visit"
      subtitle="Remove this visit from your schedule. The reason will be recorded and synced to HCHB."
      submitLabel="Mark Visit Canceled"
      submitClass="bg-red-600 hover:bg-red-700"
      groups={CANCEL_REASONS}
      onSubmit={(reason, notes) => dispatch({ type: 'CANCEL_VISIT', visitId, reason, notes })}
    />
  );
}
