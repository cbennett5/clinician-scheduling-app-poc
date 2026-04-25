import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import type { DeclineReasonGroup } from '@/data/types';

export function ReasonModal({
  open, onOpenChange, title, subtitle, submitLabel, submitClass = 'bg-blue-600 hover:bg-blue-700',
  groups, onSubmit,
}: {
  open: boolean;
  onOpenChange: (b: boolean) => void;
  title: string;
  subtitle: string;
  submitLabel: string;
  submitClass?: string;
  groups: DeclineReasonGroup[];
  onSubmit: (reason: string, notes: string) => void;
}) {
  const [reason, setReason] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const isOther = reason === 'Other';
  const disabled = !reason || (isOther && notes.trim() === '');

  const submit = () => {
    if (disabled || !reason) return;
    onSubmit(reason, notes);
    onOpenChange(false);
    setReason(null);
    setNotes('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{subtitle}</DialogDescription>
        </DialogHeader>
        <div className="max-h-96 overflow-y-auto space-y-4 -mx-2 px-2">
          {groups.map(g => (
            <div key={g.label}>
              <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-2">{g.label}</p>
              <div className="space-y-1">
                {g.reasons.map(r => (
                  <label
                    key={r}
                    className={`flex items-center gap-3 p-2.5 border rounded-lg cursor-pointer ${reason === r ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}
                  >
                    <input
                      type="radio"
                      name="reason"
                      checked={reason === r}
                      onChange={() => setReason(r)}
                      className="text-blue-600"
                    />
                    <span className="text-sm text-gray-900">{r}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3">
          <label className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-1.5 block">
            Note to scheduler {isOther && <span className="text-red-600">*</span>}
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={isOther ? 'Required — describe the situation' : 'Optional — add any context the scheduler should know'}
            className="w-full border border-gray-200 rounded-lg p-2 text-sm"
            rows={3}
          />
        </div>
        <DialogFooter>
          <button onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={submit} disabled={disabled} className={`px-4 py-2 text-sm font-medium text-white rounded-lg disabled:bg-gray-300 ${submitClass}`}>{submitLabel}</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
