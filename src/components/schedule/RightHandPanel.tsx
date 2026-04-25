import { useState, useEffect } from 'react';
import { useSchedule } from '@/state/scheduleStore';
import type { Visit } from '@/data/types';
import { Navigation, Phone, Car, Mic, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { phoneHref, addressHref } from '@/lib/contactHref';
import { MockRouteMap } from './MockRouteMap';

function NextUp({ next, current }: { next?: Visit; current?: Visit }) {
  if (!next) return <div className="text-sm text-gray-500">No upcoming visits.</div>;
  const time = next.startTime ? new Date(next.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '—';
  return (
    <div>
      {current && (
        <p className="text-xs text-gray-500 mb-2">
          Currently with: <span className="text-gray-700 font-medium">{current.patient.name}</span>
        </p>
      )}
      <h3 className="text-lg font-semibold text-gray-900">{next.patient.name}</h3>
      <p className="text-sm text-gray-500 mt-0.5">{time} · {next.durationMinutes} min · {next.serviceCode}</p>
      <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-3">
        <p className="text-xs text-amber-700 font-medium">Leave by {time}</p>
        <p className="text-xs text-amber-600 mt-0.5">18 min drive · light traffic</p>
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
        {[
          { icon: Navigation, label: 'Navigate' },
          { icon: Phone, label: 'Call' },
          { icon: Car, label: 'Mark En Route' },
          { icon: Mic, label: 'Voice Scribe' },
        ].map(({ icon: Icon, label }) => (
          <button key={label} className="flex items-center justify-center gap-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg py-2 text-xs font-medium text-gray-700">
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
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
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold ${isDone ? 'bg-emerald-100 text-emerald-700' : isCurrent ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>{i + 1}</span>
            <span className="text-xs text-gray-500 tabular-nums w-10">{time}</span>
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
  const next = visits.find(v => v.state === 'scheduled' || v.state === 'confirmed');
  // Auto-collapse below `lg` breakpoint (1024px). Manual toggle works at any width;
  // resizing across the threshold also updates state.
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 1024
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const handler = (e: MediaQueryListEvent) => setCollapsed(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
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
    <aside className="w-80 shrink-0 p-6 border-l border-gray-200 bg-white space-y-6 overflow-auto relative">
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
        <NextUp next={next} current={current} />
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-gray-400 font-semibold mb-3">Route Preview</p>
        <MockRouteMap />
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-gray-400 font-semibold mb-3">Today's Visits ({visits.length})</p>
        <VisitsSummary visits={visits} currentId={current?.id} />
      </div>
    </aside>
  );
}
