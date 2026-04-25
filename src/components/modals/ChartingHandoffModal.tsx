import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ExternalLink } from 'lucide-react';
import { HANDOFF_COPY } from '@/data/handoffCopy';
import type { HandoffFlow } from '@/data/handoffCopy';

type Flow = HandoffFlow;
const COPY = HANDOFF_COPY;

export function ChartingHandoffModal({
  open, onOpenChange, flow, onResolve,
}: {
  open: boolean;
  onOpenChange: (b: boolean) => void;
  flow: Flow;
  /** Optional: when provided, renders a "Mark as resolved (POC)" button that simulates the real work being done. */
  onResolve?: () => void;
}) {
  const copy = COPY[flow];
  const handleResolve = () => {
    if (onResolve) onResolve();
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-blue-600" />
            {copy.title}
          </DialogTitle>
          <DialogDescription>{copy.subtitle}</DialogDescription>
        </DialogHeader>
        <p className="text-sm text-gray-700 leading-relaxed">{copy.body}</p>
        <p className="text-xs text-gray-400 italic mt-3">POC mock — this notice is not part of the engineer-ready PRD.</p>
        <DialogFooter>
          <button
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
          >Got it</button>
          {onResolve && (
            <button
              onClick={handleResolve}
              className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
              title="Pretend the work was done in the Charting app and remove this card from the schedule"
            >
              Mark as resolved (POC)
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
