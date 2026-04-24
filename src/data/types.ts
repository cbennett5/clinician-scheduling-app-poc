export type LifecycleState =
  | 'unscheduled'
  | 'scheduled'
  | 'confirmed'
  | 'en_route'
  | 'in_progress'
  | 'completed_no_docs'
  | 'completed'
  | 'missed'
  | 'canceled';

export type Discipline = 'SN' | 'RN' | 'PT' | 'PTA' | 'OT' | 'COTA' | 'ST' | 'MSW' | 'HHA' | 'RD';

export interface BuddyCode {
  code: string;
  name: string;
  description: string;
  attested: boolean;
  attestedAt?: string;
}

export interface Patient {
  id: string;
  name: string;
  address: string;
  phone: string;
  dob?: string;
  age?: number;
  sex?: 'F' | 'M' | 'X';
  preferredLanguage?: string;
  emergencyContact?: { name: string; relationship: string; phone: string };
  primaryDiagnosis?: string;
  diagnoses?: string[];
  insurance?: string;
  insuranceId?: string;
  allergies?: string[];
  fallRisk?: 'low' | 'moderate' | 'high';
  lastVisit?: string;
  primaryPhysician?: string;
  physicianPhone?: string;
  careDetails?: string;
  orderFormUrl?: string;
}

export interface MileageEntry {
  driveStart: string;
  driveEnd: string;
  distanceMiles: number;
  payMethod: 'actual' | 'company';
  noMileage?: boolean;
}

export type ConfirmationMethod = 'phone' | 'text' | 'in_person' | 'other';

export interface Visit {
  id: string;
  patient: Patient;
  serviceCode: string;
  durationMinutes: number;
  startTime?: string;
  endTime?: string;
  state: LifecycleState;
  buddyCodes: BuddyCode[];
  mileage?: MileageEntry;
  confirmationMethod?: ConfirmationMethod;
  confirmationNotes?: string;
  declineReason?: string;
  declineNotes?: string;
  rescheduleReason?: string;
  rescheduleNotes?: string;
  cancelReason?: string;
  cancelNotes?: string;
  missedReason?: string;
  missedNotes?: string;
  notes?: string;
  isUnconfirmed?: boolean;
  isPullableFromDate?: string;
  documentationProgress?: number;
  qaRejection?: { reviewer: string; reason: string; rejectedAt: string; visitType: string };
  overdueDays?: number;
  visitRequirements?: string[];  // e.g. ['Wound Care', 'OASIS-certified']
}

export type DeclineReasonGroup = {
  label: string;
  reasons: string[];
};
