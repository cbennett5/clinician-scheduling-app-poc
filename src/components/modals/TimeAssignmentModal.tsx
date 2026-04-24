import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useSchedule } from '@/state/scheduleStore';
import type { Visit } from '@/data/types';

export function TimeAssignmentModal({
  open, onOpenChange, visit,
}: { open: boolean; onOpenChange: (b: boolean) => void; visit: Visit }) {
  const { dispatch } = useSchedule();
  const today = '2026-04-21';
  const [start, setStart] = useState(visit.startTime?.split('T')[1]?.slice(0, 5) ?? '09:00');

  const submit = () => {
    const [h, m] = start.split(':').map(Number);
    const startISO = `${today}T${start}`;
    const endMs = h * 60 + m + visit.durationMinutes;
    const endISO = `${today}T${String(Math.floor(endMs / 60)).padStart(2, '0')}:${String(endMs % 60).padStart(2, '0')}`;
    dispatch({ type: 'SET_TIME', visitId: visit.id, startTime: startISO, endTime: endISO });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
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
              className="w-full mt-1 border border-gray-200 rounded-lg p-2 text-sm"
            />
          </div>
          <div className="text-xs text-gray-500">Duration {visit.durationMinutes} min — end time auto-calculated.</div>
        </div>
        <DialogFooter>
          <button onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={submit} className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Confirm & Schedule Visit</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
