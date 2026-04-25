import type { Visit, Patient, BuddyCode } from './types';

// ---------------------------------------------------------------------------
// Clinician certifications — source of truth shared with SkillsPage
// (subset of INITIAL_SELECTED in SkillsPage that represents active certs)
// ---------------------------------------------------------------------------

export const CLINICIAN_CERTS: string[] = [
  'SOC (Start of Care)',
  'ROC (Resumption of Care)',
  'Wound care',
  'Foley catheter care',
  'Insulin management',
  'Diabetes education',
  'Fall risk assessment',
  'OASIS-certified',
];

const buddy = (code: string, name: string, description: string): BuddyCode => ({
  code, name, description, attested: false,
});

const buddyAttested = (code: string, name: string, description: string, when: string): BuddyCode => ({
  code, name, description, attested: true, attestedAt: when,
});

const TODAY = '2026-04-21';

const p = (id: string, name: string, address: string, phone: string, extra: Partial<Patient> = {}): Patient => ({
  id, name, address, phone,
  dob: '1948-06-12',
  age: 77,
  sex: 'F',
  preferredLanguage: 'English',
  emergencyContact: { name: 'Linda Chen', relationship: 'Daughter', phone: '(469) 555-0299' },
  primaryDiagnosis: 'CHF',
  diagnoses: ['Congestive Heart Failure (CHF)', 'Type 2 Diabetes', 'Hypertension'],
  insurance: 'Medicare A/B',
  insuranceId: 'MED-1234567A',
  allergies: ['Penicillin'],
  fallRisk: 'moderate',
  lastVisit: '2 days ago',
  primaryPhysician: 'Dr. Anita Reyes, MD',
  physicianPhone: '(469) 555-0700',
  careDetails: 'Daily wound care, weekly weight check, medication reconciliation. Patient lives with daughter (primary caregiver). Wheelchair-bound, transfers with assistance.',
  orderFormUrl: '#order-form-placeholder.pdf',
  ...extra,
});

const todayVisits: Visit[] = [
  {
    id: 'v1',
    patient: p('pt1', 'Margaret Chen', '2145 N 9th St, Midlothian, TX 76065', '(469) 555-0142'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TODAY}T08:30`, endTime: `${TODAY}T09:15`,
    state: 'scheduled',
    buddyCodes: [
      buddy('SN-CATH', 'Indwelling catheter change', 'Catheter change due'),
      buddy('SN-LAB', 'Lab draw', 'Lab draw due'),
      buddy('SN-WNDPICS', 'Wound pictures', 'Wound pictures due'),
    ],
    notes: 'Patient prefers morning visits. Daughter Linda usually present and helps with transfers. Has a small dog (friendly).',
  },
  {
    id: 'v2',
    patient: p('pt2', 'Robert Alvarez', '3302 Mockingbird Ln, Midlothian, TX 76065', '(469) 555-0188'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TODAY}T09:45`, endTime: `${TODAY}T10:15`,
    state: 'scheduled',
    buddyCodes: [buddy('SN-NOMNC', 'NOMNC reminder', 'SN reminder to give NOMNC')],
  },
  {
    id: 'v3',
    patient: p('pt3', 'Gloria Tanaka', '1580 Walnut Grove Rd, Midlothian, TX 76065', '(972) 555-0231'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TODAY}T10:45`, endTime: `${TODAY}T11:30`,
    state: 'scheduled',
    buddyCodes: [
      buddy('SN-CATH', 'Indwelling catheter change', 'Catheter change due'),
      buddy('SN-LAB', 'Lab draw', 'Lab draw due'),
      buddy('SNWNDMESPC', 'Wound measurements & pictures', 'Both due together'),
      buddy('SN-WEIGHT', 'Weight/measurements', 'Vitals capture'),
      buddy('SN-NOMNC', 'NOMNC reminder', 'Give NOMNC'),
    ],
    notes: 'Wound on left foot is the priority today — measurements are trending worse. Bring extra hydrocolloid dressings.',
  },
  {
    id: 'v4',
    patient: p('pt4', 'Theodore Nguyen', '4421 McAlpin Rd, Midlothian, TX 76065', '(972) 555-0419'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TODAY}T12:00`, endTime: `${TODAY}T12:30`,
    state: 'scheduled',
    buddyCodes: [],
  },
  {
    id: 'v5',
    patient: p('pt5', 'Emily Wang', '706 S 14th St, Midlothian, TX 76065', '(469) 555-0367'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TODAY}T13:15`, endTime: `${TODAY}T14:00`,
    state: 'scheduled',
    buddyCodes: [
      buddyAttested('SN-INJECT', 'Injection', 'Injection due', `${TODAY}T08:00`),
      buddyAttested('SN-WEIGHT', 'Weight/measurements', 'Vitals', `${TODAY}T08:01`),
      buddy('SN-WNDPICS', 'Wound pictures', 'Wound pictures due'),
    ],
  },
  {
    id: 'v6',
    patient: p('pt6', 'Henry Blackwood', '2890 FM 663, Midlothian, TX 76065', '(972) 555-0503'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TODAY}T14:30`, endTime: `${TODAY}T15:15`,
    state: 'completed_no_docs',
    // Buddy codes were attested during the visit; only the narrative documentation is still pending.
    buddyCodes: [
      buddyAttested('SN-INJECT', 'Injection', 'Injection due', `${TODAY}T14:50`),
      buddyAttested('SN-PROC', 'Procedure', 'Procedure due', `${TODAY}T15:05`),
    ],
    documentationProgress: 35,
    notes: 'Patient was anxious last visit — allow extra time for vitals. Spouse present, helpful with history.',
  },
  {
    id: 'v7',
    patient: p('pt7', 'Dolores Whitaker', '1204 Ashford Ln, Midlothian, TX 76065', '(469) 555-0615'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TODAY}T15:45`, endTime: `${TODAY}T16:15`,
    state: 'completed',
    buddyCodes: [
      buddyAttested('SN-WNDMEAS', 'Wound measurements', 'Wound measurements done', `${TODAY}T16:00`),
      buddyAttested('SN-WEIGHT', 'Weight', 'Weight captured', `${TODAY}T16:05`),
    ],
  },
  {
    id: 'v8',
    patient: p('pt8', 'Frank Ramirez', '3755 Silken Crossing, Midlothian, TX 76065', '(972) 555-0724'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TODAY}T16:45`, endTime: `${TODAY}T17:15`,
    state: 'scheduled',
    buddyCodes: [buddy('SN-LAB', 'Lab draw', 'Lab draw due')],
  },
];

const TOMORROW = '2026-04-22';

const tomorrowVisits: Visit[] = [
  {
    id: 'tw1',
    patient: p('ptt1', 'Beatrice Holloway', '912 Heritage Pkwy, Midlothian, TX 76065', '(469) 555-0801'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TOMORROW}T08:00`, endTime: `${TOMORROW}T08:45`,
    state: 'scheduled',
    buddyCodes: [buddy('SN-WNDMEAS', 'Wound measurements', 'Measure wound dimensions'), buddy('SN-WEIGHT', 'Weight', 'Daily weight')],
  },
  {
    id: 'tw2',
    patient: p('ptt2', 'Marcus Aldridge', '4501 Plainview Rd, Midlothian, TX 76065', '(469) 555-0823'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TOMORROW}T09:15`, endTime: `${TOMORROW}T09:45`,
    state: 'scheduled',
    buddyCodes: [buddy('SN-INJECT', 'Injection', 'Insulin injection')],
  },
  {
    id: 'tw3',
    patient: p('ptt3', 'Patricia Sweetwater', '3208 Sky Lake Dr, Midlothian, TX 76065', '(469) 555-0834'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TOMORROW}T10:30`, endTime: `${TOMORROW}T11:15`,
    state: 'scheduled',
    buddyCodes: [buddy('SN-CATH', 'Catheter change', 'Indwelling catheter change due')],
  },
  {
    id: 'tw4',
    patient: p('ptt4', 'Charles Vance', '1872 Oakridge Ln, Midlothian, TX 76065', '(972) 555-0845'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TOMORROW}T13:00`, endTime: `${TOMORROW}T13:30`,
    state: 'scheduled',
    buddyCodes: [],
  },
  {
    id: 'tw5',
    patient: p('ptt5', 'Naomi Brentwood', '5901 Falcon Ridge Way, Midlothian, TX 76065', '(972) 555-0856'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TOMORROW}T14:15`, endTime: `${TOMORROW}T15:00`,
    state: 'scheduled',
    buddyCodes: [buddy('SN-LAB', 'Lab draw', 'Routine lab draw'), buddy('SN-NOMNC', 'NOMNC reminder', 'Provide NOMNC notice')],
  },
  {
    id: 'tw6',
    patient: p('ptt6', 'Eli Whitfield', '7244 Mockingbird Trail, Midlothian, TX 76065', '(972) 555-0867'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TOMORROW}T15:45`, endTime: `${TOMORROW}T16:15`,
    state: 'scheduled',
    buddyCodes: [buddy('SN-WEIGHT', 'Weight', 'Weight & vitals')],
  },
];

export const visitsByDate: Record<string, Visit[]> = {
  [TODAY]: todayVisits,
  [TOMORROW]: tomorrowVisits,
};

export const DEFAULT_DATE = TODAY;

export const unconfirmedVisits: Visit[] = [
  {
    id: 'u1',
    patient: p('ptu1', 'Robert Chen', '234 Valley Street, Midlothian, TX 76065', '(469) 555-0801'),
    serviceCode: 'SN11', durationMinutes: 45,
    state: 'scheduled',
    isUnconfirmed: true,
    buddyCodes: [],
    visitRequirements: ['Wound Care'],
  },
  {
    id: 'u2',
    patient: p('ptu2', 'Lily Okafor', '518 Creekside Blvd, Midlothian, TX 76065', '(972) 555-0347', {
      age: 9,
      sex: 'F',
      dob: '2016-08-14',
      primaryDiagnosis: 'Medically complex pediatric — post-surgical wound care',
      diagnoses: ['Post-surgical care', 'Pediatric G-tube management'],
      emergencyContact: { name: 'Adaeze Okafor', relationship: 'Mother', phone: '(972) 555-0348' },
    }),
    serviceCode: 'SN11', durationMinutes: 60,
    state: 'scheduled',
    isUnconfirmed: true,
    buddyCodes: [],
    visitRequirements: ['Pediatric care'],
  },
];

export const pullableFutureVisits: Visit[] = [
  {
    id: 'pf1',
    patient: p('ptp1', 'Thomas Anderson', '890 Bay Street, Midlothian, TX 76065', '(469) 555-0902'),
    serviceCode: 'PT30', durationMinutes: 30,
    state: 'scheduled',
    isPullableFromDate: '2026-04-10',
    buddyCodes: [],
  },
  {
    id: 'pf2',
    patient: p('ptp2', 'Jennifer Lee', '123 Ocean Ave, Midlothian, TX 76065', '(469) 555-0915'),
    serviceCode: 'SN11', durationMinutes: 45,
    state: 'scheduled',
    isPullableFromDate: '2026-04-11',
    buddyCodes: [],
  },
];

export const needsAttentionVisits: Visit[] = [
  {
    id: 'na1',
    patient: p('pna1', 'Margaret Lopez', '12 Elm St, Midlothian, TX', '(469) 555-1001'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: '2026-04-19T14:30',
    state: 'completed_no_docs',
    buddyCodes: [],
    overdueDays: 2,
    documentationProgress: 60,
  },
  {
    id: 'na2',
    patient: p('pna2', 'William Harris', '88 Oak Ave, Midlothian, TX', '(469) 555-1010'),
    serviceCode: 'PT30', durationMinutes: 30,
    startTime: '2026-04-20T10:15',
    state: 'completed_no_docs',
    buddyCodes: [],
    overdueDays: 1,
    documentationProgress: 0,
  },
];

export const qaRejectionVisits: Visit[] = [
  {
    id: 'qa1',
    patient: p('pqa1', 'Dorothy Anderson', '55 Oak St, Midlothian, TX', '(469) 555-1100'),
    serviceCode: 'SN-OASIS-SOC', durationMinutes: 60,
    startTime: '2026-04-16T09:00',
    state: 'completed_no_docs',
    buddyCodes: [],
    qaRejection: {
      reviewer: 'Chelsea Rodriguez',
      reason: 'M1830 bathing score inconsistent with narrative description.',
      rejectedAt: '2026-04-21T10:00',
      visitType: 'OASIS Start of Care',
    },
  },
  {
    id: 'qa2',
    patient: p('pqa2', 'Robert Kim', '101 Pine Rd, Midlothian, TX', '(469) 555-1115'),
    serviceCode: 'SN-OASIS-RECERT', durationMinutes: 60,
    startTime: '2026-04-15T13:00',
    state: 'completed_no_docs',
    buddyCodes: [],
    qaRejection: {
      reviewer: 'Trevor Nguyen',
      reason: 'M2020 medication management rating needs supporting documentation.',
      rejectedAt: '2026-04-20T16:00',
      visitType: 'OASIS Recert',
    },
  },
];
