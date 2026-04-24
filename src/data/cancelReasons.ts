import type { DeclineReasonGroup } from './types';

export const CANCEL_REASONS: DeclineReasonGroup[] = [
  { label: 'Patient-initiated', reasons: [
    'Patient canceled', 'Caregiver canceled', 'Patient hospitalized', 'Patient expired',
    'Patient no longer needs the visit',
  ]},
  { label: 'Clinical / orders', reasons: [
    'Orders changed — visit no longer needed', 'Duplicate visit in the schedule',
    'Wrong service code / wrong clinician',
  ]},
  { label: 'Other', reasons: ['Other'] },
];
