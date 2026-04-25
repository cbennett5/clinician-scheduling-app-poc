import { Clock } from 'lucide-react';
import type { CellEvent } from './calendarTypes';
import { EventPill } from './EventPill';
import { DayPopover } from './DayPopover';

interface CalendarCellProps {
  iso: string;
  currentMonth: number;
  isSelected: boolean;
  isToday: boolean;
  isDayOff: boolean;
  hasModifiedHours: boolean;
  hasException: boolean;
  events: CellEvent[];
  isMobile: boolean;
  onClick: () => void;
  onDoubleClick: () => void;
  showPopover: boolean;
  popoverSide: 'right' | 'left';
  onPopoverClose: () => void;
  onGoToDay: (iso: string) => void;
}

export function CalendarCell({
  iso,
  currentMonth,
  isSelected,
  isToday,
  isDayOff,
  hasModifiedHours,
  hasException,
  events,
  isMobile,
  onClick,
  onDoubleClick,
  showPopover,
  popoverSide,
  onPopoverClose,
  onGoToDay,
}: CalendarCellProps) {
  const parts = iso.split('-').map(Number);
  const dayNum = parts[2];
  const isPadding = parts[1] - 1 !== currentMonth;

  const maxPills = isMobile ? 1 : 3;
  const visibleEvents = events.slice(0, maxPills);
  const extraCount = events.length - maxPills;

  let cellBg = 'bg-white';
  if (isSelected) cellBg = 'bg-blue-600';
  else if (isPadding) cellBg = 'bg-gray-50';
  else if (isDayOff) cellBg = 'bg-gray-50';
  else if (hasException) cellBg = 'bg-amber-50';

  const borderClass = isToday && !isSelected
    ? 'border-2 border-blue-500'
    : 'border border-gray-150';

  const dateNumClass = isSelected
    ? 'text-white font-bold'
    : isToday
    ? 'text-blue-700 font-bold'
    : isPadding || isDayOff
    ? 'text-gray-400'
    : 'text-gray-700';

  const sizeClass = isMobile
    ? 'h-[78px] p-1 overflow-hidden'
    : 'h-[110px] p-1.5 overflow-hidden';

  return (
    <div className="relative">
      <div
        className={`
          relative ${sizeClass} rounded-lg cursor-pointer transition-colors
          ${cellBg} ${borderClass}
          hover:ring-1 hover:ring-blue-300 hover:ring-offset-0
        `}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
      >
        <span className={`block ${isMobile ? 'text-sm' : 'text-[11px]'} font-medium mb-0.5 ${dateNumClass}`}>
          {dayNum}
        </span>

        {hasModifiedHours && !isSelected && (
          <div className="absolute top-1 right-1">
            <Clock className="w-3 h-3 text-amber-500" />
          </div>
        )}

        <div className="flex flex-col gap-0.5">
          {visibleEvents.map((ev, i) => (
            <EventPill key={i} event={ev} />
          ))}
          {extraCount > 0 && (
            <div className={`text-[10px] text-blue-600 font-medium ${isMobile ? 'pl-0.5 leading-tight' : 'pl-1'}`}>
              +{extraCount} more
            </div>
          )}
        </div>
      </div>

      {/* Desktop popover */}
      {!isMobile && showPopover && events.length > 0 && (
        <DayPopover
          iso={iso}
          events={events}
          anchorSide={popoverSide}
          onClose={onPopoverClose}
          onGoToDay={onGoToDay}
        />
      )}
    </div>
  );
}
