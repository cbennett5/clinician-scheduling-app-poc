import { ReasonModal } from './ReasonModal';
import { MISSED_REASONS } from '@/data/missedReasons';
import { useSchedule } from '@/state/scheduleStore';

export function MarkMissedModal({ open, onOpenChange, visitId }: { open: boolean; onOpenChange: (b: boolean) => void; visitId: string }) {
  const { dispatch } = useSchedule();
  return (
    <ReasonModal
      open={open} onOpenChange={onOpenChange}
      title="Mark visit as missed"
      subtitle="Record that this visit did not happen as planned. The reason will be recorded for HCHB."
      submitLabel="Mark as Missed"
      groups={MISSED_REASONS}
      onSubmit={(reason, notes) => dispatch({ type: 'MARK_MISSED', visitId, reason, notes })}
    />
  );
}
