import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSchedule } from '@/state/scheduleStore';
import { MockServiceAreaMap } from '@/components/shared/MockServiceAreaMap';
import { ChartingHandoffModal } from '@/components/modals/ChartingHandoffModal';
import { useIsMobile } from '@/viewport/ViewportContext';

// ---------------------------------------------------------------------------
// Mini map thumbnail (smaller variant for custom area cards)
// ---------------------------------------------------------------------------

function MiniMapThumb() {
  return (
    <div className="w-20 h-14 rounded-lg overflow-hidden bg-[#eef5ec] border border-gray-200 flex-shrink-0">
      <svg viewBox="0 0 80 56" className="w-full h-full block">
        <rect x="0" y="0" width="80" height="56" fill="#eef5ec" />
        <g stroke="#d4e6ce" strokeWidth="0.3">
          {Array.from({ length: 5 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 14} x2="80" y2={i * 14} />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 16} y1="0" x2={i * 16} y2="56" />
          ))}
        </g>
        <line x1="0" y1="25" x2="80" y2="31" stroke="#ffe082" strokeWidth="3" opacity="0.7" />
        <polygon
          points="20,12 50,11 62,22 64,39 50,47 25,46 14,36 12,22"
          fill="#3b82f6"
          fillOpacity="0.2"
          stroke="#2563eb"
          strokeWidth="1.2"
          strokeDasharray="3 2"
        />
        <circle cx="39" cy="27" r="3" fill="#2563eb" />
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Custom area card
// ---------------------------------------------------------------------------

interface CustomArea {
  name: string;
  priority: number;
  active: boolean;
}

function CustomAreaCard({ area, isMobile, onAction }: { area: CustomArea; isMobile: boolean; onAction: () => void }) {
  const handlePolygonAction = (_action: string) => {
    onAction();
  };

  return (
    <div className={`border border-gray-200 rounded-xl p-4 ${isMobile ? 'flex flex-col gap-3' : 'flex items-start gap-4'}`}>
      {/* Mini-map: above content on mobile, left on desktop */}
      <MiniMapThumb />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-gray-900">{area.name}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                Priority {area.priority}
              </span>
              {area.priority === 1 && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                  Primary
                </span>
              )}
            </div>
          </div>
          {/* Active toggle */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`text-xs font-medium ${area.active ? 'text-green-700' : 'text-gray-400'}`}>
              {area.active ? 'Active' : 'Inactive'}
            </span>
            <div
              className={`w-8 h-4 rounded-full relative transition-colors cursor-default ${
                area.active ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform ${
                  area.active ? 'translate-x-4' : 'translate-x-0.5'
                }`}
              />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 mt-3">
          <button
            onClick={() => handlePolygonAction('Edit Polygon')}
            className="text-xs text-blue-500 hover:underline"
          >
            Edit Polygon
          </button>
          <span className="text-gray-200">|</span>
          <button
            onClick={() => handlePolygonAction('Delete')}
            className="text-xs text-red-400 hover:underline"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

const CUSTOM_AREAS: CustomArea[] = [
  { name: 'North Midlothian Coverage', priority: 1, active: true },
  { name: 'Heritage Park Neighborhood', priority: 2, active: false },
];

function ChangeAssignmentModal({ open, onOpenChange }: { open: boolean; onOpenChange: (b: boolean) => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => onOpenChange(false)}>
      <div className="bg-white rounded-2xl shadow-xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-900">Pod assignment is admin-managed</h3>
        <p className="text-sm text-gray-700 mt-2">Pod assignment changes go through your admin/scheduler — it isn't self-service. Reach out to your scheduler to request a change.</p>
        <p className="text-xs text-gray-400 italic mt-3">POC mock — this notice is not part of the engineer-ready PRD.</p>
        <div className="mt-4 flex justify-end">
          <button onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Got it</button>
        </div>
      </div>
    </div>
  );
}

export default function ServiceAreaPage() {
  const [polygonOpen, setPolygonOpen] = useState(false);
  const [changeOpen, setChangeOpen] = useState(false);
  const { state } = useSchedule();
  const isMobile = useIsMobile();

  const branch = state.branchId ?? 'South Branch';
  const pod = state.podId ?? 'South Pod 2';

  return (
    <div className={`max-w-3xl mx-auto ${isMobile ? 'p-3' : 'p-6'}`}>
      {/* Back link */}
      <Link to="/schedule" className="text-sm text-blue-600 hover:underline">
        ← Back to My Schedule
      </Link>

      <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-semibold text-gray-900 mt-3`}>
        Clinician Profile — Service Area
      </h1>

      {/* Current Assignment card */}
      <div className={`bg-white border border-gray-200 rounded-2xl mt-6 ${isMobile ? 'p-3' : 'p-5'}`}>
        {/* Card header: on mobile stack description + button vertically */}
        {isMobile ? (
          <div className="mb-4">
            <h2 className="text-base font-semibold text-gray-900">Current Assignment</h2>
            <p className="text-xs text-gray-500 mt-0.5">Your pod assignment determines your default service area.</p>
            <button
              onClick={() => setChangeOpen(true)}
              className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
            >
              Change Assignment
            </button>
          </div>
        ) : (
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Current Assignment</h2>
              <p className="text-xs text-gray-500 mt-0.5">Your pod assignment determines your default service area.</p>
            </div>
            <button
              onClick={() => setChangeOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg flex-shrink-0"
            >
              Change Assignment
            </button>
          </div>
        )}

        {/* Read-only fields: single column on mobile, 2-col on desktop */}
        <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-4 mb-4`}>
          <div>
            <p className="text-xs text-gray-500 mb-1">Branch</p>
            <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 font-medium">
              {branch}
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Pod</p>
            <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 font-medium">
              {pod}
            </div>
          </div>
        </div>

        {/* Map — max-width 100% to avoid overflow on narrow viewports */}
        <div className="w-full max-w-full overflow-hidden">
          <MockServiceAreaMap branch={branch} pod={pod} />
        </div>

        {/* Info callout */}
        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-800">
          <strong>Service Coverage:</strong> Your service area is determined by your pod assignment.
          All patient visits within your pod's geographic boundaries will be eligible for assignment
          to you.
        </div>
      </div>

      {/* Custom Service Areas card */}
      <div className={`bg-white border border-gray-200 rounded-2xl mt-5 ${isMobile ? 'p-3' : 'p-5'}`}>
        <h2 className="text-base font-semibold text-gray-900">Custom Service Areas</h2>
        <p className="text-xs text-gray-500 mt-1 mb-4">
          Additional polygons you cover beyond your pod's default boundary.
        </p>

        <div className="space-y-3">
          {CUSTOM_AREAS.map(area => (
            <CustomAreaCard
              key={area.name}
              area={area}
              isMobile={isMobile}
              onAction={() => setPolygonOpen(true)}
            />
          ))}
        </div>

        <button
          onClick={() => setPolygonOpen(true)}
          className={`mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium border border-blue-200 rounded-lg px-4 py-2 hover:bg-blue-50 ${isMobile ? 'w-full' : ''}`}
        >
          + Add Service Area
        </button>

        <p className="mt-4 text-xs text-gray-400 italic">
          Per PRD §7.2: pod assignment is read-only from the clinician side. Custom areas are
          additive and don't override the pod default.
        </p>
      </div>
      <ChartingHandoffModal open={polygonOpen} onOpenChange={setPolygonOpen} flow="polygon-editor" />
      <ChangeAssignmentModal open={changeOpen} onOpenChange={setChangeOpen} />
    </div>
  );
}
