import type { Visit } from '@/data/types';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useSchedule } from '@/state/scheduleStore';
import { phoneHref, addressHref } from '@/lib/contactHref';
import { MapPin, Phone, AlertTriangle, FileText } from 'lucide-react';
import { ChartingHandoffModal } from './ChartingHandoffModal';

function formatDateLong(iso?: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function formatViewDateLong(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function PullToThisDayConfirmModal({
  open, onOpenChange, visit,
}: { open: boolean; onOpenChange: (b: boolean) => void; visit: Visit }) {
  const { state, dispatch } = useSchedule();
  const [pdfOpen, setPdfOpen] = useState(false);

  const confirmPull = () => {
    dispatch({ type: 'PULL_TO_TODAY', visitId: visit.id });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Pull this appointment forward?
          </DialogTitle>
          <DialogDescription>
            This will move <strong>{visit.patient.name}'s</strong> appointment from <strong>{formatDateLong(visit.isPullableFromDate)}</strong> to <strong>{formatViewDateLong(state.currentDate)}</strong>. The patient and scheduler should be notified out-of-band.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">Patient</p>
            <p className="text-sm font-semibold text-gray-900 mt-0.5">{visit.patient.name}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">Currently scheduled</p>
              <p className="text-gray-900 mt-0.5">{formatDateLong(visit.isPullableFromDate)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">Will move to</p>
              <p className="text-gray-900 mt-0.5">{formatViewDateLong(state.currentDate)}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">Service code</p>
              <p className="text-gray-900 mt-0.5">{visit.serviceCode}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">Duration</p>
              <p className="text-gray-900 mt-0.5">{visit.durationMinutes} min</p>
            </div>
          </div>
          <div className="text-xs space-y-1">
            <a href={addressHref(visit.patient.address)} target="_blank" rel="noopener noreferrer" className="flex items-start gap-1.5 text-blue-600 hover:underline">
              <MapPin className="w-3 h-3 shrink-0 mt-0.5" /> {visit.patient.address}
            </a>
            <a href={phoneHref(visit.patient.phone)} className="flex items-center gap-1.5 text-blue-600 hover:underline">
              <Phone className="w-3 h-3 shrink-0" /> {visit.patient.phone}
            </a>
          </div>
          {visit.patient.primaryDiagnosis && (
            <div className="text-xs">
              <p className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">Primary diagnosis</p>
              <p className="text-gray-900 mt-0.5">{visit.patient.primaryDiagnosis}</p>
            </div>
          )}
          {visit.patient.allergies && visit.patient.allergies.length > 0 && (
            <div className="text-xs">
              <p className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">Allergies</p>
              <p className="text-gray-900 mt-0.5">{visit.patient.allergies.join(', ')}</p>
            </div>
          )}
          {visit.patient.primaryPhysician && (
            <div className="text-xs">
              <p className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">Primary physician</p>
              <p className="text-gray-900 mt-0.5">{visit.patient.primaryPhysician} {visit.patient.physicianPhone ? `· ${visit.patient.physicianPhone}` : ''}</p>
            </div>
          )}
          {visit.patient.orderFormUrl && (
            <button
              onClick={() => setPdfOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:underline"
            >
              <FileText className="w-3 h-3" /> View Order Form (PDF)
            </button>
          )}
        </div>

        <p className="text-[11px] text-gray-500 italic mt-3">
          The clinician will need to assign a specific start time for this visit on the destination day.
        </p>

        <DialogFooter>
          <button
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
          >Cancel</button>
          <button
            onClick={confirmPull}
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >Pull Visit to This Day</button>
        </DialogFooter>
        <ChartingHandoffModal open={pdfOpen} onOpenChange={setPdfOpen} flow="view-pdf" />
      </DialogContent>
    </Dialog>
  );
}
