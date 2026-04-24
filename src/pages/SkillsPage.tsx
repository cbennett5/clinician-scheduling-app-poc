import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Check } from 'lucide-react';

const LICENSE_TYPES = ['RN', 'LVN', 'PT', 'PTA', 'OT', 'COTA', 'ST', 'MSW', 'HHA', 'RD'] as const;
const ACTIVE_LICENSE = 'RN';
const EMPLOYMENT_STATUS = 'Full-time';

const VISIT_TYPES = [
  'SOC (Start of Care)',
  'ROC (Resumption of Care)',
  'Recertification visit',
  'Discharge visit',
];

const CLINICAL_PROCEDURES = [
  'Wound care',
  'Infusion/IV therapy',
  'PICC line care',
  'Foley catheter care',
  'Tracheostomy/vent care',
  'Ostomy care',
  'Insulin management',
  'Cardiac monitoring',
];

const SPECIALIZED_CARE = [
  'Pediatric care',
  'Behavioral/mental health',
  'Diabetes education',
  'Fall risk assessment',
];

const OTHER_SKILLS = [
  'Bilingual (Spanish)',
  'OASIS-certified',
];

const INITIAL_SELECTED = new Set<string>([
  'SOC (Start of Care)',
  'ROC (Resumption of Care)',
  'Wound care',
  'Foley catheter care',
  'Insulin management',
  'Diabetes education',
  'Fall risk assessment',
  'OASIS-certified',
]);

function PillGroup({
  label, options, selected, onToggle,
}: {
  label: string;
  options: string[];
  selected: Set<string>;
  onToggle: (s: string) => void;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => {
          const isSel = selected.has(opt);
          return (
            <button
              key={opt}
              onClick={() => onToggle(opt)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors ${
                isSel
                  ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
              }`}
            >
              {isSel && <Check className="w-3.5 h-3.5" />}
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function SkillsPage() {
  const [selected, setSelected] = useState<Set<string>>(new Set(INITIAL_SELECTED));
  const [savedAt, setSavedAt] = useState<string | null>('2026-04-22 09:14');
  const [dirty, setDirty] = useState(false);

  const toggle = (opt: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(opt)) next.delete(opt); else next.add(opt);
      return next;
    });
    setDirty(true);
  };

  const save = () => {
    const ts = new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
    setSavedAt(ts);
    setDirty(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Link to="/schedule" className="text-sm text-blue-600 hover:underline">← Back to My Schedule</Link>
      <h1 className="text-2xl font-semibold text-gray-900 mt-3">Clinician Profile — Skills & Certifications</h1>
      <p className="text-sm text-gray-500 mt-1">Your license is set by your administrator. Skills are clinician-managed.</p>

      {/* License Type card */}
      <section className="mt-6 bg-white border border-gray-200 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-1">
          <Lock className="w-4 h-4 text-gray-500" />
          <h2 className="text-base font-semibold text-gray-900">License Type</h2>
        </div>
        <p className="text-xs text-gray-500 mb-4">Managed by your administrator</p>

        <div className="flex flex-wrap gap-2">
          {LICENSE_TYPES.map(lt => (
            <span
              key={lt}
              className={`px-3 py-1.5 rounded-full text-sm border ${
                lt === ACTIVE_LICENSE
                  ? 'bg-blue-100 text-blue-700 border-blue-300 font-medium'
                  : 'bg-gray-50 text-gray-400 border-gray-200'
              }`}
            >
              {lt}
            </span>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3">
          <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Employment Status</span>
          <span className="inline-flex items-center bg-blue-100 text-blue-700 text-xs font-medium px-2 py-1 rounded-full">{EMPLOYMENT_STATUS}</span>
        </div>
      </section>

      {/* Certified Skills card */}
      <section className="mt-6 bg-white border border-gray-200 rounded-2xl p-5 space-y-6">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Certified Skills</h2>
          <p className="text-xs text-gray-500 mt-1">Tap to toggle. Schedulers use these to match you to appropriate visits.</p>
        </div>

        <PillGroup label="Visit Types"        options={VISIT_TYPES}        selected={selected} onToggle={toggle} />
        <PillGroup label="Clinical Procedures" options={CLINICAL_PROCEDURES} selected={selected} onToggle={toggle} />
        <PillGroup label="Specialized Care"   options={SPECIALIZED_CARE}   selected={selected} onToggle={toggle} />
        <PillGroup label="Other"              options={OTHER_SKILLS}       selected={selected} onToggle={toggle} />

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            {savedAt ? `Last updated: ${savedAt}` : 'Not yet saved'}
          </p>
          <button
            onClick={save}
            disabled={!dirty}
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg"
          >
            {dirty ? 'Save changes' : 'No changes'}
          </button>
        </div>
      </section>

      <p className="text-xs text-gray-400 mt-6 italic">
        Note: in the real product, this lives under "Clinician Profile" alongside Weekly Schedule, Service Area, and Visit Restrictions. Selections are clinician-owned and feed into the scheduler tool's clinician-matching algorithm (PRD §7.3).
      </p>
    </div>
  );
}
