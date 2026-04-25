import { useState } from 'react';
import type { Visit } from '@/data/types';
import { useSchedule } from '@/state/scheduleStore';
import { ReasonModal } from '@/components/modals/ReasonModal';
import { DECLINE_RESCHEDULE_REASONS } from '@/data/declineReasons';
import { MapPin, Phone, AlertTriangle } from 'lucide-react';
import { phoneHref, addressHref } from '@/lib/contactHref';
import { CLINICIAN_CERTS } from '@/data/mockData';
import { AcceptInsertModal } from '@/components/modals/AcceptInsertModal';

// ---------------------------------------------------------------------------
// Cert gating helpers
// ---------------------------------------------------------------------------

function normalizeCert(cert: string): string {
  return cert.toLowerCase().trim();
}

function getMissingCerts(visitRequirements: string[]): string[] {
  const normalizedClinicianCerts = CLINICIAN_CERTS.map(normalizeCert);
  return visitRequirements.filter(
    req => !normalizedClinicianCerts.includes(normalizeCert(req))
  );
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

function RequirementsPills({ certs }: { certs: string[] }) {
  if (certs.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      <span className="text-xs text-gray-500">Requires:</span>
      {certs.map(c => (
        <span
          key={c}
          className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-medium"
        >
          {c}
        </span>
      ))}
    </div>
  );
}

function MissingCertWarning({ missing }: { missing: string[] }) {
  const verb = missing.length === 1 ? "isn't" : "aren't";
  return (
    <div className="mt-2 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-800">
      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
      <span>
        This visit requires{' '}
        <strong>{missing.join(', ')}</strong>
        {', which '}
        {verb}
        {' on your profile. Please contact your scheduler.'}
      </span>
    </div>
  );
}

function UnconfirmedCard({ visit }: { visit: Visit }) {
  const { dispatch } = useSchedule();
  const [declineOpen, setDeclineOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);

  const requirements = visit.visitRequirements ?? [];
  const missingCerts = requirements.length > 0 ? getMissingCerts(requirements) : [];
  const hasMissingCerts = missingCerts.length > 0;
  const hasAllCerts = requirements.length > 0 && missingCerts.length === 0;

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900">{visit.patient.name}</h3>
        <div className="text-xs text-gray-600 space-y-1 mt-1">
          <a href={addressHref(visit.patient.address)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-blue-600 hover:underline">
            <MapPin className="w-3 h-3" /> {visit.patient.address}
          </a>
          <a href={phoneHref(visit.patient.phone)} className="flex items-center gap-1.5 hover:text-blue-600 hover:underline">
            <Phone className="w-3 h-3" /> {visit.patient.phone}
          </a>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2 py-0.5 rounded">{visit.serviceCode}</span>
          <span className="text-xs text-gray-500">{visit.durationMinutes} min</span>
        </div>

        {/* Cert state — clinician has all required certs */}
        {hasAllCerts && <RequirementsPills certs={requirements} />}

        {/* Cert state — clinician is missing one or more */}
        {hasMissingCerts && (
          <>
            <MissingCertWarning missing={missingCerts} />
          </>
        )}

        {/* Accept button — disabled with tooltip when certs are missing */}
        <div
          title={
            hasMissingCerts
              ? `You're missing required certifications: ${missingCerts.join(', ')}. Contact your scheduler to accept this visit.`
              : undefined
          }
          className="mt-3"
        >
          <button
            onClick={() => {
              if (!hasMissingCerts) setAcceptOpen(true);
            }}
            disabled={hasMissingCerts}
            className={`w-full text-sm font-medium py-2 rounded-lg transition-colors ${
              hasMissingCerts
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            Accept
          </button>
        </div>

        <div className="flex gap-2 mt-2">
          <button
            onClick={() => setRescheduleOpen(true)}
            className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium py-2 rounded-lg"
          >Reschedule</button>
          <button
            onClick={() => setDeclineOpen(true)}
            className="flex-1 border border-red-200 hover:bg-red-50 text-red-700 text-sm font-medium py-2 rounded-lg"
          >Decline</button>
        </div>
      </div>
      <ReasonModal
        open={declineOpen} onOpenChange={setDeclineOpen}
        title="Decline visit"
        subtitle="Let the scheduling team know why you can't take this visit. They'll reassign or cancel it."
        submitLabel="Mark Visit Declined"
        submitClass="bg-red-600 hover:bg-red-700"
        groups={DECLINE_RESCHEDULE_REASONS}
        onSubmit={(reason, notes) => dispatch({ type: 'DECLINE_VISIT', visitId: visit.id, reason, notes })}
      />
      <ReasonModal
        open={rescheduleOpen} onOpenChange={setRescheduleOpen}
        title="Request reschedule"
        subtitle="Let the scheduling team know why this visit needs to move. They'll propose a new time."
        submitLabel="Request Reschedule"
        groups={DECLINE_RESCHEDULE_REASONS}
        onSubmit={(reason, notes) => dispatch({ type: 'RESCHEDULE_VISIT', visitId: visit.id, reason, notes })}
      />
      <AcceptInsertModal open={acceptOpen} onOpenChange={setAcceptOpen} visit={visit} />
    </>
  );
}

export function UnconfirmedSection() {
  const { state } = useSchedule();
  return <>{state.unconfirmedVisits.map(v => <UnconfirmedCard key={v.id} visit={v} />)}</>;
}
