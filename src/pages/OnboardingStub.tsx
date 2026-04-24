export default function OnboardingStub() {
  const days = [
    { day: 'Mon', enabled: true, start: '08:00', end: '17:00', points: 7 },
    { day: 'Tue', enabled: true, start: '08:00', end: '17:00', points: 7 },
    { day: 'Wed', enabled: true, start: '08:00', end: '17:00', points: 7 },
    { day: 'Thu', enabled: true, start: '08:00', end: '17:00', points: 7 },
    { day: 'Fri', enabled: true, start: '08:00', end: '17:00', points: 7 },
    { day: 'Sat', enabled: false, start: '', end: '', points: 0 },
    { day: 'Sun', enabled: false, start: '', end: '', points: 0 },
  ];
  const total = days.reduce((s, d) => s + d.points, 0);
  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-semibold text-gray-900">Set Your Weekly Schedule</h1>
      <p className="text-sm text-gray-500 mt-1">Set working hours and daily productivity points</p>
      <span className="inline-flex items-center bg-blue-100 text-blue-700 text-xs font-medium px-2 py-1 rounded-full mt-3">Full-Time</span>
      <p className="text-xs text-gray-500 mt-2">1 point ≈ 1 visit of average complexity.</p>

      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mt-6">
        <h2 className="text-sm font-semibold text-blue-900">Weekly Availability: {total} / 35 points</h2>
        <div className="mt-2 w-full h-2 bg-blue-100 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600" style={{ width: `${Math.min(100, (total / 35) * 100)}%` }} />
        </div>
        <p className="text-xs text-blue-800 mt-2 font-medium">Full-time availability: 35 points/week (required)</p>
        <p className="text-xs text-blue-700">Expected completion: 28 points/week to maintain full-time status</p>
      </div>

      <div className="mt-6 space-y-2">
        {days.map(d => (
          <div key={d.day} className="bg-white border border-gray-200 rounded-xl p-3 flex items-center gap-4">
            <input type="checkbox" defaultChecked={d.enabled} />
            <span className="text-sm font-medium text-gray-900 w-12">{d.day}</span>
            {d.enabled ? (
              <>
                <input type="time" defaultValue={d.start} className="border border-gray-200 rounded px-2 py-1 text-sm" />
                <span className="text-gray-400 text-sm">to</span>
                <input type="time" defaultValue={d.end} className="border border-gray-200 rounded px-2 py-1 text-sm" />
                <div className="ml-auto flex items-center gap-2">
                  <button className="w-7 h-7 border border-gray-200 rounded">−</button>
                  <span className="text-sm w-8 text-center">{d.points}</span>
                  <button className="w-7 h-7 border border-gray-200 rounded">+</button>
                  <span className="text-xs text-gray-500">pts</span>
                </div>
              </>
            ) : (
              <span className="text-sm text-gray-400">Day off</span>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-200">
        <span className="text-xs text-gray-500">Step 2 of 3</span>
        <button className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg">Continue to Service Area</button>
      </div>
      <p className="text-xs text-gray-400 mt-6 italic">This page is a stub. Full onboarding (3-step flow with FT/PT validation) will be built in a future phase.</p>
    </div>
  );
}
