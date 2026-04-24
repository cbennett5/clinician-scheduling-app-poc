// Shared mock service area map — reused in OnboardingFlow (Step 3) and ServiceAreaPage.
// The polygon shape is intentionally constant regardless of branch/pod — this is a mock.

interface MockServiceAreaMapProps {
  branch: string;
  pod: string;
  className?: string;
}

export function MockServiceAreaMap({ branch, pod, className = '' }: MockServiceAreaMapProps) {
  return (
    <div className={`border border-gray-200 rounded-xl overflow-hidden bg-[#f0f7ee] relative ${className}`}>
      <svg viewBox="0 0 320 200" className="w-full h-52 block">
        {/* Background */}
        <rect x="0" y="0" width="320" height="200" fill="#eef5ec" />

        {/* Parcel grid */}
        <g stroke="#d4e6ce" strokeWidth="0.4">
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 25} x2="320" y2={i * 25} />
          ))}
          {Array.from({ length: 13 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 25} y1="0" x2={i * 25} y2="200" />
          ))}
        </g>

        {/* Major roads */}
        <line x1="0" y1="90" x2="320" y2="110" stroke="#ffe082" strokeWidth="7" strokeLinecap="round" opacity="0.75" />
        <line x1="0" y1="93" x2="320" y2="113" stroke="#fbc02d" strokeWidth="1.5" strokeDasharray="5 7" opacity="0.6" />
        <line x1="160" y1="0" x2="175" y2="200" stroke="#fff9c4" strokeWidth="4" opacity="0.8" />
        <line x1="60" y1="0" x2="55" y2="200" stroke="#ffecb3" strokeWidth="3" opacity="0.55" />
        <line x1="250" y1="0" x2="260" y2="200" stroke="#ffecb3" strokeWidth="3" opacity="0.55" />

        {/* Neighborhood roads */}
        <g stroke="#c8dcc0" strokeWidth="1.2" fill="none">
          <path d="M 30 40 L 100 45 L 105 75 L 155 70" />
          <path d="M 200 30 L 260 40 L 255 80" />
          <path d="M 30 170 L 100 180 L 155 170 L 210 182 L 270 175" />
          <path d="M 55 100 L 80 130 L 120 125" />
          <path d="M 190 120 L 230 135 L 240 155" />
        </g>

        {/* Creek */}
        <path d="M 0 185 Q 60 178 120 188 T 240 183 T 320 192" stroke="#a8d5c2" strokeWidth="2.5" fill="none" opacity="0.7" />

        {/* Service area polygon — blue semi-transparent fill */}
        <polygon
          points="80,45 200,40 245,80 255,140 200,170 100,165 55,130 50,80"
          fill="#3b82f6"
          fillOpacity="0.18"
          stroke="#2563eb"
          strokeWidth="2"
          strokeDasharray="6 3"
        />

        {/* Service Area label inside polygon */}
        <g transform="translate(130,110)">
          <rect x="-48" y="-11" width="96" height="18" rx="4" fill="white" opacity="0.82" />
          <text x="0" y="1" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1d4ed8">
            Service Area Boundary
          </text>
        </g>

        {/* Branch center marker */}
        <circle cx="155" cy="95" r="9" fill="#2563eb" stroke="#1e40af" strokeWidth="2" />
        <text x="155" y="99" textAnchor="middle" fontSize="9" fontWeight="700" fill="white">B</text>

        {/* Pod markers */}
        {[{ x: 100, y: 80 }, { x: 165, y: 140 }, { x: 210, y: 90 }].map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r="6" fill="#6366f1" stroke="#4338ca" strokeWidth="1.5" />
            <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="8" fontWeight="700" fill="white">{i + 1}</text>
          </g>
        ))}

        {/* Town label */}
        <g transform="translate(6, 195)">
          <rect x="-2" y="-12" width="100" height="14" rx="3" fill="white" opacity="0.85" />
          <text x="2" y="-2" fontSize="9" fontWeight="600" fill="#475569">Midlothian, TX 76065</text>
        </g>

        {/* Scale bar */}
        <g transform="translate(258, 182)">
          <line x1="0" y1="0" x2="42" y2="0" stroke="#475569" strokeWidth="1.5" />
          <line x1="0" y1="-3" x2="0" y2="3" stroke="#475569" strokeWidth="1.5" />
          <line x1="42" y1="-3" x2="42" y2="3" stroke="#475569" strokeWidth="1.5" />
          <text x="21" y="12" textAnchor="middle" fontSize="7.5" fill="#475569">2 mi</text>
        </g>
      </svg>
      <div className="absolute top-2 right-2 text-[10px] text-gray-500 bg-white/80 px-1.5 py-0.5 rounded">
        {branch} · {pod}
      </div>
    </div>
  );
}
