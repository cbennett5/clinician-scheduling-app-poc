// Copy strings for the ChartingHandoffModal — separated for easier review/edit.

export type HandoffFlow = 'complete-docs' | 'qa-review' | 'open-visit' | 'voice-scribe' | 'view-pdf' | 'polygon-editor';

export const HANDOFF_COPY: Record<HandoffFlow, { title: string; subtitle: string; body: string }> = {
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
