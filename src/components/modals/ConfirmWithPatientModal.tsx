import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import type { ConfirmationMethod } from '@/data/types';
import { useSchedule } from '@/state/scheduleStore';

const METHODS: { value: ConfirmationMethod; label: string }[] = [
  { value: 'phone', label: 'Phone call' },
  { value: 'text', label: 'Text message' },
  { value: 'in_person', label: 'In-person / previous visit' },
  { value: 'other', label: 'Other (notes required)' },
];

export function ConfirmWithPatientModal({
  open, onOpenChange, visitId,
}: { open: boolean; onOpenChange: (b: boolean) => void; visitId: string }) {
  const { dispatch } = useSchedule();
  const [method, setMethod] = useState<ConfirmationMethod | null>(null);
  const [notes, setNotes] = useState('');
  const isOtherWithoutNotes = method === 'other' && notes.trim() === '';
  const disabled = !method || isOtherWithoutNotes;

  const submit = () => {
    if (disabled || !method) return;
    dispatch({ type: 'CONFIRM_VISIT', visitId, method, notes });
    onOpenChange(false);
    setMethod(null);
    setNotes('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm visit with patient</DialogTitle>
          <DialogDescription>How did you confirm this visit with the patient?</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {METHODS.map(m => (
            <label
              key={m.value}
              className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer ${method === m.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}
            >
              <input
                type="radio"
                name="method"
                checked={method === m.value}
                onChange={() => setMethod(m.value)}
                className="text-blue-600"
              />
              <span className="text-sm text-gray-900">{m.label}</span>
            </label>
          ))}
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={method === 'other' ? 'Required' : 'Additional notes (optional)'}
          className="w-full mt-3 border border-gray-200 rounded-lg p-2 text-sm"
          rows={2}
        />
        <DialogFooter>
          <button
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
          >Cancel</button>
          <button
            onClick={submit}
            disabled={disabled}
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg"
          >Confirm</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
