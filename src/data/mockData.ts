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

// ---------------------------------------------------------------------------
// Buddy-code helpers — PRD §12.2 canonical names/descriptions
// ---------------------------------------------------------------------------

const buddy = (code: string, name: string, description: string): BuddyCode => ({
  code, name, description, attested: false,
});

const buddyAttested = (code: string, name: string, description: string, when: string): BuddyCode => ({
  code, name, description, attested: true, attestedAt: when,
});

// ---------------------------------------------------------------------------
// Date constants
// ---------------------------------------------------------------------------

const TODAY    = '2026-04-21';
const TOMORROW = '2026-04-22';

// ---------------------------------------------------------------------------
// Patient lookup tables — used deterministically by patient ID
// ---------------------------------------------------------------------------

const PHYSICIANS: Array<{ name: string; phone: string }> = [
  { name: 'Dr. Anita Reyes, MD',   phone: '(469) 555-0700' },
  { name: 'Dr. Marcus Wei, MD',    phone: '(469) 555-0711' },
  { name: 'Dr. Sarah Patel, MD',   phone: '(972) 555-0722' },
  { name: 'Dr. James Okonkwo, MD', phone: '(972) 555-0733' },
  { name: 'Dr. Linda Chen, MD',    phone: '(469) 555-0744' },
  { name: 'Dr. Ravi Mehta, MD',    phone: '(972) 555-0755' },
  { name: 'Dr. Tomas Ortega, MD',  phone: '(469) 555-0766' },
];

const INSURANCES: Array<{ label: string; idPrefix: string }> = [
  { label: 'Medicare A/B',            idPrefix: 'MCR' },
  { label: 'Medicare Advantage (Humana)', idPrefix: 'HUM' },
  { label: 'Medicare Advantage (UHC)',    idPrefix: 'UHC' },
  { label: 'Medicare Advantage (Aetna)', idPrefix: 'AET' },
  { label: 'Medicaid',                idPrefix: 'MCD' },
  { label: 'BCBS',                    idPrefix: 'BCB' },
];

const ALLERGY_POOLS: Array<string[]> = [
  [],                              // NKA
  [],                              // NKA
  [],                              // NKA
  ['Penicillin'],
  ['Sulfa'],
  ['Latex'],
  ['NSAIDs'],
  ['Penicillin', 'Sulfa'],
];

const FALL_RISKS: Array<'low' | 'moderate' | 'high'> = ['low', 'moderate', 'high'];

const LANGUAGES = ['English', 'English', 'English', 'English', 'Spanish', 'Spanish', 'Vietnamese'];

// ---------------------------------------------------------------------------
// Individual patient definitions
// Each patient: DOB, age, sex, language, dx, insurance, allergies, fallRisk,
//               physician, careDetails, emergencyContact, lastVisit
// ---------------------------------------------------------------------------

interface PatientProfile {
  dob: string;
  age: number;
  sex: 'F' | 'M' | 'X';
  preferredLanguage: string;
  primaryDiagnosis: string;
  diagnoses: string[];
  insurance: string;
  insuranceId: string;
  allergies: string[];
  fallRisk: 'low' | 'moderate' | 'high';
  primaryPhysician: string;
  physicianPhone: string;
  careDetails: string;
  emergencyContact: { name: string; relationship: string; phone: string };
  lastVisit: string;
}

const PROFILES: Record<string, PatientProfile> = {
  // ── Today's visits ──────────────────────────────────────────────────────
  pt1: {
    dob: '1948-03-22', age: 78, sex: 'F', preferredLanguage: 'English',
    primaryDiagnosis: 'CHF',
    diagnoses: ['Congestive Heart Failure (CHF)', 'Atrial Fibrillation', 'Hypertension'],
    insurance: 'Medicare A/B', insuranceId: 'MCR-7821043A',
    allergies: ['Penicillin'],
    fallRisk: 'moderate',
    primaryPhysician: 'Dr. Anita Reyes, MD', physicianPhone: '(469) 555-0700',
    careDetails: 'Daily weight monitoring, fluid restriction 1.5 L/day, diuretic titration. Daughter Linda present most mornings and assists with transfers. Wheelchair-bound.',
    emergencyContact: { name: 'Linda Chen', relationship: 'Daughter', phone: '(469) 555-0299' },
    lastVisit: '2 days ago',
  },
  pt2: {
    dob: '1955-11-08', age: 70, sex: 'M', preferredLanguage: 'Spanish',
    primaryDiagnosis: 'COPD',
    diagnoses: ['COPD — Stage III', 'Type 2 Diabetes', 'Hypertension'],
    insurance: 'Medicare Advantage (Humana)', insuranceId: 'HUM-3047182B',
    allergies: ['Sulfa'],
    fallRisk: 'low',
    primaryPhysician: 'Dr. Tomas Ortega, MD', physicianPhone: '(469) 555-0766',
    careDetails: 'Pulmonary hygiene, nebulizer teaching, O2 sat monitoring. NOMNC discussion due this visit — patient aware of upcoming discharge criteria.',
    emergencyContact: { name: 'Carmen Alvarez', relationship: 'Spouse', phone: '(469) 555-0189' },
    lastVisit: '3 days ago',
  },
  pt3: {
    dob: '1942-07-30', age: 83, sex: 'F', preferredLanguage: 'English',
    primaryDiagnosis: 'Wound care follow-up',
    diagnoses: ['Chronic venous stasis ulcer — left foot', 'Peripheral vascular disease', 'Type 2 Diabetes'],
    insurance: 'Medicare A/B', insuranceId: 'MCR-5519204C',
    allergies: [],
    fallRisk: 'high',
    primaryPhysician: 'Dr. Marcus Wei, MD', physicianPhone: '(469) 555-0711',
    careDetails: 'Left-foot wound trending larger — measurements critical this visit. Bring extra hydrocolloid dressings. Indwelling catheter also due for change. Glucose log reviewed weekly.',
    emergencyContact: { name: 'Kenji Tanaka', relationship: 'Son', phone: '(972) 555-0232' },
    lastVisit: '4 days ago',
  },
  pt4: {
    dob: '1960-02-14', age: 66, sex: 'M', preferredLanguage: 'Vietnamese',
    primaryDiagnosis: 'Stroke recovery',
    diagnoses: ['Ischemic stroke — right hemisphere', 'Hypertension', 'Dyslipidemia'],
    insurance: 'Medicare Advantage (UHC)', insuranceId: 'UHC-8830491D',
    allergies: [],
    fallRisk: 'moderate',
    primaryPhysician: 'Dr. Sarah Patel, MD', physicianPhone: '(972) 555-0722',
    careDetails: 'Left-sided hemiplegia, PT/OT co-treating. Safety assessment, fall prevention, caregiver education. Communication via interpreter app — Vietnamese preferred.',
    emergencyContact: { name: 'Linh Nguyen', relationship: 'Daughter', phone: '(972) 555-0420' },
    lastVisit: '5 days ago',
  },
  pt5: {
    dob: '1963-09-19', age: 62, sex: 'F', preferredLanguage: 'English',
    primaryDiagnosis: 'Total knee replacement — post-op',
    diagnoses: ['Post-op total knee replacement (L)', 'Obesity', 'Hypertension'],
    insurance: 'BCBS', insuranceId: 'BCB-2214793E',
    allergies: ['NSAIDs'],
    fallRisk: 'moderate',
    primaryPhysician: 'Dr. James Okonkwo, MD', physicianPhone: '(972) 555-0733',
    careDetails: 'Post-op week 3. ROM exercises TID, ice/elevation, wound check. Pain control per surgeon orders. NSAID allergy — acetaminophen only.',
    emergencyContact: { name: 'David Wang', relationship: 'Spouse', phone: '(469) 555-0368' },
    lastVisit: '2 days ago',
  },
  pt6: {
    dob: '1950-05-03', age: 76, sex: 'M', preferredLanguage: 'English',
    primaryDiagnosis: 'Atrial fibrillation',
    diagnoses: ['Atrial Fibrillation', 'CHF — compensated', 'Chronic kidney disease Stage 3'],
    insurance: 'Medicare A/B', insuranceId: 'MCR-9940021F',
    allergies: ['Latex'],
    fallRisk: 'moderate',
    primaryPhysician: 'Dr. Linda Chen, MD', physicianPhone: '(469) 555-0744',
    careDetails: 'Warfarin management, INR trending review, weight/edema monitoring. Anxious about procedures — allow extra time. Spouse present and very helpful with history.',
    emergencyContact: { name: 'Patricia Blackwood', relationship: 'Spouse', phone: '(972) 555-0504' },
    lastVisit: '3 days ago',
  },
  pt7: {
    dob: '1938-12-01', age: 87, sex: 'F', preferredLanguage: 'English',
    primaryDiagnosis: 'Parkinson\'s disease',
    diagnoses: ['Parkinson\'s disease', 'Osteoporosis', 'Depression'],
    insurance: 'Medicare Advantage (Aetna)', insuranceId: 'AET-6603847G',
    allergies: [],
    fallRisk: 'high',
    primaryPhysician: 'Dr. Ravi Mehta, MD', physicianPhone: '(972) 555-0755',
    careDetails: 'Wound to right shin from fall 10 days ago — healing well. Daily weight, medication compliance (carbidopa/levodopa). Gait training with PT this week.',
    emergencyContact: { name: 'Sharon Whitaker', relationship: 'Niece', phone: '(469) 555-0616' },
    lastVisit: '1 day ago',
  },
  pt8: {
    dob: '1957-04-27', age: 68, sex: 'M', preferredLanguage: 'Spanish',
    primaryDiagnosis: 'Chronic kidney disease',
    diagnoses: ['Chronic kidney disease Stage 4', 'Hypertension', 'Type 2 Diabetes'],
    insurance: 'Medicaid', insuranceId: 'MCD-1127043H',
    allergies: [],
    fallRisk: 'low',
    primaryPhysician: 'Dr. Anita Reyes, MD', physicianPhone: '(469) 555-0700',
    careDetails: 'Lab draw for BMP/CBC — renal function monitoring. Fluid and protein restriction education. Fistula site check.',
    emergencyContact: { name: 'Rosa Ramirez', relationship: 'Spouse', phone: '(972) 555-0725' },
    lastVisit: '7 days ago',
  },

  // ── Tomorrow's visits ────────────────────────────────────────────────────
  ptt1: {
    dob: '1944-08-16', age: 81, sex: 'F', preferredLanguage: 'English',
    primaryDiagnosis: 'Wound care follow-up',
    diagnoses: ['Diabetic foot wound — Stage II', 'Type 2 Diabetes', 'Peripheral neuropathy'],
    insurance: 'Medicare A/B', insuranceId: 'MCR-4482039I',
    allergies: ['Penicillin'],
    fallRisk: 'moderate',
    primaryPhysician: 'Dr. Marcus Wei, MD', physicianPhone: '(469) 555-0711',
    careDetails: 'Wound dimensions improving — document trend. Daily weight for fluid status. Glucose log reviewed each visit.',
    emergencyContact: { name: 'George Holloway', relationship: 'Spouse', phone: '(469) 555-0802' },
    lastVisit: '2 days ago',
  },
  ptt2: {
    dob: '1952-01-22', age: 74, sex: 'M', preferredLanguage: 'English',
    primaryDiagnosis: 'Type 2 Diabetes — insulin-dependent',
    diagnoses: ['Type 2 Diabetes — insulin-dependent', 'Hypertension', 'Obesity'],
    insurance: 'Medicare Advantage (Humana)', insuranceId: 'HUM-7720184J',
    allergies: [],
    fallRisk: 'low',
    primaryPhysician: 'Dr. Sarah Patel, MD', physicianPhone: '(972) 555-0722',
    careDetails: 'Insulin BID — technique and site rotation observed. Glucose log reconciliation. Dietary counseling ongoing.',
    emergencyContact: { name: 'Denise Aldridge', relationship: 'Daughter', phone: '(469) 555-0824' },
    lastVisit: '3 days ago',
  },
  ptt3: {
    dob: '1940-06-09', age: 85, sex: 'F', preferredLanguage: 'English',
    primaryDiagnosis: 'CHF',
    diagnoses: ['Congestive Heart Failure (CHF)', 'Atrial Fibrillation', 'Hypertension'],
    insurance: 'Medicare A/B', insuranceId: 'MCR-3310297K',
    allergies: ['Sulfa'],
    fallRisk: 'high',
    primaryPhysician: 'Dr. Anita Reyes, MD', physicianPhone: '(469) 555-0700',
    careDetails: 'Indwelling catheter change this visit — document size, lot number, and date in HCHB. Daily weight, fluid restriction 1.2 L/day. Oxygen 2 L/min at rest.',
    emergencyContact: { name: 'Brenda Sweetwater', relationship: 'Daughter', phone: '(469) 555-0835' },
    lastVisit: '4 days ago',
  },
  ptt4: {
    dob: '1958-10-30', age: 67, sex: 'M', preferredLanguage: 'English',
    primaryDiagnosis: 'COPD',
    diagnoses: ['COPD — Stage II', 'Hypertension'],
    insurance: 'Medicare Advantage (UHC)', insuranceId: 'UHC-9914003L',
    allergies: [],
    fallRisk: 'low',
    primaryPhysician: 'Dr. Tomas Ortega, MD', physicianPhone: '(469) 555-0766',
    careDetails: 'Pulmonary hygiene, inhaler technique review, activity tolerance monitoring.',
    emergencyContact: { name: 'Harriet Vance', relationship: 'Spouse', phone: '(972) 555-0846' },
    lastVisit: '6 days ago',
  },
  ptt5: {
    dob: '1965-03-05', age: 61, sex: 'F', preferredLanguage: 'English',
    primaryDiagnosis: 'Total hip replacement — post-op',
    diagnoses: ['Post-op total hip replacement (R)', 'Osteoporosis', 'Hypertension'],
    insurance: 'BCBS', insuranceId: 'BCB-5507821M',
    allergies: [],
    fallRisk: 'moderate',
    primaryPhysician: 'Dr. James Okonkwo, MD', physicianPhone: '(972) 555-0733',
    careDetails: 'Post-op week 2. Hip precautions education, PT home exercise program, wound check. Lab draw for CBC/CMP ordered.',
    emergencyContact: { name: 'Aaron Brentwood', relationship: 'Spouse', phone: '(972) 555-0857' },
    lastVisit: '2 days ago',
  },
  ptt6: {
    dob: '1946-09-14', age: 79, sex: 'M', preferredLanguage: 'English',
    primaryDiagnosis: 'Hypertension',
    diagnoses: ['Hypertension', 'Type 2 Diabetes', 'Dyslipidemia'],
    insurance: 'Medicare A/B', insuranceId: 'MCR-8801345N',
    allergies: [],
    fallRisk: 'low',
    primaryPhysician: 'Dr. Linda Chen, MD', physicianPhone: '(469) 555-0744',
    careDetails: 'BP monitoring, weight trending, medication compliance — multiple antihypertensives.',
    emergencyContact: { name: 'Carol Whitfield', relationship: 'Spouse', phone: '(972) 555-0868' },
    lastVisit: '5 days ago',
  },

  // ── Unconfirmed visits ───────────────────────────────────────────────────
  ptu1: {
    dob: '1953-07-18', age: 72, sex: 'M', preferredLanguage: 'English',
    primaryDiagnosis: 'Wound care follow-up',
    diagnoses: ['Chronic venous ulcer — right leg', 'Peripheral vascular disease', 'Hypertension'],
    insurance: 'Medicare A/B', insuranceId: 'MCR-2276501O',
    allergies: [],
    fallRisk: 'moderate',
    primaryPhysician: 'Dr. Marcus Wei, MD', physicianPhone: '(469) 555-0711',
    careDetails: 'Weekly wound care — measure and photograph right leg ulcer. Compression dressing applied.',
    emergencyContact: { name: 'Sandra Chen', relationship: 'Spouse', phone: '(469) 555-0802' },
    lastVisit: '7 days ago',
  },
  ptu2: {
    // Lily Okafor — pediatric, profile kept from original but expanded
    dob: '2016-08-14', age: 9, sex: 'F', preferredLanguage: 'English',
    primaryDiagnosis: 'Post-surgical wound care',
    diagnoses: ['Post-surgical care', 'Pediatric G-tube management'],
    insurance: 'Medicaid', insuranceId: 'MCD-9902138P',
    allergies: [],
    fallRisk: 'low',
    primaryPhysician: 'Dr. Sarah Patel, MD', physicianPhone: '(972) 555-0722',
    careDetails: 'G-tube site care, wound healing check. Caregiver (mother) fully engaged and skilled.',
    emergencyContact: { name: 'Adaeze Okafor', relationship: 'Mother', phone: '(972) 555-0348' },
    lastVisit: '5 days ago',
  },

  // ── Pullable future visits ───────────────────────────────────────────────
  ptp1: {
    dob: '1962-12-03', age: 63, sex: 'M', preferredLanguage: 'English',
    primaryDiagnosis: 'Stroke recovery',
    diagnoses: ['Ischemic stroke — left hemisphere', 'Atrial Fibrillation', 'Hypertension'],
    insurance: 'Medicare Advantage (Aetna)', insuranceId: 'AET-3349027Q',
    allergies: [],
    fallRisk: 'moderate',
    primaryPhysician: 'Dr. Ravi Mehta, MD', physicianPhone: '(972) 555-0755',
    careDetails: 'Right-sided weakness, speech therapy co-treating. Fall prevention, caregiver education.',
    emergencyContact: { name: 'Claire Anderson', relationship: 'Spouse', phone: '(469) 555-0903' },
    lastVisit: '4 days ago',
  },
  ptp2: {
    dob: '1970-05-25', age: 55, sex: 'F', preferredLanguage: 'English',
    primaryDiagnosis: 'CHF',
    diagnoses: ['Congestive Heart Failure (CHF)', 'Hypertension', 'Obesity'],
    insurance: 'Medicare A/B', insuranceId: 'MCR-6614802R',
    allergies: ['Penicillin'],
    fallRisk: 'low',
    primaryPhysician: 'Dr. Anita Reyes, MD', physicianPhone: '(469) 555-0700',
    careDetails: 'Daily weight, fluid restriction, diuretic education. Recent SOC — patient learning self-management.',
    emergencyContact: { name: 'Kevin Lee', relationship: 'Spouse', phone: '(469) 555-0916' },
    lastVisit: '6 days ago',
  },

  // ── Needs-attention visits ────────────────────────────────────────────────
  pna1: {
    dob: '1945-02-11', age: 81, sex: 'F', preferredLanguage: 'Spanish',
    primaryDiagnosis: 'Hypertension',
    diagnoses: ['Hypertension', 'CHF — compensated', 'Type 2 Diabetes'],
    insurance: 'Medicaid', insuranceId: 'MCD-7782901S',
    allergies: [],
    fallRisk: 'high',
    primaryPhysician: 'Dr. Tomas Ortega, MD', physicianPhone: '(469) 555-0766',
    careDetails: 'Documentation 60% complete — narrative and OASIS M items pending. BP log trending high; notify physician if SBP > 180.',
    emergencyContact: { name: 'Rosa Lopez', relationship: 'Daughter', phone: '(469) 555-1002' },
    lastVisit: '2 days ago',
  },
  pna2: {
    dob: '1959-08-06', age: 66, sex: 'M', preferredLanguage: 'English',
    primaryDiagnosis: 'Dementia / Alzheimer\'s',
    diagnoses: ['Alzheimer\'s dementia — moderate', 'Hypertension', 'Depression'],
    insurance: 'Medicare Advantage (UHC)', insuranceId: 'UHC-4429017T',
    allergies: ['Sulfa'],
    fallRisk: 'high',
    primaryPhysician: 'Dr. Linda Chen, MD', physicianPhone: '(469) 555-0744',
    careDetails: 'No documentation started — caregiver reported difficulty during visit. PT assessment required.',
    emergencyContact: { name: 'Angela Harris', relationship: 'Daughter', phone: '(469) 555-1011' },
    lastVisit: '1 day ago',
  },

  // ── QA-rejection visits ──────────────────────────────────────────────────
  pqa1: {
    dob: '1936-01-30', age: 90, sex: 'F', preferredLanguage: 'English',
    primaryDiagnosis: 'CHF',
    diagnoses: ['Congestive Heart Failure (CHF)', 'Atrial Fibrillation', 'Chronic kidney disease Stage 3'],
    insurance: 'Medicare A/B', insuranceId: 'MCR-1105834U',
    allergies: [],
    fallRisk: 'high',
    primaryPhysician: 'Dr. James Okonkwo, MD', physicianPhone: '(972) 555-0733',
    careDetails: 'OASIS SOC — M1830 bathing score needs reconciliation with narrative. Reviewer: Chelsea Rodriguez.',
    emergencyContact: { name: 'Paul Anderson', relationship: 'Son', phone: '(469) 555-1101' },
    lastVisit: '5 days ago',
  },
  pqa2: {
    dob: '1948-10-22', age: 77, sex: 'M', preferredLanguage: 'English',
    primaryDiagnosis: 'COPD',
    diagnoses: ['COPD — Stage II', 'Type 2 Diabetes', 'Hypertension'],
    insurance: 'Medicare Advantage (Humana)', insuranceId: 'HUM-8843902V',
    allergies: ['NSAIDs'],
    fallRisk: 'moderate',
    primaryPhysician: 'Dr. Ravi Mehta, MD', physicianPhone: '(972) 555-0755',
    careDetails: 'OASIS Recert — M2020 medication management rating requires supporting documentation per reviewer Trevor Nguyen.',
    emergencyContact: { name: 'Janet Kim', relationship: 'Spouse', phone: '(469) 555-1116' },
    lastVisit: '6 days ago',
  },
};

// ---------------------------------------------------------------------------
// Patient constructor — reads from PROFILES, falls back to sensible defaults
// ---------------------------------------------------------------------------

const p = (id: string, name: string, address: string, phone: string, overrides: Partial<Patient> = {}): Patient => {
  const profile = PROFILES[id];
  return {
    id, name, address, phone,
    dob:                  profile?.dob               ?? '1950-01-01',
    age:                  profile?.age               ?? 75,
    sex:                  profile?.sex               ?? 'F',
    preferredLanguage:    profile?.preferredLanguage  ?? 'English',
    emergencyContact:     profile?.emergencyContact   ?? { name: 'Unknown', relationship: 'Family', phone: '(000) 000-0000' },
    primaryDiagnosis:     profile?.primaryDiagnosis   ?? 'CHF',
    diagnoses:            profile?.diagnoses          ?? ['CHF'],
    insurance:            profile?.insurance          ?? 'Medicare A/B',
    insuranceId:          profile?.insuranceId        ?? 'MCR-0000000X',
    allergies:            profile?.allergies          ?? [],
    fallRisk:             profile?.fallRisk           ?? 'moderate',
    lastVisit:            profile?.lastVisit          ?? 'Unknown',
    primaryPhysician:     profile?.primaryPhysician   ?? 'Dr. Anita Reyes, MD',
    physicianPhone:       profile?.physicianPhone     ?? '(469) 555-0700',
    careDetails:          profile?.careDetails        ?? '',
    orderFormUrl:         '#order-form-placeholder.pdf',
    ...overrides,
  };
};

// ---------------------------------------------------------------------------
// Today's visits
// ---------------------------------------------------------------------------

const todayVisits: Visit[] = [
  {
    id: 'v1',
    patient: p('pt1', 'Margaret Chen', '2145 N 9th St, Midlothian, TX 76065', '(469) 555-0142'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TODAY}T08:30`, endTime: `${TODAY}T09:15`,
    state: 'scheduled',
    buddyCodes: [
      buddy('SN-CATH',   'Indwelling catheter change due',         'Replace indwelling Foley; document size, lot number, and date in HCHB.'),
      buddy('SN-LAB',    'Lab draw due',                           'Collect ordered labs; label and transport per agency protocol.'),
      buddy('SN-WNDPICS','Wound pictures due',                     'Photograph wound with ruler in frame; upload to HCHB wound gallery.'),
    ],
    notes: 'Patient prefers morning visits. Daughter Linda usually present and helps with transfers. Has a small dog (friendly).',
  },
  {
    id: 'v2',
    patient: p('pt2', 'Robert Alvarez', '3302 Mockingbird Ln, Midlothian, TX 76065', '(469) 555-0188'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TODAY}T09:45`, endTime: `${TODAY}T10:15`,
    state: 'scheduled',
    buddyCodes: [
      buddy('SN-NOMNC',  'SN reminder to give NOMNC',             'Notice of Medicare Non-Coverage — patient signature required.'),
    ],
  },
  {
    id: 'v3',
    patient: p('pt3', 'Gloria Tanaka', '1580 Walnut Grove Rd, Midlothian, TX 76065', '(972) 555-0231'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TODAY}T10:45`, endTime: `${TODAY}T11:30`,
    state: 'scheduled',
    buddyCodes: [
      buddy('SN-CATH',      'Indwelling catheter change due',         'Replace indwelling Foley; document size, lot number, and date in HCHB.'),
      buddy('SN-LAB',       'Lab draw due',                           'Collect ordered labs; label and transport per agency protocol.'),
      buddy('SNWNDMESPC',   'Wound measurements and pictures due',    'Measure wound dimensions and photograph; document both in HCHB wound assessment.'),
      buddy('SN-WEIGHT',    'Weight/measurements',                    'Record daily weight and vital signs; flag gain > 2 lb/day to physician.'),
      buddy('SN-NOMNC',     'SN reminder to give NOMNC',             'Notice of Medicare Non-Coverage — patient signature required.'),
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
      buddyAttested('SN-INJECT', 'Injection due',        'Administer ordered injection; document site, lot number, and patient response in HCHB.', `${TODAY}T08:00`),
      buddyAttested('SN-WEIGHT', 'Weight/measurements',  'Record daily weight and vital signs; flag gain > 2 lb/day to physician.',                 `${TODAY}T08:01`),
      buddy('SN-WNDPICS',        'Wound pictures due',   'Photograph wound with ruler in frame; upload to HCHB wound gallery.'),
    ],
  },
  {
    id: 'v6',
    patient: p('pt6', 'Henry Blackwood', '2890 FM 663, Midlothian, TX 76065', '(972) 555-0503'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TODAY}T14:30`, endTime: `${TODAY}T15:15`,
    state: 'completed_no_docs',
    buddyCodes: [
      buddyAttested('SN-INJECT', 'Injection due',   'Administer ordered injection; document site, lot number, and patient response in HCHB.', `${TODAY}T14:50`),
      buddyAttested('SN-PROC',   'Procedure due',   'Perform ordered clinical procedure; document findings and patient tolerance in HCHB.',    `${TODAY}T15:05`),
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
      buddyAttested('SN-WNDMEAS', 'Wound measurements', 'Measure wound dimensions (length × width × depth); record in HCHB wound assessment.', `${TODAY}T16:00`),
      buddyAttested('SN-WEIGHT',  'Weight/measurements', 'Record daily weight and vital signs; flag gain > 2 lb/day to physician.',             `${TODAY}T16:05`),
    ],
  },
  {
    id: 'v8',
    patient: p('pt8', 'Frank Ramirez', '3755 Silken Crossing, Midlothian, TX 76065', '(972) 555-0724'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TODAY}T16:45`, endTime: `${TODAY}T17:15`,
    state: 'scheduled',
    buddyCodes: [
      buddy('SN-LAB', 'Lab draw due', 'Collect ordered labs; label and transport per agency protocol.'),
    ],
  },
];

// ---------------------------------------------------------------------------
// Tomorrow's visits
// ---------------------------------------------------------------------------

const tomorrowVisits: Visit[] = [
  {
    id: 'tw1',
    patient: p('ptt1', 'Beatrice Holloway', '912 Heritage Pkwy, Midlothian, TX 76065', '(469) 555-0801'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TOMORROW}T08:00`, endTime: `${TOMORROW}T08:45`,
    state: 'scheduled',
    buddyCodes: [
      buddy('SN-WNDMEAS', 'Wound measurements', 'Measure wound dimensions (length × width × depth); record in HCHB wound assessment.'),
      buddy('SN-WEIGHT',  'Weight/measurements', 'Record daily weight and vital signs; flag gain > 2 lb/day to physician.'),
    ],
  },
  {
    id: 'tw2',
    patient: p('ptt2', 'Marcus Aldridge', '4501 Plainview Rd, Midlothian, TX 76065', '(469) 555-0823'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TOMORROW}T09:15`, endTime: `${TOMORROW}T09:45`,
    state: 'scheduled',
    buddyCodes: [
      buddy('SN-INJECT', 'Injection due', 'Administer ordered injection; document site, lot number, and patient response in HCHB.'),
    ],
  },
  {
    id: 'tw3',
    patient: p('ptt3', 'Patricia Sweetwater', '3208 Sky Lake Dr, Midlothian, TX 76065', '(469) 555-0834'),
    serviceCode: 'SN11', durationMinutes: 45,
    startTime: `${TOMORROW}T10:30`, endTime: `${TOMORROW}T11:15`,
    state: 'scheduled',
    buddyCodes: [
      buddy('SN-CATH', 'Indwelling catheter change due', 'Replace indwelling Foley; document size, lot number, and date in HCHB.'),
    ],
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
    buddyCodes: [
      buddy('SN-LAB',   'Lab draw due',             'Collect ordered labs; label and transport per agency protocol.'),
      buddy('SN-NOMNC', 'SN reminder to give NOMNC','Notice of Medicare Non-Coverage — patient signature required.'),
    ],
  },
  {
    id: 'tw6',
    patient: p('ptt6', 'Eli Whitfield', '7244 Mockingbird Trail, Midlothian, TX 76065', '(972) 555-0867'),
    serviceCode: 'SN11', durationMinutes: 30,
    startTime: `${TOMORROW}T15:45`, endTime: `${TOMORROW}T16:15`,
    state: 'scheduled',
    buddyCodes: [
      buddy('SN-WEIGHT', 'Weight/measurements', 'Record daily weight and vital signs; flag gain > 2 lb/day to physician.'),
    ],
  },
];

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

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
    patient: p('ptu2', 'Lily Okafor', '518 Creekside Blvd, Midlothian, TX 76065', '(972) 555-0347'),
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

// Suppress unused-variable warnings for lookup tables (used as documentation).
void PHYSICIANS;
void INSURANCES;
void ALLERGY_POOLS;
void FALL_RISKS;
void LANGUAGES;
