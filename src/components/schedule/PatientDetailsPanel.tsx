import { useState } from 'react';
import type { Patient } from '@/data/types';
import { FileText, Phone, AlertCircle } from 'lucide-react';
import { phoneHref } from '@/lib/contactHref';
import { ChartingHandoffModal } from '@/components/modals/ChartingHandoffModal';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">{label}</p>
      <p className="text-sm text-gray-900 mt-0.5">{children}</p>
    </div>
  );
}

export function PatientDetailsPanel({ patient }: { patient: Patient }) {
  const [pdfOpen, setPdfOpen] = useState(false);
  return (
    <div className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-4">
      {/* Demographics */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <Field label="DOB">{patient.dob} {patient.age ? `(${patient.age})` : ''}</Field>
        <Field label="Sex">{patient.sex ?? '—'}</Field>
        <Field label="Preferred language">{patient.preferredLanguage ?? '—'}</Field>
        <Field label="Last visit">{patient.lastVisit ?? '—'}</Field>
      </div>

      {/* Diagnoses */}
      <div>
        <p className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">Diagnoses</p>
        <ul className="mt-1 space-y-0.5">
          {(patient.diagnoses ?? [patient.primaryDiagnosis ?? '—']).map((d, i) => (
            <li key={i} className="text-sm text-gray-900">
              {i === 0 && <span className="text-[10px] uppercase tracking-wide bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded mr-2">Primary</span>}
              {d}
            </li>
          ))}
        </ul>
      </div>

      {/* Allergies + Fall Risk */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <Field label="Allergies">
          <span className="inline-flex items-center gap-1">
            {patient.allergies && patient.allergies.length > 0 ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                {patient.allergies.join(', ')}
              </>
            ) : 'NKA'}
          </span>
        </Field>
        <Field label="Fall risk">
          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
            patient.fallRisk === 'high' ? 'bg-red-100 text-red-700' :
            patient.fallRisk === 'moderate' ? 'bg-amber-100 text-amber-700' :
            'bg-emerald-100 text-emerald-700'
          }`}>{patient.fallRisk ?? 'low'}</span>
        </Field>
      </div>

      {/* Insurance */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <Field label="Insurance">{patient.insurance ?? '—'}</Field>
        <Field label="Member ID">{patient.insuranceId ?? '—'}</Field>
      </div>

      {/* Primary physician */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <Field label="Primary physician">{patient.primaryPhysician ?? '—'}</Field>
        <Field label="Physician phone">
          {patient.physicianPhone ? (
            <a href={phoneHref(patient.physicianPhone)} className="text-blue-600 hover:underline inline-flex items-center gap-1">
              <Phone className="w-3 h-3" /> {patient.physicianPhone}
            </a>
          ) : '—'}
        </Field>
      </div>

      {/* Emergency contact */}
      {patient.emergencyContact && (
        <Field label="Emergency contact">
          {patient.emergencyContact.name} ({patient.emergencyContact.relationship}) —{' '}
          <a href={phoneHref(patient.emergencyContact.phone)} className="text-blue-600 hover:underline">
            {patient.emergencyContact.phone}
          </a>
        </Field>
      )}

      {/* Care details */}
      {patient.careDetails && (
        <div>
          <p className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">Care details</p>
          <p className="text-sm text-gray-700 mt-1 leading-relaxed">{patient.careDetails}</p>
        </div>
      )}

      {/* Order form */}
      {patient.orderFormUrl && (
        <div>
          <button
            onClick={() => setPdfOpen(true)}
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline border border-blue-200 hover:border-blue-300 bg-white rounded-lg px-3 py-1.5"
          >
            <FileText className="w-4 h-4" /> View Order Form (PDF)
          </button>
        </div>
      )}
      <ChartingHandoffModal open={pdfOpen} onOpenChange={setPdfOpen} flow="view-pdf" />
    </div>
  );
}
