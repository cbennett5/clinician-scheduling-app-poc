import { useSchedule } from '@/state/scheduleStore';
import { mockDriveTime } from '@/lib/driveTime';
import type { Visit } from '@/data/types';
import { useIsMobile, useIsTabletOrSmaller } from '@/viewport/ViewportContext';

function fmtDuration(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function fmtMiles(miles: number): string {
  return `${miles.toFixed(1)} mi`;
}

interface StatTileProps {
  label: string;
  value: string;
}

function StatTile({ label, value, compact }: StatTileProps & { compact?: boolean }) {
  return (
    <div className={`bg-white border border-gray-200 rounded-xl ${compact ? 'p-2.5' : 'p-4'}`}>
      <p className={`uppercase tracking-widest font-semibold text-gray-400 mb-0.5 ${compact ? 'text-[9px] leading-tight' : 'text-[10px] mb-1'}`}>{label}</p>
      <p className={`font-bold text-gray-900 leading-tight ${compact ? 'text-sm' : 'text-xl'}`}>{value}</p>
    </div>
  );
}

function computeDriveTotals(visits: Visit[]): { minutes: number; miles: number } {
  let totalMinutes = 0;
  let totalMiles = 0;
  for (let i = 0; i < visits.length - 1; i++) {
    const dt = mockDriveTime(visits[i], visits[i + 1]);
    totalMinutes += dt.minutes;
    totalMiles += dt.miles;
  }
  return { minutes: totalMinutes, miles: +totalMiles.toFixed(1) };
}

export function DayTotalsCard() {
  const { state } = useSchedule();
  const isMobile = useIsMobile();
  const isTabletOrSmaller = useIsTabletOrSmaller();
  const visits = state.todayVisits;

  const visitsCompleted = visits.filter(v => v.state === 'completed').length;
  const visitsRemaining = visits.filter(
    v => v.state !== 'completed' && v.state !== 'missed' && v.state !== 'canceled'
  ).length;

  const { minutes: driveMinutes, miles: driveMiles } = computeDriveTotals(visits);

  const totalAttestedCodes = visits.reduce((sum, v) => sum + v.buddyCodes.filter(b => b.attested).length, 0);
  const totalBuddyCodes = visits.reduce((sum, v) => sum + v.buddyCodes.length, 0);

  const hoursScheduled = visits.reduce((sum, v) => sum + v.durationMinutes, 0);

  return (
    <div className="mt-4">
      <p className="text-[10px] uppercase tracking-widest font-semibold text-gray-400 mb-3">Day Totals</p>
      <div className={`grid ${isTabletOrSmaller ? 'gap-2' : 'gap-3'} ${
        isMobile ? 'grid-cols-2' : isTabletOrSmaller ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
      }`}>
        <StatTile label="Visits Completed" value={String(visitsCompleted)} compact={isTabletOrSmaller} />
        <StatTile label="Visits Remaining" value={String(visitsRemaining)} compact={isTabletOrSmaller} />
        <StatTile label="Total Drive Time" value={fmtDuration(driveMinutes)} compact={isTabletOrSmaller} />
        <StatTile label="Total Mileage" value={fmtMiles(driveMiles)} compact={isTabletOrSmaller} />
        <StatTile label="Actions Attested" value={`${totalAttestedCodes} / ${totalBuddyCodes}`} compact={isTabletOrSmaller} />
        <StatTile label="Hours Scheduled" value={fmtDuration(hoursScheduled)} compact={isTabletOrSmaller} />
      </div>
    </div>
  );
}
