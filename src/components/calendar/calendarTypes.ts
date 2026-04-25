import type { Visit } from '@/data/types';
import type { ScheduleException } from '@/state/scheduleStore';

export type CellEvent =
  | { kind: 'visit'; visit: Visit }
  | { kind: 'stop'; exception: ScheduleException }
  | { kind: 'exception'; exception: ScheduleException };

export interface MonthlyTotals {
  driveMinutes: number;
  driveMiles: number;
}
