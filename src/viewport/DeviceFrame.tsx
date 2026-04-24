import type { ReactNode } from 'react';
import { useViewport } from './ViewportContext';

export function DeviceFrame({ children }: { children: ReactNode }) {
  const { mode } = useViewport();

  if (mode === 'desktop') {
    return <div className="h-full">{children}</div>;
  }

  if (mode === 'tablet') {
    return (
      <div className="min-h-full bg-gray-100 flex flex-col items-center justify-start pt-16 pb-6 px-6 overflow-auto">
        <div className="bg-gray-900 rounded-[36px] p-3 shadow-2xl">
          <div
            className="bg-white rounded-[24px] overflow-hidden relative"
            style={{ width: '1024px', height: '768px' }}
          >
            {children}
          </div>
        </div>
        <div className="mt-3 text-xs text-gray-500">iPad-sized viewport (1024×768)</div>
      </div>
    );
  }

  // mobile
  return (
    <div className="min-h-full bg-gray-100 flex flex-col items-center justify-start pt-16 pb-6 px-6 overflow-auto">
      <div className="bg-gray-900 rounded-[48px] p-2.5 shadow-2xl relative">
        {/* notch */}
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-6 bg-gray-900 rounded-b-2xl z-20" />
        <div
          className="bg-white rounded-[38px] overflow-hidden relative"
          style={{ width: '390px', height: '844px' }}
        >
          {children}
        </div>
      </div>
      <div className="mt-3 text-xs text-gray-500">iPhone-sized viewport (390×844)</div>
    </div>
  );
}
