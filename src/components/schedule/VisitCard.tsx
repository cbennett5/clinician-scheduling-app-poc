import { useState, useEffect } from 'react';
import type { Visit } from '@/data/types';
import { StatusPill } from './StatusPill';
import { LifecycleActionButton } from './LifecycleActionButton';
import { InProgressActions } from './InProgressActions';
import { TimeAssignmentModal } from '@/components/modals/TimeAssignmentModal';
import { MileageModal } from '@/components/modals/MileageModal';
import { MarkMissedModal } from '@/components/modals/MarkMissedModal';
import { CancelVisitModal } from '@/components/modals/CancelVisitModal';
import { RequiredActions } from './RequiredActions';
import { EditableDuration } from './EditableDuration';
import { PatientDetailsPanel } from './PatientDetailsPanel';
import { VisitNotes } from './VisitNotes';
import { phoneHref, addressHref } from '@/lib/contactHref';
import { MapPin, Phone, MoreVertical, ChevronUp, ChevronDown, FileText, ExternalLink } from 'lucide-react';
import { ChartingHandoffModal } from '@/components/modals/ChartingHandoffModal';
import { useSchedule } from '@/state/scheduleStore';
import { mockDriveTime } from '@/lib/driveTime';
import { formatTimeOfDay } from '@/lib/formatTime';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { useIsMobile, useIsTabletOrSmaller } from '@/viewport/ViewportContext';

function useDriveTimeWarning(visit: Visit): boolean {
  const { state } = useSchedule();
  const visits = state.todayVisits;
  const idx = visits.findIndex(v => v.id === visit.id);
  if (idx <= 0 || !visit.startTime) return false;
  const prev = visits[idx - 1];
  if (!prev.endTime || !visit.startTime) return false;

  const parseHHMM = (iso: string) => {
    const part = iso.includes('T') ? iso.split('T')[1].slice(0, 5) : iso;
    const [h, m] = part.split(':').map(Number);
    return h * 60 + m;
  };

  const gapMinutes = parseHHMM(visit.startTime) - parseHHMM(prev.endTime);
  if (gapMinutes < 0) return false; // visits out of order or no gap
  const needed = mockDriveTime(prev, visit).minutes;
  return gapMinutes < needed;
}

export function VisitCard({ visit }: { visit: Visit }) {
  const { state, dispatch } = useSchedule();
  const isMobile = useIsMobile();
  const isTabletOrSmaller = useIsTabletOrSmaller();
  const justReordered = state.recentlyReorderedVisitId === visit.id;
  useEffect(() => {
    if (!justReordered) return;
    const t = setTimeout(() => dispatch({ type: 'CLEAR_RECENTLY_REORDERED' }), 700);
    return () => clearTimeout(t);
  }, [justReordered, dispatch]);
  const isTightSchedule = useDriveTimeWarning(visit);
  const [timeOpen, setTimeOpen] = useState(false);
  const [mileageOpen, setMileageOpen] = useState(false);
  const [missedOpen, setMissedOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [openVisitOpen, setOpenVisitOpen] = useState(false);
  const [viewDocsOpen, setViewDocsOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  // On mobile, auto-expand the card when the visit is in progress AND has buddy codes —
  // so the clinician can attest as they go without an extra tap.
  const shouldAutoExpand = visit.state === 'in_progress' && visit.buddyCodes.length > 0;
  const [mobileExpanded, setMobileExpanded] = useState(shouldAutoExpand);
  useEffect(() => {
    if (shouldAutoExpand) setMobileExpanded(true);
  }, [shouldAutoExpand]);

  const canRevert = visit.state !== 'scheduled' && visit.state !== 'unscheduled' && visit.state !== 'missed' && visit.state !== 'canceled';
  const canClearTime = visit.state === 'scheduled';
  const time = formatTimeOfDay(visit.startTime);

  const unattestedCount = visit.buddyCodes.filter(c => !c.attested).length;
  const blockedFromCloseout = visit.state === 'completed_no_docs' && unattestedCount > 0;

  const handleAction = () => {
    switch (visit.state) {
      case 'scheduled':         dispatch({ type: 'CONFIRM_VISIT', visitId: visit.id }); break;
      case 'confirmed':         dispatch({ type: 'MARK_EN_ROUTE', visitId: visit.id }); break;
      case 'en_route':          dispatch({ type: 'START_VISIT', visitId: visit.id }); break;
      case 'in_progress':       dispatch({ type: 'COMPLETE_VISIT', visitId: visit.id }); break;
      case 'completed_no_docs': dispatch({ type: 'CLOSE_OUT_VISIT', visitId: visit.id }); break;
    }
  };

  // ----- Modal mounts (shared across desktop/mobile) -----
  const Modals = (
    <>
      <TimeAssignmentModal open={timeOpen} onOpenChange={setTimeOpen} visit={visit} />
      <MileageModal open={mileageOpen} onOpenChange={setMileageOpen} visitId={visit.id} />
      <MarkMissedModal open={missedOpen} onOpenChange={setMissedOpen} visitId={visit.id} />
      <CancelVisitModal open={cancelOpen} onOpenChange={setCancelOpen} visitId={visit.id} />
      <ChartingHandoffModal open={openVisitOpen} onOpenChange={setOpenVisitOpen} flow="open-visit" />
      <ChartingHandoffModal open={viewDocsOpen} onOpenChange={setViewDocsOpen} flow="complete-docs" />
    </>
  );

  // ----- Shared overflow menu (used in both modes) -----
  const OverflowMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="p-1.5 hover:bg-gray-100 rounded" aria-label="More actions"><MoreVertical className="w-4 h-4 text-gray-500" /></button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => setOpenVisitOpen(true)}>
          <ExternalLink className="w-3.5 h-3.5 mr-2 text-blue-600 inline" /> Open Visit
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setViewDocsOpen(true)}>
          <FileText className="w-3.5 h-3.5 mr-2 text-gray-500 inline" /> View Documentation
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => setMileageOpen(true)}>Mileage/Drive</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setMissedOpen(true)}>Mark as Missed</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setCancelOpen(true)}>Mark as Canceled</DropdownMenuItem>
        {canRevert && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => dispatch({ type: 'REVERT_STATE', visitId: visit.id })}>Revert status</DropdownMenuItem>
          </>
        )}
        {canClearTime && (
          <DropdownMenuItem onSelect={() => dispatch({ type: 'CLEAR_TIME', visitId: visit.id })}>Clear time assignment</DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  // ----- Mobile (always uses compact header; expanded just appends details) -----
  if (isMobile) {
    return (
      <div className={`bg-white border border-gray-200 rounded-xl p-3 shadow-sm transition-all duration-300 ${justReordered ? 'ring-2 ring-blue-400 scale-[1.02] shadow-md' : ''}`}>
        {/* Row 1: time · name · status */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-semibold tabular-nums text-gray-700 shrink-0 w-12">
            {visit.state === 'unscheduled' ? (
              <button onClick={() => setTimeOpen(true)} className="text-blue-600 hover:underline text-xs">Set time</button>
            ) : time}
          </span>
          <span className="text-sm font-semibold text-gray-900 break-words min-w-0 flex-1">{visit.patient.name}</span>
          <StatusPill state={visit.state} compact />
        </div>
        {/* Row 2: action button + menu + expand */}
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            {visit.state === 'in_progress' ? (
              <InProgressActions visitId={visit.id} codes={visit.buddyCodes} compact />
            ) : (
              <LifecycleActionButton
                state={visit.state}
                onClick={handleAction}
                disabled={blockedFromCloseout}
                disabledReason={blockedFromCloseout ? `Attest ${unattestedCount} required action${unattestedCount !== 1 ? 's' : ''} first` : undefined}
                compact
                fullWidth
              />
            )}
          </div>
          {OverflowMenu}
          <button
            onClick={() => setMobileExpanded(e => !e)}
            className="p-1.5 hover:bg-gray-100 rounded text-gray-500"
            aria-label={mobileExpanded ? 'Collapse visit' : 'Expand visit'}
          >
            {mobileExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
        {/* Always-visible address + phone */}
        <div className="mt-2 text-xs text-gray-600 space-y-1">
          <a href={addressHref(visit.patient.address)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-blue-600 hover:underline">
            <MapPin className="w-3 h-3 shrink-0" /> <span className="truncate">{visit.patient.address}</span>
          </a>
          <a href={phoneHref(visit.patient.phone)} className="flex items-center gap-1.5 hover:text-blue-600 hover:underline">
            <Phone className="w-3 h-3 shrink-0" /> {visit.patient.phone}
          </a>
        </div>
        {/* Always-visible warnings */}
        {isTightSchedule && (
          <p className="mt-2 text-[11px] text-amber-700">⚠ Tight schedule</p>
        )}
        {blockedFromCloseout && (
          <p className="mt-2 text-[11px] text-amber-700">⚠ {unattestedCount} required action{unattestedCount !== 1 ? 's' : ''} not attested</p>
        )}

        {/* Visit notes — always visible on mobile (saved note shows; otherwise small "+ Add a note" link) */}
        <VisitNotes visitId={visit.id} notes={visit.notes} />

        {/* Expanded details */}
        {mobileExpanded && (
          <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2 py-0.5 rounded">{visit.serviceCode}</span>
              <EditableDuration visitId={visit.id} durationMinutes={visit.durationMinutes} />
              {visit.buddyCodes.length > 0 && (
                <span className="text-xs text-gray-500">· {visit.buddyCodes.length} required action{visit.buddyCodes.length !== 1 ? 's' : ''}</span>
              )}
            </div>
            <RequiredActions visitId={visit.id} codes={visit.buddyCodes} visitState={visit.state} />
            <div className="pt-2 border-t border-gray-100">
              <button
                onClick={() => setDetailsOpen(o => !o)}
                className="text-xs font-medium text-blue-600 hover:underline inline-flex items-center gap-1"
              >
                {detailsOpen ? 'Hide patient details' : 'View patient details'}
                <span className="text-[10px]">{detailsOpen ? '▲' : '▼'}</span>
              </button>
            </div>
            {detailsOpen && <PatientDetailsPanel patient={visit.patient} />}
          </div>
        )}
        {Modals}
      </div>
    );
  }

  // ----- Desktop full card -----
  return (
    <div className={`bg-white border border-gray-200 rounded-xl p-3 shadow-sm transition-all duration-300 ${justReordered ? 'ring-2 ring-blue-400 scale-[1.01] shadow-md' : ''}`}>
      <div className="flex items-start gap-3">
        <div className="w-16 text-sm font-medium text-gray-900 tabular-nums">
          {visit.state === 'unscheduled' ? (
            <button onClick={() => setTimeOpen(true)} className="text-blue-600 hover:underline text-xs">Set time</button>
          ) : time}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1 flex-wrap">
            <h3 className="text-base font-semibold text-gray-900 flex-1 min-w-[160px]" style={{ wordBreak: 'normal', overflowWrap: 'normal' }}>{visit.patient.name}</h3>
            <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
              <StatusPill state={visit.state} responsive />
              {visit.state === 'in_progress' ? (
                <InProgressActions visitId={visit.id} codes={visit.buddyCodes} compact={isTabletOrSmaller} />
              ) : (
                <LifecycleActionButton
                  state={visit.state}
                  onClick={handleAction}
                  disabled={blockedFromCloseout}
                  disabledReason={blockedFromCloseout ? `Attest ${unattestedCount} required action${unattestedCount !== 1 ? 's' : ''} before marking documentation complete` : undefined}
                  compact={isTabletOrSmaller}
                />
              )}
              {OverflowMenu}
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
          {/* Compact meta row — combines address, phone, service code, duration in one line */}
          <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-gray-600 mt-1">
            <a href={addressHref(visit.patient.address)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-blue-600 hover:underline">
              <MapPin className="w-3 h-3 shrink-0" /> <span className="truncate max-w-[260px]">{visit.patient.address}</span>
            </a>
            <a href={phoneHref(visit.patient.phone)} className="inline-flex items-center gap-1 hover:text-blue-600 hover:underline">
              <Phone className="w-3 h-3 shrink-0" /> {visit.patient.phone}
            </a>
            <span className="bg-gray-100 text-gray-700 text-[10px] font-medium px-1.5 py-0.5 rounded">{visit.serviceCode}</span>
            <EditableDuration visitId={visit.id} durationMinutes={visit.durationMinutes} />
            {visit.buddyCodes.length > 0 && (
              <span className="text-gray-500">{visit.buddyCodes.length} required action{visit.buddyCodes.length !== 1 ? 's' : ''}</span>
            )}
          </div>

          <RequiredActions visitId={visit.id} codes={visit.buddyCodes} visitState={visit.state} />

          {blockedFromCloseout && (
            <div className="mt-1.5 flex items-start gap-1.5 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">
              <svg className="w-3 h-3 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd"/></svg>
              <span><strong className="font-semibold">{unattestedCount} required action{unattestedCount !== 1 ? 's' : ''}</strong> must be attested before docs can be marked complete.</span>
            </div>
          )}
          {isTightSchedule && (
            <p className="mt-1 text-[11px] text-amber-700">⚠ Tight schedule — drive time may exceed gap to previous visit.</p>
          )}

          <VisitNotes visitId={visit.id} notes={visit.notes} />

          <div className="mt-3 pt-2.5 border-t border-gray-100">
            <button
              onClick={() => setDetailsOpen(o => !o)}
              className="text-[11px] font-medium text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              {detailsOpen ? 'Hide patient details ▲' : 'View patient details ▼'}
            </button>
          </div>
          {detailsOpen && <PatientDetailsPanel patient={visit.patient} />}
        </div>
      </div>
      {Modals}
    </div>
  );
}
