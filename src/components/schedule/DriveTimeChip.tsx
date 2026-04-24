import { Car } from 'lucide-react';

export function DriveTimeChip({ minutes, miles }: { minutes: number; miles: number }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-gray-500 px-3 py-1 ml-12">
      <Car className="w-3 h-3" />
      <span>{minutes} min drive · {miles} mi</span>
    </div>
  );
}
