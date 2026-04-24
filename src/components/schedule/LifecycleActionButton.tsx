import type { LifecycleState } from '@/data/types';

const NEXT_LABEL: Partial<Record<LifecycleState, string>> = {
  scheduled: 'Confirm with patient',
  confirmed: 'Mark En Route',
  en_route: 'Start visit',
  in_progress: 'Complete visit',
  completed_no_docs: 'Close out visit',
};

export function LifecycleActionButton({
  state, onClick, disabled, disabledReason,
}: { state: LifecycleState; onClick: () => void; disabled?: boolean; disabledReason?: string }) {
  const label = NEXT_LABEL[state];
  if (!label) return null;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={disabled ? disabledReason : undefined}
      className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap"
    >
      {label}
    </button>
  );
}
