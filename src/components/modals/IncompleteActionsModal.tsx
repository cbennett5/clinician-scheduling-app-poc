import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useSchedule } from '@/state/scheduleStore';
import type { BuddyCode } from '@/data/types';
import { AlertTriangle, Check } from 'lucide-react';

export function IncompleteActionsModal({
  open, onOpenChange, visitId, codes, onAllDone,
}: {
  open: boolean;
  onOpenChange: (b: boolean) => void;
  visitId: string;
  codes: BuddyCode[];
  /** Optional callback when all codes have been attested via this modal — typically used to advance the visit lifecycle. */
  onAllDone?: () => void;
}) {
  const { dispatch } = useSchedule();
  const unattested = codes.filter(c => !c.attested);
  const attested = codes.filter(c => c.attested);

  const handleAttestAll = () => {
    for (const c of unattested) {
      dispatch({ type: 'ATTEST_CODE', visitId, code: c.code });
    }
  };
  const handleAttestOne = (code: string) => {
    dispatch({ type: 'ATTEST_CODE', visitId, code });
  };

  // When all codes are attested, give the user a "Now mark complete" button.
  const allDone = unattested.length === 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Required actions still pending
          </DialogTitle>
          <DialogDescription>
            {allDone
              ? 'All required actions are now attested. You can complete the visit.'
              : `${unattested.length} of ${codes.length} required actions still need to be attested before you can complete the visit.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 max-h-72 overflow-y-auto -mx-1 px-1">
          {codes.map(c => (
            <div key={c.code} className={`flex items-start gap-3 p-3 border rounded-lg ${c.attested ? 'border-emerald-200 bg-emerald-50' : 'border-gray-200'}`}>
              <button
                onClick={() => !c.attested && handleAttestOne(c.code)}
                disabled={c.attested}
                className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${c.attested ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'}`}
                title={c.attested ? 'Already attested' : 'Tap to attest'}
              >
                {c.attested && <Check className="w-3 h-3 text-white" />}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-gray-900">{c.name}</span>
                  <span className="font-mono text-xs bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded shrink-0">{c.code}</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{c.description}</p>
              </div>
            </div>
          ))}
        </div>

        {!allDone && unattested.length > 1 && (
          <button
            onClick={handleAttestAll}
            className="mt-2 text-xs text-blue-600 font-medium hover:underline"
          >
            Attest all {unattested.length} remaining
          </button>
        )}

        <p className="text-xs text-gray-400 mt-3">
          {attested.length} of {codes.length} attested
        </p>

        <DialogFooter>
          <button onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg">
            Close
          </button>
          {allDone && onAllDone && (
            <button
              onClick={() => { onAllDone(); onOpenChange(false); }}
              className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              Complete visit
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
