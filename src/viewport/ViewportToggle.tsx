import { Monitor, Tablet, Smartphone } from 'lucide-react';
import { useViewport } from './ViewportContext';
import type { ViewportMode } from './ViewportContext';

const OPTIONS: { value: ViewportMode; label: string; icon: typeof Monitor }[] = [
  { value: 'desktop', label: 'Desktop', icon: Monitor },
  { value: 'tablet',  label: 'Tablet',  icon: Tablet  },
  { value: 'mobile',  label: 'Mobile',  icon: Smartphone },
];

export function ViewportToggle() {
  const { mode, setMode } = useViewport();
  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[100] bg-white border border-gray-200 rounded-full shadow-md p-0.5 flex gap-0.5">
      <span className="text-[10px] uppercase tracking-wide text-gray-400 px-2.5 py-1 self-center">Demo viewport</span>
      {OPTIONS.map(o => {
        const Icon = o.icon;
        const active = mode === o.value;
        return (
          <button
            key={o.value}
            onClick={() => setMode(o.value)}
            className={`px-2.5 py-1 rounded-full text-xs flex items-center gap-1.5 transition-colors ${
              active ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
            title={`Switch to ${o.label}`}
          >
            <Icon className="w-3.5 h-3.5" />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
