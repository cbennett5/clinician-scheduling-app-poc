import type { Visit } from '@/data/types';
import { useSchedule } from '@/state/scheduleStore';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { MoreVertical, FileText, ExternalLink } from 'lucide-react';

export function VisitOverflowMenu({ visit, triggerClassName }: { visit: Visit; triggerClassName?: string }) {
  const { dispatch } = useSchedule();

  const openModal = (modalType: 'mileage' | 'missed' | 'cancel' | 'open-visit' | 'view-docs') =>
    dispatch({ type: 'OPEN_VISIT_MODAL', modalType, visitId: visit.id });

  const canRevert = visit.state !== 'scheduled' && visit.state !== 'unscheduled' && visit.state !== 'missed' && visit.state !== 'canceled';
  const canClearTime = visit.state === 'scheduled';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={triggerClassName ?? 'p-1.5 hover:bg-gray-100 rounded'}
          aria-label="More actions"
        >
          <MoreVertical className="w-4 h-4 text-gray-500" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => openModal('open-visit')}>
          <ExternalLink className="w-3.5 h-3.5 mr-2 text-blue-600 inline" /> Open Visit
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => openModal('view-docs')}>
          <FileText className="w-3.5 h-3.5 mr-2 text-gray-500 inline" /> View Documentation
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => openModal('mileage')}>Mileage/Drive</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => openModal('missed')}>Mark as Missed</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => openModal('cancel')}>Mark as Canceled</DropdownMenuItem>
        {canRevert && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => dispatch({ type: 'REVERT_STATE', visitId: visit.id })}>Revert status</DropdownMenuItem>
          </>
        )}
        {canClearTime && (
          <DropdownMenuItem onSelect={() => dispatch({ type: 'CLEAR_TIME', visitId: visit.id })}>Clear time assignment</DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
