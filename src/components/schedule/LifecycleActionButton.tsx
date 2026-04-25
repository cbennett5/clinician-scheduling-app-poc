import type { LifecycleState } from '@/data/types';

const NEXT_LABEL: Partial<Record<LifecycleState, { full: string; compact: string }>> = {
  scheduled:         { full: 'Confirm with patient', compact: 'Confirm' },
  confirmed:         { full: 'Mark En Route',        compact: 'En route' },
  en_route:          { full: 'Start visit',          compact: 'Start' },
  in_progress:       { full: 'Complete visit',       compact: 'Complete' },
  completed_no_docs: { full: 'Mark documentation complete', compact: 'Mark complete' },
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
