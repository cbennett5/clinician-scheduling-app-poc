import type { Visit } from '@/data/types';

// Deterministic mock — based on hash of address pair, returns 5–25 min and 1.5–8 mi.
export function mockDriveTime(from: Visit, to: Visit): { minutes: number; miles: number } {
  const h = (s: string) => s.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const seed = h(from.patient.address + to.patient.address);
  const minutes = 5 + (seed % 20);
  const miles = +(1.5 + ((seed * 7) % 65) / 10).toFixed(1);
  return { minutes, miles };
}
