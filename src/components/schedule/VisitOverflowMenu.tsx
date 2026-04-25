import { useState } from 'react';
import type { Visit } from '@/data/types';
import { useSchedule } from '@/state/scheduleStore';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { MoreVertical, FileText, ExternalLink } from 'lucide-react';
import { MileageModal } from '@/components/modals/MileageModal';
import { MarkMissedModal } from '@/components/modals/MarkMissedModal';
import { CancelVisitModal } from '@/components/modals/CancelVisitModal';
import { ChartingHandoffModal } from '@/components/modals/ChartingHandoffModal';

export function VisitOverflowMenu({ visit, triggerClassName }: { visit: Visit; triggerClassName?: string }) {
  const { dispatch } = useSchedule();
  const [mileageOpen, setMileageOpen] = useState(false);
  const [missedOpen, setMissedOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [openVisitOpen, setOpenVisitOpen] = useState(false);
  const [viewDocsOpen, setViewDocsOpen] = useState(false);

  const canRevert = visit.state !== 'scheduled' && visit.state !== 'unscheduled' && visit.state !== 'missed' && visit.state !== 'canceled';
  const canClearTime = visit.state === 'scheduled';

  return (
    <>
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
          <DropdownMenuItem onSelect={() => setOpenVisitOpen(true)}>
            <ExternalLink className="w-3.5 h-3.5 mr-2 text-blue-600 inline" /> Open Visit
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setViewDocsOpen(true)}>
            <FileText className="w-3.5 h-3.5 mr-2 text-gray-500 inline" /> View Documentation
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setMileageOpen(true)}>Mileage/Drive</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setMissedOpen(true)}>Mark as Missed</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setCancelOpen(true)}>Mark as Canceled</DropdownMenuItem>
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
      <MileageModal open={mileageOpen} onOpenChange={setMileageOpen} visitId={visit.id} />
      <MarkMissedModal open={missedOpen} onOpenChange={setMissedOpen} visitId={visit.id} />
      <CancelVisitModal open={cancelOpen} onOpenChange={setCancelOpen} visitId={visit.id} />
      <ChartingHandoffModal open={openVisitOpen} onOpenChange={setOpenVisitOpen} flow="open-visit" />
      <ChartingHandoffModal open={viewDocsOpen} onOpenChange={setViewDocsOpen} flow="complete-docs" />
    </>
  );
}
