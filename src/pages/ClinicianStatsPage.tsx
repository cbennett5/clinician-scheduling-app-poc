import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSchedule } from '@/state/scheduleStore';
import { mockDriveTime } from '@/lib/driveTime';
import type { Visit } from '@/data/types';
import { TrendingUp, Clock, MapPin, CheckCircle2, AlertCircle, Activity } from 'lucide-react';

function fmtDuration(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function StatCard({ label, value, sub, icon: Icon, accent }: { label: string; value: string; sub?: string; icon: typeof TrendingUp; accent: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] uppercase tracking-widest font-semibold text-gray-400">{label}</p>
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${accent}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900 leading-tight">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  );
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
      <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function computeWeekStats(allVisits: Visit[]) {
  let drives = 0;
  let miles = 0;
  let visits = 0;
  let completed = 0;
  let totalDuration = 0;
  let attestedCodes = 0;
  let totalCodes = 0;

  for (const v of allVisits) {
    if (!v.startTime) continue;
    visits++;
    totalDuration += v.durationMinutes;
    if (v.state === 'completed' || v.state === 'completed_no_docs') completed++;
    attestedCodes += v.buddyCodes.filter(b => b.attested).length;
    totalCodes += v.buddyCodes.length;
  }

  // Drive: sum mockDriveTime between consecutive visits PER DAY.
  const byDate: Record<string, Visit[]> = {};
  for (const v of allVisits) {
    if (!v.startTime) continue;
    const d = v.startTime.split('T')[0];
    (byDate[d] ??= []).push(v);
  }
  for (const date of Object.keys(byDate)) {
    const day = byDate[date].sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? ''));
    for (let i = 0; i < day.length - 1; i++) {
      const dt = mockDriveTime(day[i], day[i + 1]);
      drives += dt.minutes;
      miles += dt.miles;
    }
  }

  return { drives, miles, visits, completed, totalDuration, attestedCodes, totalCodes };
}

export default function ClinicianStatsPage() {
  const { state } = useSchedule();
  const allVisits = useMemo(
    () => Object.values(state.visitsByDate).flat(),
    [state.visitsByDate]
  );
  const stats = useMemo(() => computeWeekStats(allVisits), [allVisits]);
  const completionPct = stats.visits > 0 ? Math.round((stats.completed / stats.visits) * 100) : 0;
  const attestPct = stats.totalCodes > 0 ? Math.round((stats.attestedCodes / stats.totalCodes) * 100) : 100;

  // Weekly point target — pulled from the weeklySchedule.
  const weeklyTarget = Object.values(state.weeklySchedule).reduce((sum, d) => sum + (d.enabled ? d.points : 0), 0);
  const completedThisWeek = stats.completed;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Link to="/schedule" className="text-sm text-blue-600 hover:underline">← Back to My Schedule</Link>
      <h1 className="text-2xl font-semibold text-gray-900 mt-3">Clinician Stats</h1>
      <p className="text-sm text-gray-500 mt-1">A quick snapshot of your scheduled work, productivity, and on-the-road time. Computed from currently-loaded visit data — would be a real rolling-window report in the production app.</p>
      <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800">
        <strong className="font-semibold">POC mock — out of scope for V1.</strong> This page is a sketch of what a clinician-facing stats dashboard could look like. It isn't part of the V1 PRD scope; the design here is purely to illustrate possibilities for engineering and stakeholders.
      </div>

      {/* Top metric grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-6">
        <StatCard label="Total Visits"       value={String(stats.visits)}                  sub="Across all loaded dates"   icon={Activity}      accent="bg-blue-100 text-blue-700" />
        <StatCard label="Visits Completed"   value={String(stats.completed)}               sub={`${completionPct}% completion rate`} icon={CheckCircle2} accent="bg-emerald-100 text-emerald-700" />
        <StatCard label="Total Drive Time"   value={fmtDuration(stats.drives)}             sub="Computed from drive legs"  icon={Clock}         accent="bg-amber-100 text-amber-700" />
        <StatCard label="Total Mileage"      value={`${stats.miles.toFixed(1)} mi`}        sub="Reimbursable distance"     icon={MapPin}        accent="bg-rose-100 text-rose-700" />
      </div>

      {/* Productivity card */}
      <section className="mt-6 bg-white border border-gray-200 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Productivity (this week)</h2>
            <p className="text-xs text-gray-500 mt-0.5">Points completed vs. weekly target.</p>
          </div>
          <TrendingUp className="w-4 h-4 text-blue-600" />
        </div>
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-2xl font-bold text-gray-900">{completedThisWeek}</span>
          <span className="text-sm text-gray-500">of {weeklyTarget} target</span>
        </div>
        <ProgressBar value={completedThisWeek} max={weeklyTarget || 1} color="bg-blue-500" />
        <p className="text-xs text-gray-500 mt-2">
          {weeklyTarget > 0
            ? `${Math.round((completedThisWeek / weeklyTarget) * 100)}% of weekly target`
            : 'No target set'}
        </p>
      </section>

      {/* Compliance / quality */}
      <section className="mt-6 bg-white border border-gray-200 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Required-Action Attestation</h2>
            <p className="text-xs text-gray-500 mt-0.5">Buddy Codes attested vs. total. Higher is better.</p>
          </div>
          <AlertCircle className="w-4 h-4 text-amber-600" />
        </div>
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-2xl font-bold text-gray-900">{stats.attestedCodes} / {stats.totalCodes}</span>
          <span className={`text-sm font-medium ${attestPct >= 90 ? 'text-emerald-600' : attestPct >= 70 ? 'text-amber-600' : 'text-red-600'}`}>{attestPct}%</span>
        </div>
        <ProgressBar value={stats.attestedCodes} max={stats.totalCodes || 1} color={attestPct >= 90 ? 'bg-emerald-500' : attestPct >= 70 ? 'bg-amber-500' : 'bg-red-500'} />
      </section>

      {/* Time breakdown */}
      <section className="mt-6 bg-white border border-gray-200 rounded-2xl p-5">
        <h2 className="text-base font-semibold text-gray-900 mb-3">Time Breakdown</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500">Total Visit Hours</p>
            <p className="text-xl font-bold text-gray-900 mt-0.5">{fmtDuration(stats.totalDuration)}</p>
            <p className="text-[11px] text-gray-400 mt-1">Sum of scheduled durations</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Drive Hours</p>
            <p className="text-xl font-bold text-gray-900 mt-0.5">{fmtDuration(stats.drives)}</p>
            <p className="text-[11px] text-gray-400 mt-1">Between consecutive visits per day</p>
          </div>
        </div>
        <div className="mt-4 text-xs text-gray-500 italic border-t border-gray-100 pt-3">
          POC note: real production stats would aggregate over rolling windows (last 7/30 days, this pay period, YTD) with comparison to org/pod benchmarks. This page demonstrates the shape of the report.
        </div>
      </section>
    </div>
  );
}
