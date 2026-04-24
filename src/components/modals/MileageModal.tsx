import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useSchedule } from '@/state/scheduleStore';

export function MileageModal({
  open, onOpenChange, visitId,
}: { open: boolean; onOpenChange: (b: boolean) => void; visitId: string }) {
  const { dispatch } = useSchedule();
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [distance, setDistance] = useState('');
  const [payMethod, setPayMethod] = useState<'actual' | 'company'>('actual');
  const [noMileage, setNoMileage] = useState(false);

  const disabled = !noMileage && (!start || !end || !distance);

  const submit = () => {
    if (disabled) return;
    dispatch({
      type: 'SET_MILEAGE', visitId,
      mileage: noMileage
        ? { driveStart: '', driveEnd: '', distanceMiles: 0, payMethod, noMileage: true }
        : { driveStart: start, driveEnd: end, distanceMiles: parseFloat(distance), payMethod },
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit drive mileage</DialogTitle>
          <DialogDescription>Provide drive start, drive end, and distance — or select no mileage.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-600 font-medium">Drive Start</label>
            <input type="datetime-local" value={start} onChange={e => setStart(e.target.value)} disabled={noMileage} className="w-full mt-1 border border-gray-200 rounded-lg p-2 text-sm disabled:bg-gray-50" />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-medium">Drive End</label>
            <input type="datetime-local" value={end} onChange={e => setEnd(e.target.value)} disabled={noMileage} className="w-full mt-1 border border-gray-200 rounded-lg p-2 text-sm disabled:bg-gray-50" />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-medium">Distance (Miles)</label>
            <input type="number" step="0.1" value={distance} onChange={e => setDistance(e.target.value)} disabled={noMileage} className="w-full mt-1 border border-gray-200 rounded-lg p-2 text-sm disabled:bg-gray-50" />
          </div>
          <div>
            <label className="text-xs text-gray-600 font-medium">Mileage Pay Method</label>
            <div className="flex gap-2 mt-1">
              {(['actual', 'company'] as const).map(opt => (
                <label key={opt} className={`flex-1 flex items-center gap-2 p-2 border rounded-lg cursor-pointer ${payMethod === opt ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                  <input type="radio" checked={payMethod === opt} onChange={() => setPayMethod(opt)} />
                  <span className="text-sm">{opt === 'actual' ? 'Actual Mileage' : 'Company Vehicle'}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="border border-gray-200 rounded-lg p-3">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={noMileage} onChange={e => setNoMileage(e.target.checked)} />
              No mileage to report
            </label>
          </div>
        </div>
        <DialogFooter>
          <button onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={submit} disabled={disabled} className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg">Save</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
