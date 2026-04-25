import type { ReactNode } from 'react';
import type { MonthlyTotals } from './calendarTypes';
import { formatMonthYear, formatMinutes } from './calendarHelpers';

// ─── Legend Swatch ────────────────────────────────────────────────────────────

export function LegendSwatch({ children, color }: { children: ReactNode; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-3 h-3 rounded-sm shrink-0 ${color}`} />
      <span className="text-[11px] text-gray-600 whitespace-nowrap">{children}</span>
    </div>
  );
}

// ─── Desktop footer: legend + monthly totals ──────────────────────────────────

interface CalendarFooterProps {
  viewYear: number;
  viewMonth: number;
  totals: MonthlyTotals;
  isSearching: boolean;
}

export function CalendarFooter({ viewYear, viewMonth, totals, isSearching }: CalendarFooterProps) {
  return (
    <div className="mt-4 pt-4 border-t border-gray-100 gap-3 flex flex-col md:flex-row md:items-center md:justify-between md:flex-wrap">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <LegendSwatch color="bg-sky-100 border-l-2 border-sky-400">Patient Visit</LegendSwatch>
        <LegendSwatch color="bg-amber-100 border-l-2 border-amber-400">Stop / Custom</LegendSwatch>
        <LegendSwatch color="bg-gray-100 border-l-2 border-gray-400">Exception (PTO, Sick…)</LegendSwatch>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm shrink-0 border-2 border-blue-500 bg-white" />
          <span className="text-[11px] text-gray-600">Today</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm shrink-0 bg-blue-600" />
          <span className="text-[11px] text-gray-600">Selected</span>
        </div>
      </div>

      {/* Monthly Totals */}
      {!isSearching && (
        <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-2">
          <div className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold border-r border-gray-300 pr-3">
            {formatMonthYear(viewYear, viewMonth)}<br />totals
          </div>
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold">Drive Time</div>
            <div className="text-sm font-bold text-gray-800 mt-0.5">{formatMinutes(totals.driveMinutes)}</div>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold">Mileage</div>
            <div className="text-sm font-bold text-gray-800 mt-0.5">{totals.driveMiles.toFixed(1)} mi</div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Mobile footer: totals card + close button ────────────────────────────────

interface MobileTotalsCardProps {
  viewYear: number;
  viewMonth: number;
  totals: MonthlyTotals;
}

export function MobileTotalsCard({ viewYear, viewMonth, totals }: MobileTotalsCardProps) {
  return (
    <div className="bg-gray-50 rounded-xl px-4 py-2.5 mb-2.5">
      <div className="text-center text-[10px] uppercase tracking-wide text-gray-500 font-semibold mb-1">
        {formatMonthYear(viewYear, viewMonth)} totals
      </div>
      <div className="flex items-center justify-around">
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold">Drive Time</div>
          <div className="text-base font-bold text-gray-800 mt-0.5">{formatMinutes(totals.driveMinutes)}</div>
        </div>
        <div className="w-px h-8 bg-gray-200" />
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold">Mileage</div>
          <div className="text-base font-bold text-gray-800 mt-0.5">{totals.driveMiles.toFixed(1)} mi</div>
        </div>
      </div>
    </div>
  );
}
