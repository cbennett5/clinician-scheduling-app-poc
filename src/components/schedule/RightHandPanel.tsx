import { useState, useEffect, useCallback, useRef } from 'react';
import { useSchedule } from '@/state/scheduleStore';
import type { Visit } from '@/data/types';
import { Navigation, Phone, Mic, PanelRightClose, PanelRightOpen, FileText, Car } from 'lucide-react';
import { phoneHref, addressHref } from '@/lib/contactHref';
import { MockRouteMap } from './MockRouteMap';
import { mockDriveTime } from '@/lib/driveTime';
import { StatusPill } from './StatusPill';
import { LifecycleActionButton } from './LifecycleActionButton';
import { InProgressActions } from './InProgressActions';
import { RequiredActions } from './RequiredActions';
import { VisitNotes } from './VisitNotes';
import { EditableDuration } from './EditableDuration';
import { PatientDetailsPanel } from './PatientDetailsPanel';
import { VisitOverflowMenu } from './VisitOverflowMenu';
import { formatTimeOfDay } from '@/lib/formatTime';
import { useViewport } from '@/viewport/ViewportContext';
import { ChartingHandoffModal } from '@/components/modals/ChartingHandoffModal';

const MIN_WIDTH = 280;
const MAX_WIDTH = 600;
const DEFAULT_WIDTH = 360;

function NextUp({ next, current, prev }: { next?: Visit; current?: Visit; prev?: Visit }) {
  const { dispatch } = useSchedule();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [scribeOpen, setScribeOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  if (!next) return <div className="text-sm text-gray-500">No upcoming visits.</div>;
  const time = formatTimeOfDay(next.startTime);

  const driveOrigin = current ?? prev;
  const driveMinutes = driveOrigin ? mockDriveTime(driveOrigin, next).minutes : 18;
  const driveMiles = driveOrigin ? mockDriveTime(driveOrigin, next).miles : 4.2;
  let leaveByLabel = '—';
  if (next.startTime) {
    const [, timePart] = next.startTime.split('T');
    const [h, m] = timePart.slice(0, 5).split(':').map(Number);
    const totalMin = h * 60 + m - driveMinutes;
    const lh = Math.floor(((totalMin % (24 * 60)) + 24 * 60) % (24 * 60) / 60);
    const lm = ((totalMin % 60) + 60) % 60;
    leaveByLabel = formatTimeOfDay(`${String(lh).padStart(2, '0')}:${String(lm).padStart(2, '0')}`);
  }

  const unattestedCount = next.buddyCodes.filter(c => !c.attested).length;
  const blockedFromCloseout = next.state === 'completed_no_docs' && unattestedCount > 0;

  const handleAction = () => {
    switch (next.state) {
      case 'scheduled':         dispatch({ type: 'CONFIRM_VISIT', visitId: next.id }); break;
      case 'confirmed':         dispatch({ type: 'MARK_EN_ROUTE', visitId: next.id }); break;
      case 'en_route':          dispatch({ type: 'START_VISIT', visitId: next.id }); break;
      case 'in_progress':       dispatch({ type: 'COMPLETE_VISIT', visitId: next.id }); break;
      case 'completed_no_docs': dispatch({ type: 'CLOSE_OUT_VISIT', visitId: next.id }); break;
    }
  };

  const handleMarkEnRoute = () => {
    if (next.state === 'scheduled') {
      // Confirm first then mark en route in one click — common shortcut.
      dispatch({ type: 'CONFIRM_VISIT', visitId: next.id });
    }
    dispatch({ type: 'MARK_EN_ROUTE', visitId: next.id });
  };

  return (
    <div className="space-y-3">
      {current && current.id !== next.id && (
        <p className="text-xs text-gray-500">
          Currently with: <span className="text-gray-700 font-medium">{current.patient.name}</span>
        </p>
      )}

      {/* Header — patient + status + overflow */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 break-words">{next.patient.name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{time} · {next.serviceCode}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <StatusPill state={next.state} compact />
          <VisitOverflowMenu visit={next} />
        </div>
      </div>

      {/* Editable duration */}
      <div className="text-xs text-gray-600 flex items-center gap-2">
        <span>Duration:</span>
        <EditableDuration visitId={next.id} durationMinutes={next.durationMinutes} />
      </div>

      {/* Primary lifecycle action */}
      <div>
        {next.state === 'in_progress' ? (
          <InProgressActions visitId={next.id} codes={next.buddyCodes} compact />
        ) : (
          <LifecycleActionButton
            state={next.state}
            onClick={handleAction}
            disabled={blockedFromCloseout}
            disabledReason={blockedFromCloseout ? `Attest ${unattestedCount} required action${unattestedCount !== 1 ? 's' : ''} first` : undefined}
            fullWidth
          />
        )}
      </div>

      {/* Leave by */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
        <p className="text-xs text-amber-700 font-medium">Leave by {leaveByLabel}</p>
        <p className="text-xs text-amber-600 mt-0.5">{driveMinutes} min drive · {driveMiles.toFixed(1)} mi · arrive {time}</p>
      </div>

      {/* Address + phone */}
      <div className="text-sm text-gray-700">
        <a href={addressHref(next.patient.address)} target="_blank" rel="noopener noreferrer" className="block hover:text-blue-600 hover:underline">
          {next.patient.address}
        </a>
        <a href={phoneHref(next.patient.phone)} className="block text-blue-600 hover:underline mt-0.5">
          {next.patient.phone}
        </a>
      </div>

      {/* Quick action grid */}
      <div className="grid grid-cols-2 gap-2">
        <a
          href={addressHref(next.patient.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg py-2 text-xs font-medium text-gray-700"
        >
          <Navigation className="w-3.5 h-3.5" /> Navigate
        </a>
        <a
          href={phoneHref(next.patient.phone)}
          className="flex items-center justify-center gap-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg py-2 text-xs font-medium text-gray-700"
        >
          <Phone className="w-3.5 h-3.5" /> Call
        </a>
        <button
          onClick={handleMarkEnRoute}
          className="flex items-center justify-center gap-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg py-2 text-xs font-medium text-gray-700"
        >
          <Car className="w-3.5 h-3.5" /> Mark En Route
        </button>
        <button
          onClick={() => setDocsOpen(true)}
          className="flex items-center justify-center gap-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg py-2 text-xs font-medium text-gray-700"
        >
          <FileText className="w-3.5 h-3.5" /> Open Documentation
        </button>
        <button
          onClick={() => setScribeOpen(true)}
          className="col-span-2 flex items-center justify-center gap-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg py-2 text-xs font-medium text-gray-700"
        >
          <Mic className="w-3.5 h-3.5" /> Voice Scribe
        </button>
        <ChartingHandoffModal open={scribeOpen} onOpenChange={setScribeOpen} flow="voice-scribe" />
        <ChartingHandoffModal open={docsOpen} onOpenChange={setDocsOpen} flow="complete-docs" />
      </div>

      {/* Required Actions — same component, auto-opens in_progress */}
      {next.buddyCodes.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-1.5">Required Actions</p>
          <RequiredActions visitId={next.id} codes={next.buddyCodes} visitState={next.state} />
        </div>
      )}

      {/* Visit notes */}
      <div>
        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-1.5">Visit Notes</p>
        <VisitNotes visitId={next.id} notes={next.notes} />
      </div>

      {/* Full patient details — collapsed by default; clinician opens when needed */}
      <div>
        <button
          onClick={() => setDetailsOpen(o => !o)}
          className="w-full flex items-center justify-between text-[10px] uppercase tracking-widest text-gray-400 font-semibold hover:text-gray-600 transition-colors"
          aria-expanded={detailsOpen}
        >
          <span>Patient Details</span>
          <span className="text-xs normal-case tracking-normal text-blue-600 font-medium">
            {detailsOpen ? 'Hide ▲' : 'Show ▼'}
          </span>
        </button>
        {detailsOpen && (
          <div className="mt-2">
            <PatientDetailsPanel patient={next.patient} />
          </div>
        )}
      </div>
    </div>
  );
}

function VisitsSummary({ visits, currentId }: { visits: Visit[]; currentId?: string }) {
  return (
    <ol className="space-y-1.5">
      {visits.map((v, i) => {
        const time = formatTimeOfDay(v.startTime);
        const isCurrent = v.id === currentId;
        const isDone = v.state === 'completed' || v.state === 'completed_no_docs';
        const isMissedOrCanceled = v.state === 'missed' || v.state === 'canceled';
        const dimmed = isDone || isMissedOrCanceled;

        const rowClasses = isCurrent
          ? 'bg-blue-50 border border-blue-300 ring-1 ring-blue-200'
          : dimmed
          ? 'opacity-50'
          : '';

        const indicatorClasses = isDone
          ? 'bg-emerald-100 text-emerald-700'
          : isMissedOrCanceled
          ? 'bg-gray-200 text-gray-400'
          : isCurrent
          ? 'bg-blue-600 text-white ring-2 ring-blue-300 ring-offset-1'
          : 'bg-gray-100 text-gray-600';

        const nameClasses = isCurrent
          ? 'text-sm font-semibold text-blue-900 break-words min-w-0 flex-1'
          : isDone
          ? 'text-sm text-gray-400 break-words min-w-0 flex-1'
          : isMissedOrCanceled
          ? 'text-sm text-gray-500 line-through break-words min-w-0 flex-1'
          : 'text-sm text-gray-900 break-words min-w-0 flex-1';

        return (
          <li key={v.id} className={`flex items-center gap-3 px-2 py-1.5 rounded ${rowClasses}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${indicatorClasses}`}>{i + 1}</span>
            <span className={`text-xs tabular-nums w-16 shrink-0 ${dimmed ? 'text-gray-400' : 'text-gray-500'}`}>{time}</span>
            <span className={nameClasses}>{v.patient.name}</span>
            {isCurrent && (
              <span className="text-[9px] uppercase tracking-wide font-bold text-blue-600 bg-white px-1.5 py-0.5 rounded shrink-0">Now</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function RightHandPanel() {
  const { state } = useSchedule();
  const { mode: viewportMode } = useViewport();
  const isTablet = viewportMode === 'tablet';
  const visits = state.todayVisits;
  const current = visits.find(v => v.state === 'in_progress');
  const sortedByTime = [...visits].sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? ''));
  const active = sortedByTime.find(v => v.state === 'en_route' || v.state === 'in_progress');
  const upcoming = sortedByTime.find(v => v.state === 'scheduled' || v.state === 'confirmed');
  const next = active ?? upcoming;
  const nextIdx = next ? visits.indexOf(next) : -1;
  const prev = nextIdx > 0 ? [...visits.slice(0, nextIdx)].reverse().find(v => v.state === 'completed' || v.state === 'completed_no_docs') : undefined;

  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 1024
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const handler = (e: MediaQueryListEvent) => setCollapsed(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const draggingRef = useRef(false);
  const startMouseXRef = useRef(0);
  const startWidthRef = useRef(DEFAULT_WIDTH);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    draggingRef.current = true;
    startMouseXRef.current = e.clientX;
    startWidthRef.current = width;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
  }, [width]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      const delta = startMouseXRef.current - e.clientX;
      const proposed = startWidthRef.current + delta;
      if (proposed < MIN_WIDTH - 40) {
        setCollapsed(true);
        draggingRef.current = false;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        return;
      }
      const next = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, proposed));
      setWidth(next);
    };
    const onUp = () => {
      if (draggingRef.current) {
        draggingRef.current = false;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
      }
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  return (
    <aside
      className="shrink-0 border-l border-gray-200 bg-white relative flex overflow-hidden transition-[width] duration-300 ease-out"
      style={{ width: collapsed ? '48px' : `${width}px` }}
    >
      {collapsed ? (
        // Rail: entire surface clickable to expand
        <button
          onClick={() => setCollapsed(false)}
          className="w-full h-full flex flex-col items-center pt-4 gap-3 hover:bg-blue-50 transition-colors group"
          title="Click anywhere to expand panel"
          aria-label="Expand panel"
        >
          <PanelRightOpen className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" />
          <div className="text-[10px] uppercase tracking-widest text-gray-400 group-hover:text-blue-600 font-semibold rotate-180 transition-colors" style={{ writingMode: 'vertical-rl' }}>
            Next Up · Route · Visits
          </div>
        </button>
      ) : (
        <>
          {!isTablet && (
            <div
              onMouseDown={onMouseDown}
              className="w-1 hover:w-1.5 hover:bg-blue-300 cursor-col-resize transition-all bg-transparent shrink-0"
              title="Drag to resize · drag past min width to collapse"
              aria-label="Resize panel"
            />
          )}
          <div className="flex-1 p-5 space-y-6 overflow-auto relative min-w-0">
            <button
              onClick={() => setCollapsed(true)}
              className="absolute top-3 right-3 p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 z-10"
              title="Collapse panel"
              aria-label="Collapse panel"
            >
              <PanelRightClose className="w-4 h-4" />
            </button>
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-400 font-semibold mb-3">{active ? 'In Focus' : 'Next Up'}</p>
              <NextUp next={next} current={current} prev={prev} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-400 font-semibold mb-3">Route Preview</p>
              <MockRouteMap />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-400 font-semibold mb-3">Today's Visits ({visits.length})</p>
              <VisitsSummary visits={visits} currentId={current?.id} />
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
