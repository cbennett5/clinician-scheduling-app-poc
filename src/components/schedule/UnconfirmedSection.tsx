import { useState } from 'react';
import type { Visit } from '@/data/types';
import { useSchedule } from '@/state/scheduleStore';
import { ReasonModal } from '@/components/modals/ReasonModal';
import { DECLINE_RESCHEDULE_REASONS } from '@/data/declineReasons';
import { MapPin, Phone } from 'lucide-react';
import { phoneHref, addressHref } from '@/lib/contactHref';

function UnconfirmedCard({ visit }: { visit: Visit }) {
  const { dispatch } = useSchedule();
  const [declineOpen, setDeclineOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);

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
        <button
          onClick={() => dispatch({ type: 'ACCEPT_VISIT', visitId: visit.id })}
          className="w-full mt-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 rounded-lg"
        >Accept</button>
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
        submitLabel="Submit decline"
        submitClass="bg-red-600 hover:bg-red-700"
        groups={DECLINE_RESCHEDULE_REASONS}
        onSubmit={(reason, notes) => dispatch({ type: 'DECLINE_VISIT', visitId: visit.id, reason, notes })}
      />
      <ReasonModal
        open={rescheduleOpen} onOpenChange={setRescheduleOpen}
        title="Request reschedule"
        subtitle="Let the scheduling team know why this visit needs to move. They'll propose a new time."
        submitLabel="Submit reschedule request"
        groups={DECLINE_RESCHEDULE_REASONS}
        onSubmit={(reason, notes) => dispatch({ type: 'RESCHEDULE_VISIT', visitId: visit.id, reason, notes })}
      />
    </>
  );
}

export function UnconfirmedSection() {
  const { state } = useSchedule();
  return <>{state.unconfirmedVisits.map(v => <UnconfirmedCard key={v.id} visit={v} />)}</>;
}
