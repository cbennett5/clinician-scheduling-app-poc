import type { LifecycleState } from '@/data/types';

const NEXT_LABEL: Partial<Record<LifecycleState, { full: string; compact: string }>> = {
  scheduled:         { full: 'Mark Confirmed',              compact: 'Mark Confirmed' },
  confirmed:         { full: 'Mark En Route',               compact: 'Mark En Route' },
  en_route:          { full: 'Mark In Progress',            compact: 'Mark In Progress' },
  in_progress:       { full: 'Mark Complete',               compact: 'Mark Complete' },
  completed_no_docs: { full: 'Mark Documentation Complete', compact: 'Mark Docs Complete' },
};

export function LifecycleActionButton({
  state, onClick, disabled, disabledReason, compact = false, fullWidth = false,
}: {
  state: LifecycleState;
  onClick: () => void;
  disabled?: boolean;
  disabledReason?: string;
  compact?: boolean;
  fullWidth?: boolean;
}) {
  const cfg = NEXT_LABEL[state];
  if (!cfg) return null;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={disabled ? disabledReason : undefined}
      className={`bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap ${fullWidth ? 'w-full' : ''}`}
    >
      {compact ? cfg.compact : cfg.full}
    </button>
  );
}
