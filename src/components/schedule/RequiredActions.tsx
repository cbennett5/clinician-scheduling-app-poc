import { useState, useEffect } from 'react';
import type { BuddyCode, LifecycleState } from '@/data/types';
import { useSchedule } from '@/state/scheduleStore';
import { ChevronDown, Check, CheckCircle2 } from 'lucide-react';

export function RequiredActions({ visitId, codes, visitState }: { visitId: string; codes: BuddyCode[]; visitState?: LifecycleState }) {
  const { dispatch } = useSchedule();
  // Auto-open when the visit is in progress so the clinician can attest as they go.
  const [open, setOpen] = useState(visitState === 'in_progress');
  // Re-open if the visit transitions into in_progress later.
  useEffect(() => {
    if (visitState === 'in_progress') setOpen(true);
  }, [visitState]);
  const [recentlyAttested, setRecentlyAttested] = useState<Record<string, number>>({});

  // 30-second undo window — after that, lock.
  useEffect(() => {
    const now = Date.now();
    const upcoming = Object.entries(recentlyAttested).filter(([, t]) => now - t < 30_000);
    if (upcoming.length === 0) return;
    const timeouts = upcoming.map(([code, t]) => {
      return window.setTimeout(() => {
        setRecentlyAttested(prev => {
          const next = { ...prev };
          delete next[code];
          return next;
        });
      }, 30_000 - (now - t));
    });
    return () => timeouts.forEach(clearTimeout);
  }, [recentlyAttested]);

  if (codes.length === 0) return null;

  const allAttested = codes.every(c => c.attested);
  const attestedCount = codes.filter(c => c.attested).length;

  if (allAttested) {
    return (
      <div className="mt-3 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
        <CheckCircle2 className="w-4 h-4" /> All required actions attested
      </div>
    );
  }

  return (
    <div className="mt-3 border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
      >
        <span>
          Required Actions ({codes.length})
          {attestedCount > 0 && <span className="text-gray-500 ml-2">· {attestedCount} attested</span>}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="border-t border-gray-200 divide-y divide-gray-100">
          {codes.map(c => {
            const isLocked = c.attested && !recentlyAttested[c.code];
            return (
              <div key={c.code} className="flex items-start gap-3 px-3 py-2.5">
                <button
                  onClick={() => {
                    if (c.attested) return;
                    dispatch({ type: 'ATTEST_CODE', visitId, code: c.code });
                    setRecentlyAttested(prev => ({ ...prev, [c.code]: Date.now() }));
                  }}
                  disabled={c.attested}
                  className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${c.attested ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300 hover:border-gray-400'}`}
                >
                  {c.attested && <Check className="w-3 h-3 text-white" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-gray-900">{c.name}</span>
                    <span className="font-mono text-xs bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded">{c.code}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{c.description}</p>
                  {c.attested && c.attestedAt && (
                    <div className="flex items-center gap-2 mt-1 text-xs text-emerald-600">
                      <span>Attested {new Date(c.attestedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {!isLocked && (
                        <button
                          onClick={() => {
                            dispatch({ type: 'UNDO_ATTEST', visitId, code: c.code });
                            setRecentlyAttested(prev => {
                              const next = { ...prev };
                              delete next[c.code];
                              return next;
                            });
                          }}
                          className="text-blue-600 hover:underline"
                        >Undo</button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
