import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { CalendarDays, Menu } from 'lucide-react';
import { ScheduleProvider } from '@/state/scheduleStore';
import MySchedule from '@/pages/MySchedule';
import OnboardingFlow from '@/pages/OnboardingFlow';
import ProfileWeeklySchedule from '@/pages/ProfileWeeklySchedule';
import SkillsPage from '@/pages/SkillsPage';
import ServiceAreaPage from '@/pages/ServiceAreaPage';
import VisitRestrictionsPage from '@/pages/VisitRestrictionsPage';
import ClinicianStatsPage from '@/pages/ClinicianStatsPage';
import { MonthCalendarModal } from '@/components/calendar/MonthCalendarModal';
import { VisitModalsHost } from '@/components/modals/VisitModalsHost';
import { ViewportProvider, useIsMobile } from '@/viewport/ViewportContext';
import { ViewportToggle } from '@/viewport/ViewportToggle';
import { DeviceFrame } from '@/viewport/DeviceFrame';

function Sidebar({ onOpenCalendar, calendarOpen }: { onOpenCalendar: () => void; calendarOpen: boolean }) {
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
        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors text-left ${
          calendarOpen ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-100'
        }`}
      >
        <CalendarDays className="w-3.5 h-3.5 shrink-0" />
        Calendar
      </button>
      <div className="text-[10px] uppercase tracking-wide text-gray-400 px-4 pt-3 pb-1 mt-2">Profile</div>
      {link('/profile', 'Weekly Schedule')}
      {link('/skills', 'Skills & Certifications')}
      {link('/service-area', 'Service Area')}
      {link('/visit-restrictions', 'Visit Restrictions')}
      {link('/stats', 'Clinician Stats')}
      <div className="mt-auto pt-3 border-t border-gray-100">
        {link('/onboarding', 'Onboarding')}
      </div>
    </aside>
  );
}

function MobileTopBar({ onOpenCalendar, onOpenMenu }: { onOpenCalendar: () => void; onOpenMenu: () => void }) {
  return (
    <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200 bg-white">
      <button onClick={onOpenMenu} className="p-2 hover:bg-gray-100 rounded-lg" aria-label="Open menu">
        <Menu className="w-5 h-5 text-gray-700" />
      </button>
      <div className="text-xs uppercase tracking-wide text-gray-400">Adaptive · Charting</div>
      <button onClick={onOpenCalendar} className="p-2 hover:bg-gray-100 rounded-lg" aria-label="Open calendar">
        <CalendarDays className="w-5 h-5 text-gray-700" />
      </button>
    </div>
  );
}

function MobileMenuSheet({ open, onClose, onOpenCalendar }: { open: boolean; onClose: () => void; onOpenCalendar: () => void }) {
  if (!open) return null;
  const item = (to: string, label: string) => (
    <NavLink
      to={to}
      onClick={onClose}
      className={({ isActive }) =>
        `block px-4 py-3 rounded-lg text-sm ${isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-100'}`
      }
    >
      {label}
    </NavLink>
  );
  return (
    <div className="absolute inset-0 z-50 bg-black/40" onClick={onClose}>
      <div className="absolute left-0 top-0 bottom-0 w-72 bg-white p-4 flex flex-col gap-1" onClick={e => e.stopPropagation()}>
        <div className="text-xs uppercase tracking-wide text-gray-400 px-4 mb-2">Adaptive · Charting</div>
        {item('/schedule', 'My Schedule')}
        <button
          onClick={() => { onClose(); onOpenCalendar(); }}
          className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm text-gray-700 hover:bg-gray-100 text-left"
        >
          <CalendarDays className="w-3.5 h-3.5 shrink-0" /> Calendar
        </button>
        {item('/stats', 'Clinician Stats')}
        <div className="text-[10px] uppercase tracking-wide text-gray-400 px-4 pt-3 pb-1 mt-2">Profile</div>
        {item('/profile', 'Weekly Schedule')}
        {item('/skills', 'Skills & Certifications')}
        {item('/service-area', 'Service Area')}
        {item('/visit-restrictions', 'Visit Restrictions')}
        {item('/stats', 'Clinician Stats')}
        <div className="mt-3 pt-3 border-t border-gray-100">
          {item('/onboarding', 'Onboarding')}
        </div>
      </div>
    </div>
  );
}

function AppInner() {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isMobile = useIsMobile();

  return (
    <div className={`${isMobile ? 'flex flex-col' : 'flex'} h-full relative`}>
      {!isMobile && <Sidebar onOpenCalendar={() => setCalendarOpen(true)} calendarOpen={calendarOpen} />}
      {isMobile && (
        <>
          <MobileTopBar onOpenCalendar={() => setCalendarOpen(true)} onOpenMenu={() => setMobileMenuOpen(true)} />
          <MobileMenuSheet open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} onOpenCalendar={() => setCalendarOpen(true)} />
        </>
      )}
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Navigate to="/schedule" replace />} />
          <Route path="/schedule" element={<MySchedule />} />
          <Route path="/onboarding" element={<OnboardingFlow />} />
          <Route path="/profile" element={<ProfileWeeklySchedule />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/service-area" element={<ServiceAreaPage />} />
          <Route path="/visit-restrictions" element={<VisitRestrictionsPage />} />
          <Route path="/stats" element={<ClinicianStatsPage />} />
        </Routes>
      </main>
      <MonthCalendarModal open={calendarOpen} onOpenChange={setCalendarOpen} />
      <VisitModalsHost />
    </div>
  );
}

export default function App() {
  return (
    <ViewportProvider>
      <ScheduleProvider>
        <BrowserRouter>
          <ViewportToggle />
          <DeviceFrame>
            <AppInner />
          </DeviceFrame>
        </BrowserRouter>
      </ScheduleProvider>
    </ViewportProvider>
  );
}
