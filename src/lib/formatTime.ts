/**
 * Single source of truth for time formatting in the UI.
 * Returns "h:MM AM/PM" (e.g., "8:30 AM"). No zero-pad on hour.
 */
export function formatTimeOfDay(iso?: string): string {
  if (!iso) return '—';
  const timePart = iso.includes('T') ? iso.split('T')[1] : iso;
  const [h, m] = timePart.slice(0, 5).split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return '—';
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}
