import { useState } from 'react';
import { useSchedule } from '@/state/scheduleStore';
import type { Visit } from '@/data/types';
import { MapPin, Phone, CalendarDays } from 'lucide-react';
import { phoneHref, addressHref } from '@/lib/contactHref';
import { PullToThisDayConfirmModal } from '@/components/modals/PullToThisDayConfirmModal';
import { VisitNotes } from './VisitNotes';

function formatPullableDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function PullableCard({ v }: { v: Visit }) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3">
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900">{v.patient.name}</h4>

          {/* Prominent originally-scheduled date */}
          {v.isPullableFromDate && (
            <div className="inline-flex items-center gap-1.5 mt-1.5 bg-blue-50 border border-blue-200 text-blue-800 text-xs font-medium px-2.5 py-1 rounded-full">
              <CalendarDays className="w-3.5 h-3.5 shrink-0" />
              Currently scheduled: {formatPullableDate(v.isPullableFromDate)}
            </div>
          )}

          <div className="text-xs text-gray-600 mt-2 space-y-0.5">
            <a href={addressHref(v.patient.address)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-blue-600 hover:underline">
              <MapPin className="w-3 h-3" /> {v.patient.address}
            </a>
            <a href={phoneHref(v.patient.phone)} className="flex items-center gap-1.5 hover:text-blue-600 hover:underline">
              <Phone className="w-3 h-3" /> {v.patient.phone}
            </a>
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2 py-0.5 rounded">{v.serviceCode}</span>
            <span className="text-xs text-gray-500">{v.durationMinutes} min</span>
          </div>

          {/* Visit note — uses the shared VisitNotes component (persists via SET_NOTES action). */}
          <VisitNotes visitId={v.id} notes={v.notes} />
        </div>
        <button
          onClick={() => setConfirmOpen(true)}
          className="text-sm bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 py-1.5 rounded-lg whitespace-nowrap"
        >Pull to this day</button>
      </div>
      <PullToThisDayConfirmModal open={confirmOpen} onOpenChange={setConfirmOpen} visit={v} />
    </div>
  );
}

export function PullableFutureSection() {
  const { state } = useSchedule();
  return (
    <>
      {state.pullableFutureVisits.map(v => (
        <PullableCard key={v.id} v={v} />
      ))}
    </>
  );
}
