import type { DeclineReasonGroup } from './types';

export const DECLINE_RESCHEDULE_REASONS: DeclineReasonGroup[] = [
  {
    label: "Clinician-side (I can't do this visit)",
    reasons: [
      'Clinician illness',
      'Clinician personal/family emergency',
      'Transportation issue (car trouble, weather, etc.)',
      'Outside my skill set / clinical mismatch',
      'At capacity (workload)',
    ],
  },
  {
    label: 'Patient-side',
    reasons: [
      'Patient hospitalized / in facility',
      'Patient has conflicting appointment',
      'Patient declined the visit',
      'Caregiver declined the visit',
      'Patient not reachable (no answer door/phone)',
      'Patient expired',
      'Patient refusing this discipline entirely',
    ],
  },
  {
    label: 'Visit / order-side',
    reasons: [
      'Incorrect service code',
      'Orders or documentation not ready',
      "Scheduled time doesn't work",
      'Location issue (distance, access, safety)',
      'Duplicate / unnecessary visit',
    ],
  },
  { label: 'Other', reasons: ['Other'] },
];
