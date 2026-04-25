import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ExternalLink } from 'lucide-react';

type Flow = 'complete-docs' | 'qa-review';

const COPY: Record<Flow, { title: string; subtitle: string; body: string }> = {
  'complete-docs': {
    title: 'Complete Documentation',
    subtitle: 'This flow lives in the existing Charting app',
    body: "In the real product, tapping this would deep-link the clinician into the documentation workflow that the Charting team has already built. That flow handles narrative notes, OASIS items, vitals capture, signatures, and submission for QA. It's intentionally out of scope for this scheduling-portal POC — we just hand off to it.",
  },
  'qa-review': {
    title: 'Review & Fix QA Rejection',
    subtitle: 'This flow lives in the existing Charting app',
    body: "In the real product, tapping this would deep-link the clinician into the QA-rejection review screen that the Charting team has already built. That flow surfaces the rejected items, the QA reviewer's comments, and lets the clinician update and resubmit. It's intentionally out of scope for this scheduling-portal POC — we just hand off to it.",
  },
};

export function ChartingHandoffModal({
  open, onOpenChange, flow,
}: { open: boolean; onOpenChange: (b: boolean) => void; flow: Flow }) {
  const copy = COPY[flow];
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
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >Got it</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
