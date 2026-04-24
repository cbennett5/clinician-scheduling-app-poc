import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSchedule } from '@/state/scheduleStore';
import WeeklyScheduleEditor from '@/components/profile/WeeklyScheduleEditor';
import RulesCard from '@/components/profile/RulesCard';
import { useScheduleValidation } from '@/components/profile/RulesCard';

// ---------------------------------------------------------------------------
// Branch / Pod data
// ---------------------------------------------------------------------------

const BRANCHES = ['South Branch', 'North Branch', 'East Branch', 'West Branch'] as const;
type Branch = (typeof BRANCHES)[number];

const PODS: Record<Branch, string[]> = {
  'South Branch': ['South Pod 1', 'South Pod 2', 'South Pod 3'],
  'North Branch': ['North Pod 1', 'North Pod 2', 'North Pod 3'],
  'East Branch': ['East Pod 1', 'East Pod 2', 'East Pod 3'],
  'West Branch': ['West Pod 1', 'West Pod 2', 'West Pod 3'],
};

// ---------------------------------------------------------------------------
// Service-area mock map (Midlothian, TX style)
// ---------------------------------------------------------------------------

function ServiceAreaMap({ branch, pod }: { branch: Branch; pod: string }) {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-[#f0f7ee] relative">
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
        {[{ x: 100, y: 80 }, { x: 165, y: 140 }, { x: 210, y: 90 }].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="6" fill="#6366f1" stroke="#4338ca" strokeWidth="1.5" />
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="8" fontWeight="700" fill="white">{i + 1}</text>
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

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <span className="text-xs font-medium text-gray-500">Step {current} of {total}</span>
      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-300"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Demo employment-type toggle (POC affordance only)
// ---------------------------------------------------------------------------

function DemoToggle() {
  const { state, dispatch } = useSchedule();
  const isFT = state.employmentType === 'full_time';
  return (
    <p className="text-[11px] text-gray-400 text-center mt-6 italic">
      {/* Demo only — not in the real PRD */}
      Demo:{' '}
      <button
        className="underline hover:text-gray-600"
        onClick={() =>
          dispatch({
            type: 'SET_EMPLOYMENT_TYPE',
            employmentType: isFT ? 'part_time' : 'full_time',
          })
        }
      >
        Switch to {isFT ? 'Part-Time' : 'Full-Time'}
      </button>
    </p>
  );
}

// ---------------------------------------------------------------------------
// Main OnboardingFlow
// ---------------------------------------------------------------------------

export default function OnboardingFlow() {
  const { state, dispatch } = useSchedule();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedBranch, setSelectedBranch] = useState<Branch>('South Branch');
  const [selectedPod, setSelectedPod] = useState('South Pod 2');
  const { valid } = useScheduleValidation();

  // If onboarding is already complete, show re-walk prompt
  if (state.onboardingComplete) {
    return (
      <div className="max-w-xl mx-auto p-10 text-center">
        <div className="text-5xl mb-4">✓</div>
        <h1 className="text-2xl font-semibold text-gray-900">Onboarding already complete</h1>
        <p className="text-sm text-gray-500 mt-2">
          Your scheduling profile has been set up. You can re-walk the flow to change your settings.
        </p>
        <button
          className="mt-6 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-5 py-2 rounded-lg"
          onClick={() => {
            dispatch({ type: 'RESET_ONBOARDING' });
            setStep(1);
          }}
        >
          Reset &amp; re-walk (demo)
        </button>
        <p className="text-xs text-gray-400 mt-3 italic">Demo only — not in the real PRD</p>
      </div>
    );
  }

  const isPT = state.employmentType === 'part_time';

  // Skip Setup (PT only)
  const SkipLink = isPT ? (
    <button
      className="text-xs text-gray-400 hover:text-gray-600 underline"
      onClick={() => {
        dispatch({ type: 'COMPLETE_ONBOARDING' });
        navigate('/schedule');
      }}
    >
      Skip Setup
    </button>
  ) : null;

  // -------------------------------------------------------------------------
  // Step 1: Welcome
  // -------------------------------------------------------------------------
  if (step === 1) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex justify-end mb-1">{SkipLink}</div>
        <StepIndicator current={1} total={3} />

        <h1 className="text-2xl font-semibold text-gray-900">Welcome to Clinician Scheduling!</h1>
        <p className="text-sm text-gray-500 mt-2">
          Set up your scheduling profile by defining your working hours and service area. This is a
          one-time setup that will take just a few minutes.
        </p>

        {/* Required Setup callout */}
        <div className="mt-5 bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
          <span className="text-blue-500 text-lg mt-0.5">ℹ</span>
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Complete your weekly schedule and service area setup</span> to
            begin receiving visit assignments.
          </p>
        </div>

        {/* Step preview */}
        <div className="mt-6 space-y-3">
          {[
            {
              n: 1,
              title: 'Set Your Weekly Schedule',
              desc: 'Set working hours and allocate productivity points',
            },
            {
              n: 2,
              title: 'Select Your Service Area',
              desc: 'Choose your branch and pod assignment',
            },
          ].map(s => (
            <div key={s.n} className="flex items-start gap-3 bg-white border border-gray-200 rounded-xl p-4">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold flex items-center justify-center">
                {s.n}
              </span>
              <div>
                <p className="text-sm font-medium text-gray-900">{s.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-6 py-2.5 rounded-lg"
            onClick={() => setStep(2)}
          >
            Get Started
          </button>
        </div>

        <DemoToggle />
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Step 2: Set Your Weekly Schedule
  // -------------------------------------------------------------------------
  if (step === 2) {
    const isFT = state.employmentType === 'full_time';
    const tooltipText = isFT
      ? 'Full-time clinicians must maintain 35 availability points per week across Monday–Friday.'
      : 'Part-time clinicians set their own availability with no minimum requirement.';

    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex justify-end mb-1">{SkipLink}</div>
        <StepIndicator current={2} total={3} />

        <h1 className="text-2xl font-semibold text-gray-900">Set Your Weekly Schedule</h1>
        <p className="text-sm text-gray-500 mt-2">
          Set your working hours for each day and allocate your daily productivity points.
        </p>

        {/* Employment type badge */}
        <div className="flex items-center gap-2 mt-4">
          <span
            className={`inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full ${
              isFT ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {isFT ? 'Full-Time' : 'Part-Time'}
          </span>
          <span
            className="text-gray-400 cursor-default"
            title={tooltipText}
          >
            ℹ
          </span>
        </div>

        <p className="text-xs text-gray-500 mt-2">1 point ≈ 1 visit of average complexity.</p>

        <div className="mt-5">
          <RulesCard />
        </div>

        <div className="mt-5">
          <WeeklyScheduleEditor />
        </div>

        <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
          <button
            className="text-sm text-gray-500 hover:text-gray-700"
            onClick={() => setStep(1)}
          >
            ← Back
          </button>
          <div className="flex items-center gap-3">
            {!valid && isFT && (
              <span className="text-xs text-red-500">Fix errors above to continue</span>
            )}
            <button
              className={`text-sm font-medium px-5 py-2 rounded-lg text-white transition-colors ${
                valid || isPT
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-blue-300 cursor-not-allowed'
              }`}
              disabled={isFT && !valid}
              onClick={() => setStep(3)}
            >
              Continue to Service Area
            </button>
          </div>
        </div>

        <DemoToggle />
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Step 3: Select Your Service Area
  // -------------------------------------------------------------------------
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex justify-end mb-1">{SkipLink}</div>
      <StepIndicator current={3} total={3} />

      <h1 className="text-2xl font-semibold text-gray-900">Select Your Service Area</h1>
      <p className="text-sm text-gray-500 mt-2">
        Choose the branch and pod where you will primarily be receiving visit assignments.
      </p>

      {/* Info callout */}
      <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
        <span className="text-amber-500 text-lg mt-0.5">ℹ</span>
        <p className="text-sm text-amber-800">
          Your service area determines which patients and visits appear in your queue. Contact your
          supervisor to change this after setup.
        </p>
      </div>

      {/* Branch dropdown */}
      <div className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Branch <span className="text-red-500">*</span>
          </label>
          <select
            value={selectedBranch}
            onChange={e => {
              const b = e.target.value as Branch;
              setSelectedBranch(b);
              setSelectedPod(PODS[b][0]);
            }}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {BRANCHES.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        {/* Pod dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Pod <span className="text-red-500">*</span>
          </label>
          <select
            value={selectedPod}
            onChange={e => setSelectedPod(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {PODS[selectedBranch].map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Mock map */}
      <div className="mt-5">
        <ServiceAreaMap branch={selectedBranch} pod={selectedPod} />
      </div>

      {/* Confirmation row */}
      <div className="mt-4 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
        <span className="text-emerald-500 font-bold">✓</span>
        <span>
          Service Area Selected: <span className="font-medium">{selectedBranch} – {selectedPod}</span>
        </span>
      </div>

      <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
        <button
          className="text-sm text-gray-500 hover:text-gray-700"
          onClick={() => setStep(2)}
        >
          ← Back
        </button>
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg"
          onClick={() => {
            dispatch({ type: 'SET_SERVICE_AREA', branchId: selectedBranch, podId: selectedPod });
            dispatch({ type: 'COMPLETE_ONBOARDING' });
            navigate('/schedule');
          }}
        >
          Complete Setup
        </button>
      </div>

      <DemoToggle />
    </div>
  );
}
