import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSchedule } from '@/state/scheduleStore';
import type { VisitRestriction } from '@/state/scheduleStore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useIsMobile } from '@/viewport/ViewportContext';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const VISIT_TYPE_OPTIONS = [
  'All visit types',
  'SOC',
  'ROC',
  'Recertification',
  'Discharge',
  'SN11',
  'PT30',
  'OT40',
] as const;

// ---------------------------------------------------------------------------
// Add / Edit Restriction Dialog
// ---------------------------------------------------------------------------

interface RestrictionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: VisitRestriction;
  onSave: (r: VisitRestriction) => void;
}

function RestrictionDialog({ open, onOpenChange, initial, onSave }: RestrictionDialogProps) {
  const [visitType, setVisitType] = useState(initial?.visitType ?? 'All visit types');
  const [scope, setScope] = useState<'daily' | 'weekly'>(initial?.scope ?? 'daily');
  const [maxCount, setMaxCount] = useState(initial?.maxCount ?? 1);
  const [notes, setNotes] = useState(initial?.notes ?? '');

  // Reset when dialog opens with a new initial value
  const handleOpenChange = (val: boolean) => {
    if (val) {
      setVisitType(initial?.visitType ?? 'All visit types');
      setScope(initial?.scope ?? 'daily');
      setMaxCount(initial?.maxCount ?? 1);
      setNotes(initial?.notes ?? '');
    }
    onOpenChange(val);
  };

  const isValid = visitType.trim().length > 0 && maxCount >= 0;

  const handleSave = () => {
    if (!isValid) return;
    onSave({
      id: initial?.id ?? 'vr-' + Date.now(),
      visitType,
      scope,
      maxCount,
      active: initial?.active ?? true,
      notes: notes || undefined,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initial ? 'Edit Restriction' : 'Add Restriction'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* Visit type */}
          <div>
            <p className="text-xs font-medium text-gray-700 mb-1">Visit Type *</p>
            <select
              value={visitType}
              onChange={e => setVisitType(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {VISIT_TYPE_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* Scope */}
          <div>
            <p className="text-xs font-medium text-gray-700 mb-2">Scope *</p>
            <div className="flex gap-4">
              {(['daily', 'weekly'] as const).map(s => (
                <label key={s} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="scope"
                    value={s}
                    checked={scope === s}
                    onChange={() => setScope(s)}
                    className="accent-blue-600"
                  />
                  <span className="text-sm text-gray-700 capitalize">{s}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Max count stepper */}
          <div>
            <p className="text-xs font-medium text-gray-700 mb-1">Max Count *</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMaxCount(c => Math.max(0, c - 1))}
                className="w-8 h-8 rounded-lg border border-gray-300 flex items-center justify-center text-gray-700 hover:bg-gray-50 font-semibold"
              >
                −
              </button>
              <span className="text-sm font-semibold text-gray-900 w-6 text-center">{maxCount}</span>
              <button
                type="button"
                onClick={() => setMaxCount(c => c + 1)}
                className="w-8 h-8 rounded-lg border border-gray-300 flex items-center justify-center text-gray-700 hover:bg-gray-50 font-semibold"
              >
                +
              </button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <p className="text-xs font-medium text-gray-700 mb-1">Notes (optional)</p>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              placeholder="Any additional context..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>
        </div>

        <DialogFooter>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="text-sm text-gray-600 hover:text-gray-800 font-medium px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!isValid}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium px-5 py-2 rounded-lg"
          >
            Save Restriction
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Restriction row — desktop horizontal flex
// ---------------------------------------------------------------------------

interface RestrictionRowProps {
  restriction: VisitRestriction;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function RestrictionRow({ restriction, onToggle, onEdit, onDelete }: RestrictionRowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (confirmDelete) {
      onDelete();
      setConfirmDelete(false);
    } else {
      setConfirmDelete(true);
    }
  };

  return (
    <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 text-sm">
      {/* Visit type pill */}
      <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap">
        {restriction.visitType}
      </span>

      {/* Scope pill */}
      <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${
        restriction.scope === 'daily'
          ? 'bg-orange-100 text-orange-700'
          : 'bg-purple-100 text-purple-700'
      }`}>
        {restriction.scope === 'daily' ? 'Daily' : 'Weekly'}
      </span>

      {/* Max count */}
      <span className="text-gray-700 font-medium whitespace-nowrap">Max {restriction.maxCount}</span>

      {/* Notes */}
      {restriction.notes && (
        <span className="text-gray-400 text-xs truncate max-w-[150px]">· {restriction.notes}</span>
      )}

      <div className="ml-auto flex items-center gap-4">
        {/* Active toggle */}
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium ${restriction.active ? 'text-green-700' : 'text-gray-400'}`}>
            {restriction.active ? 'Active' : 'Inactive'}
          </span>
          <button
            type="button"
            onClick={onToggle}
            className={`w-8 h-4 rounded-full relative transition-colors ${
              restriction.active ? 'bg-green-500' : 'bg-gray-300'
            }`}
            aria-label={restriction.active ? 'Deactivate' : 'Activate'}
          >
            <div
              className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform ${
                restriction.active ? 'translate-x-4' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* Actions */}
        <button
          onClick={onEdit}
          className="text-xs text-blue-500 hover:underline"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          className={`text-xs hover:underline ${confirmDelete ? 'text-red-600 font-semibold' : 'text-red-400'}`}
        >
          {confirmDelete ? 'Confirm?' : 'Delete'}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Restriction card — mobile stacked layout
// ---------------------------------------------------------------------------

function RestrictionCard({ restriction, onToggle, onEdit, onDelete }: RestrictionRowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (confirmDelete) {
      onDelete();
      setConfirmDelete(false);
    } else {
      setConfirmDelete(true);
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl px-3 py-3 text-sm space-y-2">
      {/* Header: visit type as title */}
      <p className="font-semibold text-gray-900 text-sm">{restriction.visitType}</p>

      {/* Pills row: scope + max + active */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
          restriction.scope === 'daily'
            ? 'bg-orange-100 text-orange-700'
            : 'bg-purple-100 text-purple-700'
        }`}>
          {restriction.scope === 'daily' ? 'Daily' : 'Weekly'}
        </span>
        <span className="text-xs font-medium bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full">
          Max {restriction.maxCount}
        </span>
        {/* Active toggle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggle}
            className={`w-8 h-4 rounded-full relative transition-colors ${
              restriction.active ? 'bg-green-500' : 'bg-gray-300'
            }`}
            aria-label={restriction.active ? 'Deactivate' : 'Activate'}
          >
            <div
              className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform ${
                restriction.active ? 'translate-x-4' : 'translate-x-0.5'
              }`}
            />
          </button>
          <span className={`text-xs font-medium ${restriction.active ? 'text-green-700' : 'text-gray-400'}`}>
            {restriction.active ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>

      {/* Notes */}
      {restriction.notes && (
        <p className="text-gray-400 text-xs">{restriction.notes}</p>
      )}

      {/* Action buttons at bottom */}
      <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
        <button
          onClick={onEdit}
          className="text-xs text-blue-500 hover:underline font-medium"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          className={`text-xs hover:underline font-medium ${confirmDelete ? 'text-red-600 font-semibold' : 'text-red-400'}`}
        >
          {confirmDelete ? 'Confirm delete?' : 'Delete'}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function VisitRestrictionsPage() {
  const { state, dispatch } = useSchedule();
  const [addOpen, setAddOpen] = useState(false);
  const [editingRestriction, setEditingRestriction] = useState<VisitRestriction | null>(null);
  const isMobile = useIsMobile();

  const handleAdd = (r: VisitRestriction) => {
    dispatch({ type: 'ADD_VISIT_RESTRICTION', restriction: r });
  };

  const handleEdit = (r: VisitRestriction) => {
    dispatch({ type: 'UPDATE_VISIT_RESTRICTION', restriction: r });
  };

  const handleToggle = (r: VisitRestriction) => {
    dispatch({ type: 'UPDATE_VISIT_RESTRICTION', restriction: { ...r, active: !r.active } });
  };

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_VISIT_RESTRICTION', id });
  };

  return (
    <div className={`max-w-3xl mx-auto ${isMobile ? 'p-3' : 'p-6'}`}>
      {/* Back link */}
      <Link to="/schedule" className="text-sm text-blue-600 hover:underline">
        ← Back to My Schedule
      </Link>

      <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-semibold text-gray-900 mt-3`}>
        Clinician Profile — Visit Restrictions
      </h1>
      <p className="text-sm text-gray-500 mt-1">
        Set daily or weekly caps on specific visit types. Schedulers will respect these limits when
        assigning visits to you.
      </p>
      <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800">
        <strong className="font-semibold">POC mock — out of scope for V1.</strong> This screen demonstrates the shape of the feature; the V1 release will not include clinician-set visit restrictions. Per PRD §7.4, the data model is in place but the enforcement layer (scheduler warnings) is part of Part B scope.
      </div>

      {/* Info callout */}
      <div className="mt-5 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-800">
        <strong>Restrictions are optional.</strong> Use them to manage your workload for
        high-complexity or time-intensive visit types (like SOCs or OASIS visits).
      </div>

      {/* Restrictions card */}
      <div className={`bg-white border border-gray-200 rounded-2xl mt-5 ${isMobile ? 'p-3' : 'p-5'}`}>
        {state.visitRestrictions.length === 0 ? (
          <p className="text-sm text-gray-400 italic py-4 text-center">
            No restrictions configured. Add one below.
          </p>
        ) : (
          <div className="space-y-2">
            {state.visitRestrictions.map(r =>
              isMobile ? (
                <RestrictionCard
                  key={r.id}
                  restriction={r}
                  onToggle={() => handleToggle(r)}
                  onEdit={() => setEditingRestriction(r)}
                  onDelete={() => handleDelete(r.id)}
                />
              ) : (
                <RestrictionRow
                  key={r.id}
                  restriction={r}
                  onToggle={() => handleToggle(r)}
                  onEdit={() => setEditingRestriction(r)}
                  onDelete={() => handleDelete(r.id)}
                />
              )
            )}
          </div>
        )}

        <button
          onClick={() => setAddOpen(true)}
          className={`mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium border border-blue-200 rounded-lg px-4 py-2 hover:bg-blue-50 ${isMobile ? 'w-full' : ''}`}
        >
          + Add Restriction
        </button>
      </div>

      {/* Add dialog */}
      <RestrictionDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onSave={handleAdd}
      />

      {/* Edit dialog */}
      {editingRestriction && (
        <RestrictionDialog
          open={!!editingRestriction}
          onOpenChange={open => { if (!open) setEditingRestriction(null); }}
          initial={editingRestriction}
          onSave={r => { handleEdit(r); setEditingRestriction(null); }}
        />
      )}
    </div>
  );
}
