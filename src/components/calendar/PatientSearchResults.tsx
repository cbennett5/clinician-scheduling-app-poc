import { useMemo } from 'react';
import { Search } from 'lucide-react';
import type { Visit } from '@/data/types';
import { StatusPill } from '@/components/schedule/StatusPill';
import { TODAY_ISO, formatSearchDate, formatTime24, formatMinutes } from './calendarHelpers';

interface SearchVisitRow {
  iso: string;
  visit: Visit;
}

interface PatientGroup {
  patientName: string;
  patientId: string;
  rows: SearchVisitRow[];
  nextUpcomingISO: string | null;
}

interface PatientSearchResultsProps {
  query: string;
  visitsByDate: Record<string, Visit[]>;
  onRowClick: (iso: string) => void;
}

export function PatientSearchResults({ query, visitsByDate, onRowClick }: PatientSearchResultsProps) {
  const groups = useMemo<PatientGroup[]>(() => {
    const lower = query.trim().toLowerCase();
    if (!lower) return [];

    const allRows: SearchVisitRow[] = [];
    for (const [iso, visits] of Object.entries(visitsByDate)) {
      for (const visit of visits) {
        if (visit.patient.name.toLowerCase().includes(lower)) {
          allRows.push({ iso, visit });
        }
      }
    }

    allRows.sort((a, b) => {
      if (a.iso !== b.iso) return a.iso.localeCompare(b.iso);
      const ta = a.visit.startTime ?? '';
      const tb = b.visit.startTime ?? '';
      return ta.localeCompare(tb);
    });

    const byPatient = new Map<string, PatientGroup>();
    for (const row of allRows) {
      const pid = row.visit.patient.id;
      if (!byPatient.has(pid)) {
        byPatient.set(pid, {
          patientName: row.visit.patient.name,
          patientId: pid,
          rows: [],
          nextUpcomingISO: null,
        });
      }
      byPatient.get(pid)!.rows.push(row);
    }

    for (const group of byPatient.values()) {
      const upcoming = group.rows.find(r => r.iso >= TODAY_ISO);
      group.nextUpcomingISO = upcoming ? upcoming.iso : null;
    }

    return Array.from(byPatient.values()).sort((a, b) =>
      a.patientName.localeCompare(b.patientName)
    );
  }, [query, visitsByDate]);

  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
        <Search className="w-8 h-8 mb-3 opacity-40" />
        <p className="text-sm">No appointments found for &lsquo;{query}&rsquo;.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.patientId}>
          <div className="px-1 mb-2">
            <div className="text-base font-bold text-gray-900 leading-tight">
              {group.patientName}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">
              {group.rows.length} appointment{group.rows.length !== 1 ? 's' : ''}
              {' · '}
              {group.nextUpcomingISO
                ? `Next: ${formatSearchDate(group.nextUpcomingISO)}`
                : 'No upcoming'}
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 overflow-hidden divide-y divide-gray-50">
            {group.rows.map(({ iso, visit }) => (
              <button
                key={visit.id}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => onRowClick(iso)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-gray-700 mb-1">
                      {formatSearchDate(iso)}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-[11px] text-gray-500">
                        {visit.startTime ? formatTime24(visit.startTime) : 'TBD'}
                      </span>
                      <span className="text-[11px] text-gray-400">·</span>
                      <span className="text-[11px] text-gray-500">
                        {formatMinutes(visit.durationMinutes)}
                      </span>
                      <span className="text-[11px] text-gray-400">·</span>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-[10px] font-medium text-sky-700">
                        {visit.serviceCode}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 mt-0.5">
                    <StatusPill state={visit.state} compact />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
