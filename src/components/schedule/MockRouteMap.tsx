import { useSchedule } from '@/state/scheduleStore';

// Stylized non-real map showing 8 sample visit pins clustered around Midlothian, TX.
// Pure SVG, no external API. Good enough to demonstrate the "Route Preview" concept.
export function MockRouteMap() {
  const { state } = useSchedule();
  const visits = state.todayVisits;
  const currentId = visits.find(v => v.state === 'in_progress')?.id;

  // Hand-positioned pins to look like a small clustered town route.
  const pinCoords = [
    { x: 60,  y: 50 },
    { x: 115, y: 75 },
    { x: 165, y: 60 },
    { x: 215, y: 105 },
    { x: 175, y: 150 },
    { x: 120, y: 170 },
    { x: 75,  y: 140 },
    { x: 50,  y: 105 },
  ];

  // Pair each visit with a coord (cap at 8).
  const pinned = visits.slice(0, 8).map((v, i) => ({ ...pinCoords[i], visit: v, index: i + 1 }));
  const polyPoints = pinned.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-[#fef9f0] relative">
      <svg viewBox="0 0 280 220" className="w-full h-56 block">
        {/* Background landmasses — soft beige */}
        <rect x="0" y="0" width="280" height="220" fill="#fef9f0" />

        {/* Subtle parcel grid — gives a "map" texture */}
        <g stroke="#f0e8d4" strokeWidth="0.5">
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 28} x2="280" y2={i * 28} />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 28} y1="0" x2={i * 28} y2="220" />
          ))}
        </g>

        {/* "Highway" arteries — FM 663 styled diagonal + a couple of major roads */}
        <line x1="0" y1="80" x2="280" y2="120" stroke="#ffe082" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
        <line x1="0" y1="83" x2="280" y2="123" stroke="#fbc02d" strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />
        <line x1="140" y1="0" x2="160" y2="220" stroke="#fff9c4" strokeWidth="4" opacity="0.8" />
        <line x1="40" y1="220" x2="240" y2="20" stroke="#ffecb3" strokeWidth="3" opacity="0.5" />

        {/* Some "neighborhood" road squiggles */}
        <g stroke="#e6dccd" strokeWidth="1" fill="none">
          <path d="M 30 30 L 80 35 L 90 60 L 130 55" />
          <path d="M 200 40 L 240 50 L 235 90" />
          <path d="M 30 180 L 90 190 L 130 180 L 180 195 L 240 185" />
        </g>

        {/* Suggestion of a "creek" */}
        <path d="M 0 200 Q 50 195 100 205 T 200 200 T 280 210" stroke="#bee0d8" strokeWidth="2" fill="none" opacity="0.8" />

        {/* Route line connecting pins */}
        <polyline
          points={polyPoints}
          stroke="#3b82f6"
          strokeWidth="1.5"
          strokeDasharray="3 4"
          fill="none"
          opacity="0.7"
        />

        {/* Pins */}
        {pinned.map(p => {
          const isCurrent = p.visit.id === currentId;
          const isDone = p.visit.state === 'completed' || p.visit.state === 'completed_no_docs';
          const fill = isCurrent ? '#2563eb' : isDone ? '#10b981' : '#475569';
          const stroke = isCurrent ? '#1e40af' : isDone ? '#059669' : '#1e293b';
          return (
            <g key={p.visit.id}>
              <circle cx={p.x} cy={p.y} r="11" fill={fill} stroke={stroke} strokeWidth="2" />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="white">
                {p.index}
              </text>
            </g>
          );
        })}

        {/* Town label */}
        <g transform="translate(8, 215)">
          <rect x="-2" y="-12" width="92" height="14" rx="3" fill="white" opacity="0.85" />
          <text x="2" y="-2" fontSize="9" fontWeight="600" fill="#475569">Midlothian, TX 76065</text>
        </g>

        {/* Tiny scale bar */}
        <g transform="translate(220, 200)">
          <line x1="0" y1="0" x2="40" y2="0" stroke="#475569" strokeWidth="1.5" />
          <line x1="0" y1="-3" x2="0" y2="3" stroke="#475569" strokeWidth="1.5" />
          <line x1="40" y1="-3" x2="40" y2="3" stroke="#475569" strokeWidth="1.5" />
          <text x="20" y="12" textAnchor="middle" fontSize="8" fill="#475569">1 mi</text>
        </g>
      </svg>
      <div className="absolute top-1.5 right-2 text-[10px] text-gray-500 bg-white/80 px-1.5 py-0.5 rounded">
        Mock route preview
      </div>
    </div>
  );
}
