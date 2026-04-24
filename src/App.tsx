import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { ScheduleProvider } from '@/state/scheduleStore';
import MySchedule from '@/pages/MySchedule';
import OnboardingFlow from '@/pages/OnboardingFlow';
import ProfileWeeklySchedule from '@/pages/ProfileWeeklySchedule';
import SkillsPage from '@/pages/SkillsPage';
import ServiceAreaPage from '@/pages/ServiceAreaPage';
import VisitRestrictionsPage from '@/pages/VisitRestrictionsPage';
import { MonthCalendarModal } from '@/components/calendar/MonthCalendarModal';

function Sidebar({ onOpenCalendar }: { onOpenCalendar: () => void }) {
  const link = (to: string, label: string) => (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `block px-4 py-2 rounded-lg text-sm ${isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-100'}`
      }
    >
      {label}
    </NavLink>
  );
  return (
    <aside className="w-56 border-r border-gray-200 bg-white p-4 flex flex-col gap-1">
      <div className="text-xs uppercase tracking-wide text-gray-400 px-4 mb-2">Adaptive · Charting</div>
      {link('/schedule', 'My Schedule')}
      <button
        onClick={onOpenCalendar}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors text-left"
      >
        <CalendarDays className="w-3.5 h-3.5 shrink-0" />
        Calendar
      </button>
      {link('/onboarding', 'Onboarding')}
      <div className="text-[10px] uppercase tracking-wide text-gray-400 px-4 pt-3 pb-1 mt-2">Profile</div>
      {link('/profile', 'Weekly Schedule')}
      {link('/skills', 'Skills & Certifications')}
      {link('/service-area', 'Service Area')}
      {link('/visit-restrictions', 'Visit Restrictions')}
    </aside>
  );
}

function AppInner() {
  const [calendarOpen, setCalendarOpen] = useState(false);

  return (
    <div className="flex h-full">
      <Sidebar onOpenCalendar={() => setCalendarOpen(true)} />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Navigate to="/schedule" replace />} />
          <Route path="/schedule" element={<MySchedule />} />
          <Route path="/onboarding" element={<OnboardingFlow />} />
          <Route path="/profile" element={<ProfileWeeklySchedule />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/service-area" element={<ServiceAreaPage />} />
          <Route path="/visit-restrictions" element={<VisitRestrictionsPage />} />
        </Routes>
      </main>
      <MonthCalendarModal open={calendarOpen} onOpenChange={setCalendarOpen} />
    </div>
  );
}

export default function App() {
  return (
    <ScheduleProvider>
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
    </ScheduleProvider>
  );
}
