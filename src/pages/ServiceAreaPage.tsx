import { Link } from 'react-router-dom';
import { useSchedule } from '@/state/scheduleStore';
import { MockServiceAreaMap } from '@/components/shared/MockServiceAreaMap';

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

function CustomAreaCard({ area }: { area: CustomArea }) {
  const handlePolygonAction = (action: string) => {
    alert(`${action} — Polygon editor coming in V2`);
  };

  return (
    <div className="flex items-start gap-4 border border-gray-200 rounded-xl p-4">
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

export default function ServiceAreaPage() {
  const { state } = useSchedule();

  const branch = state.branchId ?? 'South Branch';
  const pod = state.podId ?? 'South Pod 2';

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* Back link */}
      <Link to="/schedule" className="text-sm text-blue-600 hover:underline">
        ← Back to My Schedule
      </Link>

      <h1 className="text-2xl font-semibold text-gray-900 mt-3">
        Clinician Profile — Service Area
      </h1>

      {/* Current Assignment card */}
      <div className="bg-white border border-gray-200 rounded-2xl mt-6 p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Current Assignment</h2>
            <p className="text-xs text-gray-500 mt-0.5">Your pod assignment determines your default service area.</p>
          </div>
          <button
            onClick={() =>
              alert(
                'This submits a request to your admin/scheduler to change pod assignment. Pod selection is not self-service.',
              )
            }
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg flex-shrink-0"
          >
            Change Assignment
          </button>
        </div>

        {/* Read-only fields */}
        <div className="grid grid-cols-2 gap-4 mb-4">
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

        {/* Map */}
        <MockServiceAreaMap branch={branch} pod={pod} />

        {/* Info callout */}
        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-800">
          <strong>Service Coverage:</strong> Your service area is determined by your pod assignment.
          All patient visits within your pod's geographic boundaries will be eligible for assignment
          to you.
        </div>
      </div>

      {/* Custom Service Areas card */}
      <div className="bg-white border border-gray-200 rounded-2xl mt-5 p-5">
        <h2 className="text-base font-semibold text-gray-900">Custom Service Areas</h2>
        <p className="text-xs text-gray-500 mt-1 mb-4">
          Additional polygons you cover beyond your pod's default boundary.
        </p>

        <div className="space-y-3">
          {CUSTOM_AREAS.map(area => (
            <CustomAreaCard key={area.name} area={area} />
          ))}
        </div>

        <button
          onClick={() =>
            alert('Custom polygon editor — V2 feature per PRD §7.2')
          }
          className="mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium border border-blue-200 rounded-lg px-4 py-2 hover:bg-blue-50"
        >
          + Add Service Area
        </button>

        <p className="mt-4 text-xs text-gray-400 italic">
          Per PRD §7.2: pod assignment is read-only from the clinician side. Custom areas are
          additive and don't override the pod default.
        </p>
      </div>
    </div>
  );
}
