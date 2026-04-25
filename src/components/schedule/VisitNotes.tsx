import { useState, useRef, useEffect } from 'react';
import { useSchedule } from '@/state/scheduleStore';
import { StickyNote, Pencil } from 'lucide-react';

export function VisitNotes({ visitId, notes }: { visitId: string; notes?: string }) {
  const { dispatch } = useSchedule();
  const hasNote = !!notes && notes.trim() !== '';
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(notes ?? '');
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { setDraft(notes ?? ''); }, [notes]);
  useEffect(() => { if (editing) taRef.current?.focus(); }, [editing]);

  const commit = () => {
    dispatch({ type: 'SET_NOTES', visitId, notes: draft.trim() });
    setEditing(false);
  };

  // Editing state — text area
  if (editing) {
    return (
      <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <div className="flex items-center gap-1.5 text-xs text-yellow-800 font-medium mb-1.5">
          <StickyNote className="w-3.5 h-3.5" /> Visit Note
        </div>
        <textarea
          ref={taRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') { setDraft(notes ?? ''); setEditing(false); }
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) commit();
          }}
          placeholder="Add a visit note (e.g., patient request, prep reminder)…"
          rows={3}
          className="w-full bg-white border border-yellow-200 rounded p-2 text-sm focus:outline-none focus:border-yellow-400"
        />
        <div className="text-[11px] text-gray-500 mt-1">Cmd/Ctrl+Enter to save · Esc to cancel · click outside to save</div>
      </div>
    );
  }

  // Has a saved note — visible on main card with edit affordance
  if (hasNote) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="mt-3 w-full text-left bg-yellow-50 border border-yellow-200 rounded-lg p-3 hover:border-yellow-300 group"
      >
        <div className="flex items-center justify-between gap-2 text-xs text-yellow-800 font-medium mb-1">
          <span className="flex items-center gap-1.5">
            <StickyNote className="w-3.5 h-3.5" /> Visit Note
          </span>
          <Pencil className="w-3 h-3 text-gray-400 group-hover:text-gray-600" />
        </div>
        <p className="text-sm text-gray-800 whitespace-pre-wrap">{notes}</p>
      </button>
    );
  }

  // No note yet — minimal "+ Add a note" affordance
  return (
    <button
      onClick={() => setEditing(true)}
      className="mt-3 inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600 hover:underline"
    >
      <StickyNote className="w-3.5 h-3.5" /> + Add visit note
    </button>
  );
}
