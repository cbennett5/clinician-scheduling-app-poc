import { useState } from 'react';
import type { Visit } from '@/data/types';
import { StatusPill } from './StatusPill';
import { LifecycleActionButton } from './LifecycleActionButton';
import { ConfirmWithPatientModal } from '@/components/modals/ConfirmWithPatientModal';
import { TimeAssignmentModal } from '@/components/modals/TimeAssignmentModal';
import { RequiredActions } from './RequiredActions';
import { MapPin, Phone, MoreVertical, ChevronUp, ChevronDown } from 'lucide-react';
import { useSchedule } from '@/state/scheduleStore';

export function VisitCard({ visit }: { visit: Visit }) {
  const { dispatch } = useSchedule();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const time = visit.startTime ? new Date(visit.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '—';

  const handleAction = () => {
    switch (visit.state) {
      case 'scheduled':         setConfirmOpen(true); return;
      case 'confirmed':         dispatch({ type: 'MARK_EN_ROUTE', visitId: visit.id }); break;
      case 'en_route':          dispatch({ type: 'START_VISIT', visitId: visit.id }); break;
      case 'in_progress':       dispatch({ type: 'COMPLETE_VISIT', visitId: visit.id }); break;
      case 'completed_no_docs': dispatch({ type: 'CLOSE_OUT_VISIT', visitId: visit.id }); break;
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-16 text-sm font-medium text-gray-900 tabular-nums">
          {visit.state === 'unscheduled' ? (
            <button onClick={() => setTimeOpen(true)} className="text-blue-600 hover:underline text-xs">Set time</button>
          ) : time}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-base font-semibold text-gray-900 truncate">{visit.patient.name}</h3>
            <div className="flex items-center gap-2 shrink-0">
              <StatusPill state={visit.state} />
              <LifecycleActionButton state={visit.state} onClick={handleAction} />
              <button className="p-1 hover:bg-gray-100 rounded"><MoreVertical className="w-4 h-4 text-gray-500" /></button>
              <div className="flex flex-col">
                <button
                  onClick={() => dispatch({ type: 'REORDER_VISIT', visitId: visit.id, direction: 'up' })}
                  className="p-0.5 hover:bg-gray-100 rounded"
                ><ChevronUp className="w-3.5 h-3.5 text-gray-400" /></button>
                <button
                  onClick={() => dispatch({ type: 'REORDER_VISIT', visitId: visit.id, direction: 'down' })}
                  className="p-0.5 hover:bg-gray-100 rounded"
                ><ChevronDown className="w-3.5 h-3.5 text-gray-400" /></button>
              </div>
            </div>
          </div>
          <div className="text-xs text-gray-600 space-y-1">
            <div className="flex items-center gap-1.5"><MapPin className="w-3 h-3" /> {visit.patient.address}</div>
            <div className="flex items-center gap-1.5"><Phone className="w-3 h-3" /> {visit.patient.phone}</div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2 py-0.5 rounded">{visit.serviceCode}</span>
            <span className="text-xs text-gray-500">{visit.durationMinutes} min</span>
            {visit.buddyCodes.length > 0 && (
              <span className="text-xs text-gray-500">· {visit.buddyCodes.length} required action{visit.buddyCodes.length !== 1 ? 's' : ''}</span>
            )}
          </div>
          <RequiredActions visitId={visit.id} codes={visit.buddyCodes} />
        </div>
      </div>
      <ConfirmWithPatientModal open={confirmOpen} onOpenChange={setConfirmOpen} visitId={visit.id} />
      <TimeAssignmentModal open={timeOpen} onOpenChange={setTimeOpen} visit={visit} />
    </div>
  );
}
