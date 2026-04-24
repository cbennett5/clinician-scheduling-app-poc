import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useSchedule } from '@/state/scheduleStore';
import type { Visit } from '@/data/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function fmtHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Visit sequence preview
// ---------------------------------------------------------------------------

interface SequenceRow {
  visit: Visit;
  isNew: boolean;
}

function buildSequence(todayVisits: Visit[], thisVisit: Visit, startMinutes: number): SequenceRow[] {
  const others = todayVisits.filter(v => v.id !== thisVisit.id && v.startTime);
  const sorted = [...others].sort((a, b) => {
    const aMin = toMinutes(a.startTime!.split('T')[1].slice(0, 5));
    const bMin = toMinutes(b.startTime!.split('T')[1].slice(0, 5));
    return aMin - bMin;
  });

  const newRow: SequenceRow = { visit: thisVisit, isNew: true };
  const existingRows: SequenceRow[] = sorted.map(v => ({ visit: v, isNew: false }));

  // Insert the new visit at the correct position by start time.
  let insertIdx = existingRows.length;
  for (let i = 0; i < existingRows.length; i++) {
    const rowMin = toMinutes(existingRows[i].visit.startTime!.split('T')[1].slice(0, 5));
    if (startMinutes < rowMin) {
      insertIdx = i;
      break;
    }
  }

  const result = [...existingRows];
  result.splice(insertIdx, 0, newRow);
  return result;
}

// ---------------------------------------------------------------------------
// Small inline route map variant (compact, ~180px tall)
// ---------------------------------------------------------------------------

function CompactRouteMap({ sequence, newVisitId }: { sequence: SequenceRow[]; newVisitId: string }) {
  const pinCoords = [
    { x: 55,  y: 45 },
    { x: 105, y: 65 },
    { x: 155, y: 55 },
    { x: 195, y: 95 },
    { x: 165, y: 135 },
    { x: 110, y: 155 },
    { x: 68,  y: 125 },
    { x: 45,  y: 95 },
  ];

  const pinned = sequence.slice(0, 8).map((row, i) => ({ ...pinCoords[i], row, index: i + 1 }));
  const polyPoints = pinned.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-[#fef9f0] relative">
      <svg viewBox="0 0 240 195" className="w-full block" style={{ height: '180px' }}>
        <rect x="0" y="0" width="240" height="195" fill="#fef9f0" />
        <g stroke="#f0e8d4" strokeWidth="0.5">
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 28} x2="240" y2={i * 28} />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 28} y1="0" x2={i * 28} y2="195" />
          ))}
        </g>
        <line x1="0" y1="70" x2="240" y2="105" stroke="#ffe082" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        <polyline points={polyPoints} stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="3 4" fill="none" opacity="0.7" />
        {pinned.map(p => {
          const isNew = p.row.visit.id === newVisitId;
          const isDone = p.row.visit.state === 'completed' || p.row.visit.state === 'completed_no_docs';
          const fill = isNew ? '#16a34a' : isDone ? '#10b981' : '#475569';
          const stroke = isNew ? '#14532d' : isDone ? '#059669' : '#1e293b';
          return (
            <g key={p.row.visit.id}>
              <circle cx={p.x} cy={p.y} r="10" fill={fill} stroke={stroke} strokeWidth={isNew ? 2.5 : 1.5} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="white">
                {p.index}
              </text>
              {isNew && (
                <circle cx={p.x} cy={p.y} r="14" fill="none" stroke="#16a34a" strokeWidth="1.5" strokeDasharray="2 2" opacity="0.7" />
              )}
            </g>
          );
        })}
        <g transform="translate(6, 188)">
          <rect x="-2" y="-11" width="82" height="13" rx="3" fill="white" opacity="0.85" />
          <text x="2" y="-2" fontSize="8" fontWeight="600" fill="#475569">Midlothian, TX 76065</text>
        </g>
      </svg>
      <div className="absolute top-1.5 right-2 text-[10px] text-gray-500 bg-white/80 px-1.5 py-0.5 rounded">
        Mock route preview
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main modal
// ---------------------------------------------------------------------------

export function TimeAssignmentModal({
  open, onOpenChange, visit,
}: { open: boolean; onOpenChange: (b: boolean) => void; visit: Visit }) {
  const { state, dispatch } = useSchedule();
  const today = state.currentDate;
  const [start, setStart] = useState(visit.startTime?.split('T')[1]?.slice(0, 5) ?? '09:00');

  const startMinutes = toMinutes(start);
  const endMinutes = startMinutes + visit.durationMinutes;

  // Conflict detection: find any other today visit whose time range overlaps.
  const conflict = useMemo(() => {
    return state.todayVisits.find(v => {
      if (v.id === visit.id) return false;
      if (!v.startTime || !v.endTime) return false;
      const vStart = toMinutes(v.startTime.split('T')[1].slice(0, 5));
      const vEnd = toMinutes(v.endTime.split('T')[1].slice(0, 5));
      // Overlap when one range starts before the other ends (exclusive edges).
      return startMinutes < vEnd && endMinutes > vStart;
    });
  }, [state.todayVisits, visit.id, startMinutes, endMinutes]);

  // Build sequence for preview.
  const sequence = useMemo(
    () => buildSequence(state.todayVisits, visit, startMinutes),
    [state.todayVisits, visit, startMinutes]
  );

  const submit = () => {
    if (conflict) return;
    const startISO = `${today}T${start}`;
    const endISO = `${today}T${fmtHHMM(endMinutes)}`;
    dispatch({ type: 'SET_TIME', visitId: visit.id, startTime: startISO, endTime: endISO });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Schedule {visit.patient.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-600 font-medium">Date</label>
            <input value={today} disabled className="w-full mt-1 border border-gray-200 rounded-lg p-2 text-sm bg-gray-50" />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-medium">Start time (24-hour)</label>
            <input
              type="time"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className={`w-full mt-1 border rounded-lg p-2 text-sm ${conflict ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
            />
          </div>
          <div className="text-xs text-gray-500">
            Duration {visit.durationMinutes} min — end time: {fmtHHMM(endMinutes)}
          </div>

          {/* Conflict warning */}
          {conflict && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700">
              <svg className="w-3.5 h-3.5 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              <span>
                This time overlaps with <strong>{conflict.patient.name}</strong> at{' '}
                {conflict.startTime!.split('T')[1].slice(0, 5)}.
              </span>
            </div>
          )}

          {/* Visit sequence preview */}
          {sequence.length > 0 && (
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5">Visit sequence</p>
              <ol className="space-y-1 border border-gray-100 rounded-lg p-2 bg-gray-50">
                {sequence.map((row, i) => {
                  const time = row.isNew
                    ? start
                    : row.visit.startTime?.split('T')[1]?.slice(0, 5) ?? '—';
                  return (
                    <li
                      key={row.visit.id}
                      className={`flex items-center gap-2 px-2 py-1 rounded text-xs ${row.isNew ? 'bg-green-50 border border-green-200' : ''}`}
                    >
                      <span className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[10px] font-bold ${row.isNew ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                        {i + 1}
                      </span>
                      <span className="tabular-nums text-gray-500 w-10">{time}</span>
                      <span className="flex-1 truncate text-gray-800">{row.visit.patient.name}</span>
                      <span className="text-gray-400 shrink-0">{row.visit.serviceCode}</span>
                      {row.isNew && (
                        <span className="bg-green-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0">NEW</span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {/* Compact route map */}
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5">Route preview</p>
            <CompactRouteMap sequence={sequence} newVisitId={visit.id} />
          </div>
        </div>
        <DialogFooter>
          <button onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button
            onClick={submit}
            disabled={!!conflict}
            className={`px-4 py-2 text-sm font-medium rounded-lg ${conflict ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
          >Confirm & Schedule Visit</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
