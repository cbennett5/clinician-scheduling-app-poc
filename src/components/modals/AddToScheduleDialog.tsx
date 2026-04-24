import { useState } from 'react';
import type { ScheduleExceptionType } from '@/state/scheduleStore';
import { useSchedule } from '@/state/scheduleStore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

const EXCEPTION_TYPES: { value: ScheduleExceptionType; label: string }[] = [
  { value: 'stop', label: 'Stop' },
  { value: 'pto', label: 'PTO' },
  { value: 'sick', label: 'Sick' },
  { value: 'training', label: 'Training' },
  { value: 'modified_hours', label: 'Modified Hours' },
  { value: 'other', label: 'Other' },
];

// ---------------------------------------------------------------------------
// Field components
// ---------------------------------------------------------------------------

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-medium text-gray-700 mb-1">{children}</p>;
}

function TextInput({
  value,
  onChange,
  placeholder,
  required,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  );
}

function DateInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div>
      <Label>{label}</Label>
      <input
        type="date"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}

function TimeInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div>
      <Label>{label}</Label>
      <input
        type="time"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}

function NotesArea({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label>Notes (optional)</Label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={3}
        placeholder="Any additional notes..."
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Field groups per type
// ---------------------------------------------------------------------------

interface FieldState {
  startDate: string;
  endDate: string;
  fullDay: boolean;
  startTime: string;
  endTime: string;
  description: string;
  address: string;
  durationMinutes: string;
  productivityTargetOverride: string;
  notes: string;
}

function StopFields({ fields, setFields }: { fields: FieldState; setFields: React.Dispatch<React.SetStateAction<FieldState>> }) {
  return (
    <div className="space-y-3">
      <DateInput label="Date" value={fields.startDate} onChange={v => setFields(f => ({ ...f, startDate: v }))} />
      <div>
        <Label>Stop Description *</Label>
        <TextInput
          value={fields.description}
          onChange={v => setFields(f => ({ ...f, description: v }))}
          placeholder="e.g., Pick up supplies"
          required
        />
      </div>
      <div>
        <Label>Address *</Label>
        <TextInput
          value={fields.address}
          onChange={v => setFields(f => ({ ...f, address: v }))}
          placeholder="123 Main St, City, TX"
          required
        />
      </div>
      <div>
        <Label>Duration (minutes)</Label>
        <input
          type="number"
          min={1}
          value={fields.durationMinutes}
          onChange={e => setFields(f => ({ ...f, durationMinutes: e.target.value }))}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <NotesArea value={fields.notes} onChange={v => setFields(f => ({ ...f, notes: v }))} />
    </div>
  );
}

function RangeFields({
  fields,
  setFields,
  requireDescription,
}: {
  fields: FieldState;
  setFields: React.Dispatch<React.SetStateAction<FieldState>>;
  requireDescription?: boolean;
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <DateInput label="Start Date *" value={fields.startDate} onChange={v => setFields(f => ({ ...f, startDate: v }))} />
        <DateInput label="End Date *" value={fields.endDate} onChange={v => setFields(f => ({ ...f, endDate: v }))} />
      </div>

      {/* Full / Partial day toggle */}
      <div>
        <Label>Day Type</Label>
        <div className="flex gap-2">
          {(['Full day', 'Partial day'] as const).map(opt => {
            const isFullDay = opt === 'Full day';
            const active = isFullDay === fields.fullDay;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setFields(f => ({ ...f, fullDay: isFullDay }))}
                className={`flex-1 text-sm py-1.5 rounded-lg border font-medium transition-colors ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {!fields.fullDay && (
        <div className="grid grid-cols-2 gap-3">
          <TimeInput label="Start Time" value={fields.startTime} onChange={v => setFields(f => ({ ...f, startTime: v }))} />
          <TimeInput label="End Time" value={fields.endTime} onChange={v => setFields(f => ({ ...f, endTime: v }))} />
        </div>
      )}

      {requireDescription && (
        <div>
          <Label>Description *</Label>
          <TextInput
            value={fields.description}
            onChange={v => setFields(f => ({ ...f, description: v }))}
            placeholder="Brief description"
            required
          />
        </div>
      )}

      <NotesArea value={fields.notes} onChange={v => setFields(f => ({ ...f, notes: v }))} />
    </div>
  );
}

function ModifiedHoursFields({ fields, setFields }: { fields: FieldState; setFields: React.Dispatch<React.SetStateAction<FieldState>> }) {
  return (
    <div className="space-y-3">
      <DateInput label="Date *" value={fields.startDate} onChange={v => setFields(f => ({ ...f, startDate: v }))} />
      <div className="grid grid-cols-2 gap-3">
        <TimeInput label="Modified Start Time *" value={fields.startTime} onChange={v => setFields(f => ({ ...f, startTime: v }))} />
        <TimeInput label="Modified End Time *" value={fields.endTime} onChange={v => setFields(f => ({ ...f, endTime: v }))} />
      </div>
      <div>
        <Label>Productivity Target Override (optional)</Label>
        <input
          type="number"
          min={0}
          value={fields.productivityTargetOverride}
          onChange={e => setFields(f => ({ ...f, productivityTargetOverride: e.target.value }))}
          placeholder="e.g. 4"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <NotesArea value={fields.notes} onChange={v => setFields(f => ({ ...f, notes: v }))} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function isValid(type: ScheduleExceptionType, fields: FieldState): boolean {
  if (type === 'stop') {
    return !!fields.startDate && !!fields.description.trim() && !!fields.address.trim();
  }
  if (type === 'modified_hours') {
    return !!fields.startDate && !!fields.startTime && !!fields.endTime;
  }
  if (type === 'other') {
    return !!fields.startDate && !!fields.description.trim();
  }
  // pto / sick / training
  return !!fields.startDate && !!fields.endDate;
}

// ---------------------------------------------------------------------------
// Main dialog
// ---------------------------------------------------------------------------

const TODAY_ISO = '2026-04-24';

const defaultFields = (): FieldState => ({
  startDate: TODAY_ISO,
  endDate: '',
  fullDay: true,
  startTime: '',
  endTime: '',
  description: '',
  address: '',
  durationMinutes: '30',
  productivityTargetOverride: '',
  notes: '',
});

interface AddToScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddToScheduleDialog({ open, onOpenChange }: AddToScheduleDialogProps) {
  const { dispatch } = useSchedule();
  const [exType, setExType] = useState<ScheduleExceptionType>('stop');
  const [fields, setFields] = useState<FieldState>(defaultFields);
  const [submitted, setSubmitted] = useState(false);

  const handleClose = (val: boolean) => {
    if (!val) {
      setFields(defaultFields());
      setExType('stop');
      setSubmitted(false);
    }
    onOpenChange(val);
  };

  const handleSubmit = () => {
    if (!isValid(exType, fields)) return;

    dispatch({
      type: 'ADD_SCHEDULE_EXCEPTION',
      exception: {
        id: 'exc-' + Date.now(),
        type: exType,
        startDate: fields.startDate,
        endDate: fields.endDate || undefined,
        fullDay: exType !== 'stop' && exType !== 'modified_hours' ? fields.fullDay : undefined,
        startTime: fields.startTime || undefined,
        endTime: fields.endTime || undefined,
        description: fields.description || undefined,
        address: fields.address || undefined,
        durationMinutes: fields.durationMinutes ? Number(fields.durationMinutes) : undefined,
        productivityTargetOverride: fields.productivityTargetOverride
          ? Number(fields.productivityTargetOverride)
          : undefined,
        notes: fields.notes || undefined,
      },
    });

    setSubmitted(true);
  };

  const valid = isValid(exType, fields);

  if (submitted) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Exception Added</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600 mt-2">
            Your exception has been saved to state. It will appear on the affected days once the
            day-rendering polish is complete.
          </p>
          <DialogFooter>
            <button
              onClick={() => handleClose(false)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
            >
              Done
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add to Schedule</DialogTitle>
        </DialogHeader>

        {/* Type selector */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {EXCEPTION_TYPES.map(t => (
            <button
              key={t.value}
              type="button"
              onClick={() => setExType(t.value)}
              className={`px-3 py-1 text-sm rounded-full border font-medium transition-colors ${
                exType === t.value
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="h-px bg-gray-100 mb-4" />

        {/* Field group */}
        {exType === 'stop' && <StopFields fields={fields} setFields={setFields} />}
        {(exType === 'pto' || exType === 'sick' || exType === 'training') && (
          <RangeFields fields={fields} setFields={setFields} />
        )}
        {exType === 'modified_hours' && <ModifiedHoursFields fields={fields} setFields={setFields} />}
        {exType === 'other' && <RangeFields fields={fields} setFields={setFields} requireDescription />}

        <DialogFooter className="mt-6 flex justify-between">
          <button
            type="button"
            onClick={() => handleClose(false)}
            className="text-sm text-gray-600 hover:text-gray-800 font-medium px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!valid}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium px-5 py-2 rounded-lg"
          >
            Add to Schedule
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
