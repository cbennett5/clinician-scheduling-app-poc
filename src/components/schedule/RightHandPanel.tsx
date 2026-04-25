import { useState, useEffect, useCallback, useRef } from 'react';
import { useSchedule } from '@/state/scheduleStore';
import type { Visit } from '@/data/types';
import { Navigation, Phone, Car, Mic, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { phoneHref, addressHref } from '@/lib/contactHref';
import { MockRouteMap } from './MockRouteMap';
import { mockDriveTime } from '@/lib/driveTime';

const MIN_WIDTH = 280;
const MAX_WIDTH = 600;
const DEFAULT_WIDTH = 320;

function NextUp({ next, current, prev }: { next?: Visit; current?: Visit; prev?: Visit }) {
  const { dispatch } = useSchedule();
  if (!next) return <div className="text-sm text-gray-500">No upcoming visits.</div>;
  const time = next.startTime ? new Date(next.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '—';

  // Compute "Leave by" — visit start time minus drive time from the previous (or current) location.
  const driveOrigin = current ?? prev;
  const driveMinutes = driveOrigin ? mockDriveTime(driveOrigin, next).minutes : 18;
  const driveMiles = driveOrigin ? mockDriveTime(driveOrigin, next).miles : 4.2;
  let leaveByLabel = '—';
  if (next.startTime) {
    const [datePart, timePart] = next.startTime.split('T');
    const [h, m] = timePart.slice(0, 5).split(':').map(Number);
    const totalMin = h * 60 + m - driveMinutes;
    const lh = Math.floor(((totalMin % (24 * 60)) + 24 * 60) % (24 * 60) / 60);
    const lm = ((totalMin % 60) + 60) % 60;
    leaveByLabel = new Date(`${datePart}T${String(lh).padStart(2, '0')}:${String(lm).padStart(2, '0')}`)
      .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }

  // Mark En Route is meaningful when the visit is in 'confirmed' state.
  // For other states we use a sensible fallback.
  const handleMarkEnRoute = () => {
    if (next.state === 'confirmed') {
      dispatch({ type: 'MARK_EN_ROUTE', visitId: next.id });
    } else if (next.state === 'scheduled') {
      // Confirm first, then mark en route in one click — common shortcut.
      dispatch({ type: 'CONFIRM_VISIT', visitId: next.id });
      dispatch({ type: 'MARK_EN_ROUTE', visitId: next.id });
    } else {
      dispatch({ type: 'MARK_EN_ROUTE', visitId: next.id });
    }
  };

  return (
    <div>
      {current && (
        <p className="text-xs text-gray-500 mb-2">
          Currently with: <span className="text-gray-700 font-medium">{current.patient.name}</span>
        </p>
      )}
      <h3 className="text-lg font-semibold text-gray-900 break-words">{next.patient.name}</h3>
      <p className="text-sm text-gray-500 mt-0.5">{time} · {next.durationMinutes} min · {next.serviceCode}</p>
      <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-3">
        <p className="text-xs text-amber-700 font-medium">Leave by {leaveByLabel}</p>
        <p className="text-xs text-amber-600 mt-0.5">{driveMinutes} min drive · {driveMiles.toFixed(1)} mi · arrive {time}</p>
      </div>
      <div className="mt-3 text-sm text-gray-700">
        <a href={addressHref(next.patient.address)} target="_blank" rel="noopener noreferrer" className="block hover:text-blue-600 hover:underline">
          {next.patient.address}
        </a>
        <a href={phoneHref(next.patient.phone)} className="block text-blue-600 hover:underline mt-0.5">
          {next.patient.phone}
        </a>
      </div>
      <div className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-700 space-y-1">
        <p><span className="text-gray-500">Diagnosis:</span> {next.patient.primaryDiagnosis}</p>
        <p><span className="text-gray-500">Allergies:</span> {next.patient.allergies?.join(', ')}</p>
        <p><span className="text-gray-500">Fall risk:</span> {next.patient.fallRisk}</p>
        <p><span className="text-gray-500">Last visit:</span> {next.patient.lastVisit}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-3">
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
          onClick={() => alert('Voice Scribe is owned by the Charting team — out of scope for this POC.')}
          className="flex items-center justify-center gap-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg py-2 text-xs font-medium text-gray-700"
        >
          <Mic className="w-3.5 h-3.5" /> Voice Scribe
        </button>
      </div>
    </div>
  );
}

function VisitsSummary({ visits, currentId }: { visits: Visit[]; currentId?: string }) {
  return (
    <ol className="space-y-1.5">
      {visits.map((v, i) => {
        const time = v.startTime ? new Date(v.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '—';
        const isCurrent = v.id === currentId;
        const isDone = v.state === 'completed' || v.state === 'completed_no_docs';
        return (
          <li key={v.id} className={`flex items-center gap-3 px-2 py-1.5 rounded ${isCurrent ? 'bg-blue-50' : ''}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${isDone ? 'bg-emerald-100 text-emerald-700' : isCurrent ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>{i + 1}</span>
            <span className="text-xs text-gray-500 tabular-nums w-10 shrink-0">{time}</span>
            <span className="text-sm text-gray-900 break-words min-w-0 flex-1">{v.patient.name}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function RightHandPanel() {
  const { state } = useSchedule();
  const visits = state.todayVisits;
  const current = visits.find(v => v.state === 'in_progress');
  // "Next Up" selection rule:
  //   1. If any visit is en_route or in_progress → show the earliest one (active focus).
  //   2. Otherwise → show the earliest scheduled or confirmed visit (next coming up).
  const sortedByTime = [...visits].sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? ''));
  const active = sortedByTime.find(v => v.state === 'en_route' || v.state === 'in_progress');
  const upcoming = sortedByTime.find(v => v.state === 'scheduled' || v.state === 'confirmed');
  const next = active ?? upcoming;
  // Find the most recent completed visit before `next` to compute drive time from.
  const nextIdx = next ? visits.indexOf(next) : -1;
  const prev = nextIdx > 0 ? [...visits.slice(0, nextIdx)].reverse().find(v => v.state === 'completed' || v.state === 'completed_no_docs') : undefined;

  // Auto-collapse below `lg` breakpoint (1024px).
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 1024
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const handler = (e: MediaQueryListEvent) => setCollapsed(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Resizable width.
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
      // RHS panel — dragging LEFT (away from the right edge) increases width;
      // dragging RIGHT past the min-width threshold auto-collapses the panel.
      const delta = startMouseXRef.current - e.clientX;
      const proposed = startWidthRef.current + delta;
      if (proposed < MIN_WIDTH - 40) {
        // User dragged well past the min width — collapse to the rail.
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

  if (collapsed) {
    return (
      <aside className="w-12 shrink-0 border-l border-gray-200 bg-white flex flex-col items-center pt-4 gap-3">
        <button
          onClick={() => setCollapsed(false)}
          className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
          title="Expand panel"
          aria-label="Expand panel"
        >
          <PanelRightOpen className="w-5 h-5" />
        </button>
        <div className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold rotate-180" style={{ writingMode: 'vertical-rl' }}>
          Next Up · Route · Visits
        </div>
      </aside>
    );
  }

  return (
    <aside
      className="shrink-0 border-l border-gray-200 bg-white relative flex"
      style={{ width: `${width}px` }}
    >
      {/* Drag handle on the LEFT edge of the panel */}
      <div
        onMouseDown={onMouseDown}
        className="w-1 hover:w-1.5 hover:bg-blue-300 cursor-col-resize transition-all bg-transparent shrink-0"
        title="Drag to resize"
        aria-label="Resize panel"
      />
      <div className="flex-1 p-6 space-y-6 overflow-auto relative min-w-0">
        <button
          onClick={() => setCollapsed(true)}
          className="absolute top-3 right-3 p-1.5 hover:bg-gray-100 rounded-lg text-gray-500"
          title="Collapse panel"
          aria-label="Collapse panel"
        >
          <PanelRightClose className="w-4 h-4" />
        </button>
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-400 font-semibold mb-3">Next Up</p>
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
    </aside>
  );
}
