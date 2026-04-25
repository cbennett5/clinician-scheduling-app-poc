import { useState } from 'react';
import { ChevronLeft, ChevronRight, Bell, Plus } from 'lucide-react';
import { useSchedule } from '@/state/scheduleStore';
import { AddToScheduleDialog } from '@/components/modals/AddToScheduleDialog';
import { MonthCalendarModal } from '@/components/calendar/MonthCalendarModal';
import { useIsMobile } from '@/viewport/ViewportContext';

const TODAY_ISO = '2026-04-21';

function formatDate(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function PageHeader() {
  const { state, dispatch } = useSchedule();
  const isMobile = useIsMobile();
  const isToday = state.currentDate === TODAY_ISO;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const dateNav = (
    <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg px-2 py-1">
      <button
        onClick={() => dispatch({ type: 'GO_TO_RELATIVE_DAY', offset: -1 })}
        className="p-1 hover:bg-gray-100 rounded"
        aria-label="Previous day"
      ><ChevronLeft className="w-4 h-4" /></button>
      <button
        onClick={() => setCalendarOpen(true)}
        className="text-sm font-medium tabular-nums hover:text-blue-600 transition-colors px-1"
        title="Open month calendar"
        aria-label="Open month calendar"
      >
        {formatDate(state.currentDate)}
      </button>
      <button
        onClick={() => dispatch({ type: 'GO_TO_RELATIVE_DAY', offset: 1 })}
        className="p-1 hover:bg-gray-100 rounded"
        aria-label="Next day"
      ><ChevronRight className="w-4 h-4" /></button>
    </div>
  );

  return (
    <>
      {isMobile ? (
        <div className="mb-4">
          <h1 className="text-xl font-semibold text-gray-900">My Schedule</h1>
          {!isToday && (
            <button
              onClick={() => dispatch({ type: 'SET_CURRENT_DATE', date: TODAY_ISO })}
              className="text-xs text-blue-600 hover:underline"
            >← Back to Today</button>
          )}
          <div className="flex items-center justify-between gap-2 mt-3">
            {dateNav}
            <div className="flex items-center gap-1">
              <button className="p-2 hover:bg-gray-100 rounded-lg" aria-label="Notifications"><Bell className="w-5 h-5 text-gray-600" /></button>
              <button
                onClick={() => setDialogOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium p-2 rounded-lg flex items-center gap-1"
                aria-label="Add stop"
              >
                <Plus className="w-4 h-4" /> Stop
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">My Schedule</h1>
            <p className="text-sm text-gray-500 mt-1">Manage your daily visits and availability</p>
            {!isToday && (
              <button
                onClick={() => dispatch({ type: 'SET_CURRENT_DATE', date: TODAY_ISO })}
                className="text-xs text-blue-600 hover:underline mt-1"
              >← Back to Today</button>
            )}
          </div>
          <div className="flex items-center gap-3">
            {dateNav}
            <button className="p-2 hover:bg-gray-100 rounded-lg" aria-label="Notifications"><Bell className="w-5 h-5 text-gray-600" /></button>
            <button
              onClick={() => setDialogOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Stop
            </button>
          </div>
        </div>
      )}
      <AddToScheduleDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      <MonthCalendarModal
        open={calendarOpen}
        onOpenChange={setCalendarOpen}
        initialDate={state.currentDate}
      />
    </>
  );
}
