import { useState, useMemo, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useSchedule } from '@/state/scheduleStore';
import type { Visit } from '@/data/types';
import { formatTimeOfDay } from '@/lib/formatTime';
import { ChevronUp, ChevronDown, GripVertical } from 'lucide-react';

const NEW_ID = '__NEW__';

export function AcceptInsertModal({
  open, onOpenChange, visit,
}: { open: boolean; onOpenChange: (b: boolean) => void; visit: Visit }) {
  const { state, dispatch } = useSchedule();
  const dayVisits = state.todayVisits;

  // Build a working list with the new visit inserted at the end by default.
  const initialList = useMemo(() => {
    const ids = dayVisits.map(v => v.id);
    return [...ids, NEW_ID];
  }, [dayVisits]);

  const [orderedIds, setOrderedIds] = useState<string[]>(initialList);

  // Re-init when the modal opens — ensures fresh order if the day's visits changed
  // while the modal was previously closed.
  useEffect(() => {
    if (open) setOrderedIds(initialList);
  }, [open, initialList]);

  const move = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= orderedIds.length) return;
    const next = [...orderedIds];
    [next[idx], next[target]] = [next[target], next[idx]];
    setOrderedIds(next);
  };

  const handleConfirm = () => {
    const insertAt = orderedIds.indexOf(NEW_ID);
    dispatch({ type: 'ACCEPT_VISIT', visitId: visit.id, insertAt });
    onOpenChange(false);
  };

  const visitsById = useMemo(() => {
    const m = new Map<string, Visit>();
    for (const v of dayVisits) m.set(v.id, v);
    return m;
  }, [dayVisits]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Where in your day?</DialogTitle>
          <DialogDescription>
            Choose where to insert <strong>{visit.patient.name}</strong> in today's order. Use the up/down arrows to move them. You can adjust the exact start time after.
          </DialogDescription>
        </DialogHeader>

        <ol className="space-y-1.5 max-h-80 overflow-y-auto -mx-1 px-1">
          {orderedIds.map((id, idx) => {
            const isNew = id === NEW_ID;
            const v = isNew ? visit : visitsById.get(id);
            if (!v) return null;
            const time = isNew ? '—' : formatTimeOfDay(v.startTime);
            return (
              <li
                key={id}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
                  isNew
                    ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-200'
                    : 'bg-white border-gray-200'
                }`}
              >
                <GripVertical className="w-4 h-4 text-gray-300 shrink-0" />
                <span className="text-xs text-gray-500 tabular-nums w-16 shrink-0">{time}</span>
                <span className={`text-sm flex-1 min-w-0 ${isNew ? 'font-semibold text-emerald-900' : 'text-gray-900'}`}>
                  {v.patient.name}
                  {isNew && <span className="ml-2 text-[10px] uppercase tracking-wide bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold">NEW</span>}
                </span>
                <span className="text-[10px] text-gray-400 hidden sm:inline">{v.serviceCode}</span>
                <div className="flex flex-col">
                  <button
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="p-0.5 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                  ><ChevronUp className="w-3.5 h-3.5 text-gray-500" /></button>
                  <button
                    onClick={() => move(idx, 1)}
                    disabled={idx === orderedIds.length - 1}
                    aria-label="Move down"
                    className="p-0.5 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                  ><ChevronDown className="w-3.5 h-3.5 text-gray-500" /></button>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="text-[11px] text-gray-400 italic mt-2">
          POC note: real product would support drag-and-drop reordering in addition to the up/down arrows.
        </p>

        <DialogFooter>
          <button onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
          >Accept & Insert</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
