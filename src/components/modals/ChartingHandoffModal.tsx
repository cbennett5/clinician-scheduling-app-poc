import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ExternalLink } from 'lucide-react';

type Flow = 'complete-docs' | 'qa-review' | 'open-visit' | 'voice-scribe' | 'view-pdf' | 'polygon-editor';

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
  'open-visit': {
    title: 'Open Visit in Charting',
    subtitle: 'This flow lives in the existing Charting app',
    body: "In the real product, tapping this would deep-link the clinician into the full visit screen that the Charting team has already built — patient chart, vitals, assessment forms, voice scribe, the works. It's intentionally out of scope for this scheduling-portal POC — we just hand off to it.",
  },
  'voice-scribe': {
    title: 'Voice Scribe',
    subtitle: 'This feature lives in the existing Charting app',
    body: "Voice Scribe is a feature owned by the Charting team — clinicians dictate notes during or after a visit and the transcription auto-populates documentation. It's intentionally out of scope for this scheduling-portal POC — we just provide the entry point.",
  },
  'view-pdf': {
    title: 'Patient Order Form (PDF)',
    subtitle: 'PDF viewer is out of scope for this POC',
    body: "In the real product, this would open a PDF viewer (in-app or via the device's default PDF handler) showing the patient's signed order form from HCHB. The viewer integration is out of scope for this scheduling-portal POC.",
  },
  'polygon-editor': {
    title: 'Service Area Polygon Editor',
    subtitle: 'Deferred to V2 per PRD §7.2',
    body: "The polygon editor for custom service areas is a non-trivial map-drawing UX that the PRD explicitly defers to V2 (open question #12). It's not part of the V1 scope — clinicians can request changes via their scheduler in the meantime.",
  },
};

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
