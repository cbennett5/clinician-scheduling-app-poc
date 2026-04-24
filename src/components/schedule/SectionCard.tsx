import { useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

type Tint = 'red' | 'amber' | 'yellow' | 'blue' | 'neutral' | 'green';

const TINT_CLASSES: Record<Tint, string> = {
  red: 'bg-red-50 border-red-200',
  amber: 'bg-amber-50 border-amber-200',
  yellow: 'bg-yellow-50 border-yellow-200',
  blue: 'bg-blue-50 border-blue-200',
  green: 'bg-green-50 border-green-200',
  neutral: 'bg-white border-gray-200',
};

const ICON_CLASSES: Record<Tint, string> = {
  red: 'text-red-600',
  amber: 'text-amber-600',
  yellow: 'text-yellow-700',
  blue: 'text-blue-600',
  green: 'text-green-600',
  neutral: 'text-gray-600',
};

export function SectionCard({
  title, subtitle, count, tint = 'neutral', icon, defaultOpen = true, children,
}: {
  title: string;
  subtitle?: string;
  count?: number;
  tint?: Tint;
  icon?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`border rounded-2xl ${TINT_CLASSES[tint]} mb-4`}>
      <header
        className="flex items-center justify-between px-5 py-4 cursor-pointer select-none"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-3">
          {icon && <span className={ICON_CLASSES[tint]}>{icon}</span>}
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {title}{count !== undefined ? <span className="text-gray-500 font-normal ml-2">({count})</span> : null}
            </h2>
            {subtitle && <p className="text-xs text-gray-600 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${open ? '' : '-rotate-90'}`} />
      </header>
      {open && <div className="px-5 pb-5 space-y-3">{children}</div>}
    </section>
  );
}
