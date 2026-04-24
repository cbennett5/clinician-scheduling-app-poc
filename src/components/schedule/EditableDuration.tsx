import { useState, useRef, useEffect } from 'react';
import { useSchedule } from '@/state/scheduleStore';

export function EditableDuration({ visitId, durationMinutes }: { visitId: string; durationMinutes: number }) {
  const { dispatch } = useSchedule();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(durationMinutes));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const commit = () => {
    const next = parseInt(draft, 10);
    if (!Number.isNaN(next) && next >= 5 && next <= 240 && next !== durationMinutes) {
      dispatch({ type: 'SET_DURATION', visitId, durationMinutes: next });
    } else {
      setDraft(String(durationMinutes));
    }
    setEditing(false);
  };

  const cancel = () => {
    setDraft(String(durationMinutes));
    setEditing(false);
  };

  if (editing) {
    return (
      <span className="inline-flex items-center gap-1">
        <input
          ref={inputRef}
          type="number"
          min={5}
          max={240}
          step={5}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') cancel();
          }}
          className="w-14 border border-blue-400 rounded px-1 py-0 text-xs"
        />
        <span className="text-xs text-gray-500">min</span>
      </span>
    );
  }

  return (
    <button
      onClick={() => setEditing(true)}
      title="Click to edit duration"
      className="text-xs text-gray-500 hover:text-blue-600 hover:underline cursor-pointer"
    >
      {durationMinutes} min
    </button>
  );
}
