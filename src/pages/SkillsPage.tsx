import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Check, Plus, Minus, Send, Clock } from 'lucide-react';
import { CLINICIAN_CERTS } from '@/data/mockData';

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

const APPROVED_INITIAL = new Set<string>(CLINICIAN_CERTS);

type PendingChange = { skill: string; direction: 'add' | 'remove' };

function PillGroup({
  label, options, approved, pending, onToggle, locked,
}: {
  label: string;
  options: string[];
  approved: Set<string>;
  pending: Map<string, 'add' | 'remove'>;
  onToggle: (s: string) => void;
  locked: boolean;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => {
          const isApproved = approved.has(opt);
          const pendingDir = pending.get(opt);
          const willBeSelected = pendingDir === 'add' || (isApproved && pendingDir !== 'remove');
          const hasPending = pendingDir !== undefined;

          let cls = '';
          if (hasPending && pendingDir === 'add') {
            cls = 'bg-amber-50 text-amber-800 border-amber-300 border-dashed';
          } else if (hasPending && pendingDir === 'remove') {
            cls = 'bg-amber-50 text-amber-800 border-amber-300 border-dashed line-through';
          } else if (willBeSelected) {
            cls = 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700';
          } else {
            cls = 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50';
          }

          return (
            <button
              key={opt}
              onClick={() => !locked && onToggle(opt)}
              disabled={locked}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors ${cls} ${locked ? 'cursor-not-allowed opacity-80' : ''}`}
              title={
                pendingDir === 'add' ? 'Request to add — pending administrator approval' :
                pendingDir === 'remove' ? 'Request to remove — pending administrator approval' :
                isApproved ? 'Currently approved on your profile — tap to request removal' :
                'Tap to request adding to your profile'
              }
            >
              {willBeSelected && !hasPending && <Check className="w-3.5 h-3.5" />}
              {pendingDir === 'add' && <Plus className="w-3.5 h-3.5" />}
              {pendingDir === 'remove' && <Minus className="w-3.5 h-3.5" />}
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function SkillsPage() {
  const [approved, setApproved] = useState<Set<string>>(new Set(APPROVED_INITIAL));
  const [pending, setPending] = useState<Map<string, 'add' | 'remove'>>(new Map());
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);
  const [requestPending, setRequestPending] = useState(false);

  const toggle = (skill: string) => {
    setPending(prev => {
      const next = new Map(prev);
      const isApproved = approved.has(skill);
      const current = next.get(skill);
      if (current === 'add') next.delete(skill);              // undo add
      else if (current === 'remove') next.delete(skill);      // undo remove
      else if (isApproved) next.set(skill, 'remove');         // request remove
      else next.set(skill, 'add');                             // request add
      return next;
    });
  };

  const submit = () => {
    if (pending.size === 0) return;
    const ts = new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
    setSubmittedAt(ts);
    setRequestPending(true);
  };

  const adminApprove = () => {
    // POC-only "admin approves" affordance to demonstrate the round-trip.
    setApproved(prev => {
      const next = new Set(prev);
      pending.forEach((dir, skill) => {
        if (dir === 'add') next.add(skill);
        else next.delete(skill);
      });
      return next;
    });
    setPending(new Map());
    setRequestPending(false);
  };

  const cancelRequest = () => {
    setPending(new Map());
    setRequestPending(false);
  };

  const pendingChanges: PendingChange[] = useMemo(() => {
    return Array.from(pending.entries()).map(([skill, direction]) => ({ skill, direction }));
  }, [pending]);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Link to="/schedule" className="text-sm text-blue-600 hover:underline">← Back to My Schedule</Link>
      <h1 className="text-2xl font-semibold text-gray-900 mt-3">Clinician Profile — Skills & Certifications</h1>
      <p className="text-sm text-gray-500 mt-1">Your license is set by your administrator. Skill changes require administrator approval before they take effect.</p>

      {/* Pending request banner */}
      {requestPending && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-amber-900">Request submitted — awaiting administrator approval</p>
            <p className="text-xs text-amber-700 mt-0.5">
              Submitted {submittedAt}. Your administrator will review and approve or reject. You'll be notified when it's reviewed.
            </p>
            <p className="text-xs text-amber-600 mt-1">{pendingChanges.length} change{pendingChanges.length !== 1 ? 's' : ''} pending: {pendingChanges.map(c => `${c.direction === 'add' ? '+' : '−'} ${c.skill}`).join(' · ')}</p>
            <div className="mt-2 flex gap-3">
              <button
                onClick={adminApprove}
                className="text-xs text-emerald-700 font-medium hover:underline"
                title="POC-only — simulates the administrator approving your request"
              >
                Demo: simulate admin approval →
              </button>
              <button
                onClick={cancelRequest}
                className="text-xs text-gray-600 hover:underline"
              >
                Cancel request
              </button>
            </div>
          </div>
        </div>
      )}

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
          <p className="text-xs text-gray-500 mt-1">
            Tap a skill to <strong>request to add</strong> or <strong>request to remove</strong> it. All changes require administrator approval before they show up on your profile (and before schedulers can use them to assign visits).
          </p>
        </div>

        <PillGroup label="Visit Types"        options={VISIT_TYPES}        approved={approved} pending={pending} onToggle={toggle} locked={requestPending} />
        <PillGroup label="Clinical Procedures" options={CLINICAL_PROCEDURES} approved={approved} pending={pending} onToggle={toggle} locked={requestPending} />
        <PillGroup label="Specialized Care"   options={SPECIALIZED_CARE}   approved={approved} pending={pending} onToggle={toggle} locked={requestPending} />
        <PillGroup label="Other"              options={OTHER_SKILLS}       approved={approved} pending={pending} onToggle={toggle} locked={requestPending} />

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500 pt-3 border-t border-gray-100">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-600" /> Approved on profile
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-50 border-2 border-dashed border-amber-300" /> Pending change
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-white border border-gray-300" /> Not on profile
          </span>
        </div>

        {/* Submit row */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 flex-wrap gap-2">
          <p className="text-xs text-gray-500">
            {pending.size === 0
              ? 'No pending changes.'
              : `${pending.size} change${pending.size !== 1 ? 's' : ''} ready to submit for approval.`}
          </p>
          <button
            onClick={submit}
            disabled={pending.size === 0 || requestPending}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg"
          >
            <Send className="w-3.5 h-3.5" />
            {requestPending ? 'Request pending' : 'Submit Request for Approval'}
          </button>
        </div>
      </section>

      <p className="text-xs text-gray-400 mt-6 italic">
        Note: in the real product, this lives under "Clinician Profile" alongside Weekly Schedule, Service Area, and Visit Restrictions. Skill changes flow to an administrator review queue (PRD §7.3 — clarified during POC iteration).
      </p>
    </div>
  );
}
