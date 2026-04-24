export default function ProfileStub() {
  const summary = [
    { label: 'Total Points This Week', value: '35 / 28' },
    { label: 'Total Working Hours', value: '45 hrs' },
    { label: 'Working Days', value: '5 / 7' },
    { label: 'Daily Avg Hours', value: '9 hrs' },
  ];
  const days = [
    { day: 'MON', status: 'Working', hours: '08:00 – 17:00', target: '7' as const, points: '7 points' },
    { day: 'TUE', status: 'Working', hours: '08:00 – 17:00', target: '7' as const, points: '7 points' },
    { day: 'WED', status: 'Working', hours: '08:00 – 17:00', target: '7' as const, points: '7 points' },
    { day: 'THU', status: 'Working', hours: '08:00 – 17:00', target: '7' as const, points: '7 points' },
    { day: 'FRI', status: 'Working', hours: '08:00 – 17:00', target: '7' as const, points: '7 points' },
    { day: 'SAT', status: 'Day Off', hours: 'On-call available', target: '—', points: '—' },
    { day: 'SUN', status: 'Day Off', hours: 'On-call available', target: '—', points: '—' },
  ];
  return (
    <div className="max-w-5xl mx-auto p-6">
      <a href="/schedule" className="text-sm text-blue-600 hover:underline">← Back to My Schedule</a>
      <h1 className="text-2xl font-semibold text-gray-900 mt-3">Clinician Profile — Weekly Schedule</h1>

      <div className="grid grid-cols-4 gap-3 mt-6">
        {summary.map(s => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className="text-lg font-semibold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl mt-6 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3 text-left">Day</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Working Hours</th>
              <th className="px-4 py-3 text-left">Daily Target</th>
              <th className="px-4 py-3 text-left">Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {days.map(d => (
              <tr key={d.day}>
                <td className="px-4 py-3 font-medium">{d.day}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${d.status === 'Working' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{d.status}</span>
                </td>
                <td className="px-4 py-3 text-gray-700">{d.hours}</td>
                <td className="px-4 py-3 text-gray-700">{d.target}</td>
                <td className="px-4 py-3 text-gray-700">{d.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400 mt-6 italic">This page is a stub. Full Profile (Service Area, Skills, Visit Restrictions, exceptions, time-varying schedules) will be built in a future phase.</p>
    </div>
  );
}
