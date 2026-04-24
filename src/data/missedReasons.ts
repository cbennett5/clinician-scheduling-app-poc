import type { DeclineReasonGroup } from './types';

export const MISSED_REASONS: DeclineReasonGroup[] = [
  { label: 'Patient-side', reasons: [
    'Patient not home', 'Patient refused at door', 'Patient hospitalized (found out on arrival)',
    'Patient expired (found out on arrival)', 'Caregiver refused visit',
  ]},
  { label: 'Environment-side', reasons: [
    'Unsafe conditions at residence', 'Unable to access residence (no key, no answer)',
    'Address issue (incorrect / cannot locate)',
  ]},
  { label: 'Other', reasons: ['Other'] },
];
