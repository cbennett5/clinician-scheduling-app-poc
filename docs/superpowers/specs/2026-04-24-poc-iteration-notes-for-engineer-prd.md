# POC Iteration Notes — for the Engineer-Ready PRD

**Owner:** Christian Bennett
**Date:** 2026-04-24
**Companion to:** `clinician_scheduling_prd.md` (the original PRD on Desktop)

This document captures the **decisions, additions, deviations, and out-of-scope flags** that emerged during the POC iteration. Engineers should read this *alongside* the original PRD before implementation. Any conflict between this doc and the original PRD: this doc wins (it reflects the latest product thinking after seeing the design come to life).

---

## 1. Deliberate deviations from the original PRD

These were intentional product choices made during POC iteration; engineers should not "fix" them back to the PRD's wording.

### 1.1 Confirm-with-patient method capture — REMOVED
**PRD §4.5.1** described a modal asking *how* the clinician confirmed (phone / text / in-person / other). **Removed.** The Scheduled → Confirmed transition is now a single click. The accountability concern is real but the modal added friction without measurable value during the POC. The reducer's `CONFIRM_VISIT` action still accepts an optional `method` parameter for forward-compat — it just isn't surfaced in the UI.

### 1.2 Visits auto-move out of Confirmed Schedule when terminal
**Clarification to §4.** Originally the PRD implied visits stayed in the "Confirmed Schedule" section across all states. POC clarified: the Confirmed Schedule should show only *in-flight* visits (scheduled / confirmed / en_route / in_progress / unscheduled). Once a visit hits `completed_no_docs` or `completed`, it leaves the timeline and only appears in its downstream section ("Visits That Need Documentation" or "Documentation Complete"). Same for `missed` (moves to Missed Visits) and `canceled` (moves to Declined & Rescheduled archive).

### 1.3 Two-button completion when In Progress
**Extension to §4.5.1.** When a visit is `in_progress`, the action area shows TWO buttons: **Mark Complete · Docs Pending** (existing path → `completed_no_docs`) and **Mark Complete · Docs Done** (skip straight to `completed`). The Docs Done button is blocked when there are unattested Buddy Codes — clicking it surfaces the `IncompleteActionsModal` so the clinician can attest right there.

### 1.4 Cascading duration shift
**Clarification to §6.5.** When a clinician edits a visit's duration via the inline `EditableDuration`, the reducer cascades the delta to all *subsequent same-day non-terminal* visits. So shortening Margaret Chen's visit by 15 min shifts every later visit forward by 15 min. Terminal visits (completed, missed, canceled) don't move. **PRD decision needed:** is this the intended behavior, or should clinicians manually re-time downstream visits?

### 1.5 Accept-with-position modal
**Addition to §4.4.** When a clinician taps **Accept** on an unconfirmed visit, instead of the visit immediately landing in the Confirmed Schedule (and requiring a separate "Set time" step), an `AcceptInsertModal` opens showing the day's existing visits and lets the clinician choose where in the order to insert the new patient. Confirms with **Accept & Insert**. PRD §6.5 had a "time-assignment modal"; this adds the *position* step before time.

### 1.6 Reschedule sends back to scheduler
**Clarification to §6.3.** Submitting the Reschedule modal removes the visit from the Unconfirmed list (treated like Decline — sent back to the scheduler with reason + notes). Both Decline and Reschedule add the visit to a `Declined & Rescheduled` archive shown at the bottom of the page (auto-collapsed) so the clinician has a record of what they sent back.

### 1.7 Skills & Certifications requires administrator approval
**Extension to §7.3.** Originally the page allowed direct edits. Per POC iteration: changes are now *requested* (pending changes shown with dashed border + amber styling) and submitted via "Submit Request for Approval." The submission is queued for the administrator. A demo affordance simulates admin approval for the POC.

### 1.8 PTO requires manager approval
**Addition.** When a clinician picks the PTO type in the Add to Schedule dialog, an amber callout appears: *"PTO requires manager approval. Submitting this will create a request that goes to your scheduling manager — your dates won't block the schedule until it's approved."* Submit button label changes to **Submit for Approval**.

### 1.9 Section terminology updates
- "Visits Closed" → **"Documentation Complete"**
- "Pullable Future Appointments" → **"Future appointments that could be pulled to this day"**
- "Close out visit" (button) → **"Mark Documentation Complete"**
- All lifecycle CTAs follow the **"Mark X"** pattern: Mark Confirmed / Mark En Route / Mark In Progress / Mark Complete / Mark Documentation Complete / Mark Visit Canceled / Mark Visit Declined / Mark as Missed / etc.
- Notes terminology: **"Visit Note"** for visit-card notes, **"Note to scheduler"** in scheduler-facing modals (Decline, Reschedule)

### 1.10 Pull to this day requires confirmation
**Addition to §4.6.** "Pull to Today" was renamed to **"Pull to this day"** (date-picker can be on any day, not just today). Tapping the button now opens a `PullToThisDayConfirmModal` showing the patient's full context (currently-scheduled date, address, phone, service code, diagnosis, allergies, primary physician, order form link) before confirming. This is a sensitive cross-day action — the confirmation is intentional.

### 1.11 Open Visit and View Documentation are separate menu items
**Addition.** The visit-card overflow menu now includes both **Open Visit** (full visit screen — patient chart, vitals, assessment forms) and **View Documentation** (narrative notes flow). They both deep-link to the existing Charting app — the distinction matters because clinicians do these at different points in the workflow.

### 1.12 Onboarding language simplified
**Clarification to §3.2.** Original PRD had two numbers: 35 points/week (availability requirement) and 28 points/week (completion expectation). Simplified to a single rule: **"Full-time clinicians are required to do a minimum of 7 points a day for 5 days (35/week) to be considered full-time."** No more 28 anywhere.

### 1.13 Daily Target stepper removed
**Clarification to §7.1.** Original PRD had two steppers per day (availability points + Daily Target). Removed the Daily Target stepper — the points stepper is now the single source of truth for both availability and target. Avoids confusion.

### 1.14 Required Actions auto-open on In Progress
**Addition.** When a visit transitions to `in_progress`, the RequiredActions panel inside the visit card auto-opens so the clinician sees the Buddy Code checklist immediately without an extra tap. On mobile, the entire visit card auto-expands (only when there are buddy codes).

### 1.15 Right-hand panel behavior
**Additions to §5.** The RHS panel is now:
- **Resizable** by dragging its left edge (280–600px range)
- **Auto-collapsing** below the `lg` breakpoint (1024px) — falls back to a clickable rail
- **Drag-past-min auto-collapses** — drag the handle far right past the min width and it snaps closed
- **Tablet mode disables drag** but minimize still works
- **"Next Up" priority**: shows earliest en_route/in_progress visit if any exist, otherwise earliest scheduled/confirmed
- **"Leave by"** = visit start time minus computed drive time from previous location
- All visit-card actions are also available on the RHS (single source of truth via shared `VisitOverflowMenu`)
- **Patient Details collapsed by default** (semantic `<details>` element) — visible details below

### 1.16 Day Totals card
**Addition.** A 6-tile stats grid at the bottom of the My Schedule page: Visits Completed / Visits Remaining / Total Drive Time / Total Mileage / Actions Attested (X/Y) / Hours Scheduled. Computed from current state. Tablet shows 3 cols; mobile shows 2.

### 1.17 Missed Visits and Declined & Rescheduled sections
**Addition to §4.** Two new sections at the bottom of the My Schedule page (in addition to the existing Documentation Complete):
- **Missed Visits** (red tint) — visits the clinician marked as missed during the day
- **Declined & Rescheduled** (neutral tint, auto-collapsed) — archive of unconfirmed visits the clinician sent back to the scheduler

### 1.18 Mobile-specific behaviors
- Visit cards on mobile use a **compact 2-row header** (time/name/status pill, then action+menu+expand chevron). Tap chevron to expand to full details.
- Address + phone are **always visible** on mobile cards (no expansion required) — they're tap-to-call and tap-to-map.
- Visit notes are **always visible** on mobile (saved note OR small "+ Add visit note" link).
- Mobile lifecycle action button uses **shorter labels** ("Mark Confirmed" / "Mark En Route" / "Mark In Progress" / "Mark Complete" / "Mark Docs Complete").
- Mobile sidebar is a **hamburger menu** (slide-out sheet); RHS panel is hidden entirely on mobile (everything accessible inline on the card).

### 1.19 Multi-day support
**Addition.** State stores visits by date (`visitsByDate: Record<string, Visit[]>`); the page header date navigator (chevrons + month-name button) lets the clinician navigate any day forward or back. The "Calendar" link in the sidebar opens a month-grid calendar modal with patient search.

### 1.20 Start My Day banner — 4 states
**Implementation of §4.9 expanded to a full state machine.** The banner above the schedule has 4 states:
1. **Pre-day** (no startTime) — "Good morning/afternoon, {name}" + Start My Day button + status pill summary
2. **In progress** (startTime, no endTime) — compact "Day started at HH:MM" + edit button + status pills + End Day
3. **Day complete cleanly** (endTime + all visits Completed) — celebration banner + "Plan Tomorrow →" CTA when tomorrow has visits + Dismiss
4. **Day ended with open items** (endTime + non-terminal visits exist) — amber warning + "Resume Day" + "View open items"

Plus a **"You didn't end your day yesterday"** persistent banner above when the previous day's clinician_day record has startTime but no endTime.

---

## 2. Out of scope for V1 (POC mocks shown)

These are placeholders in the POC. Each shows a `ChartingHandoffModal` (for Charting team flows) or a "POC mock — out of scope for V1" amber banner.

| Feature | Where in POC | Real product owner / ETA |
|---|---|---|
| Real PDF viewer for order forms | "View Order Form (PDF)" buttons | TBD — needs viewer integration |
| Open Visit deep-link to Charting | Visit overflow menu, RHS panel | Charting team |
| View Documentation deep-link | Visit overflow menu, RHS panel | Charting team |
| Complete Documentation flow | Overdue Docs, Docs Due section CTAs | Charting team (existing) |
| Review & Fix QA Rejection flow | QA Rejections section CTA | Charting team (existing) |
| Voice Scribe | RHS panel button | Charting team |
| Custom service area polygon editor | "Edit Polygon" / "+ Add Service Area" | V2 per PRD §7.2 / open question #12 |
| Real Google Maps integration | All map placeholders are SVG mocks | V2 — needs Google Maps API or AWS Location |
| Real-time drive time computation | Currently a deterministic hash mock | Google Maps API (or AWS Location per §8) — should refresh on a 5-min interval per §8 |
| Visit Restrictions enforcement | Page exists, marked "POC mock" | Out of V1 scope (see banner on page) |
| Clinician Stats dashboard | Page exists, marked "POC mock" | Out of V1 scope (see banner on page) |
| HCHB sync (PointCare ETL) | Mock data only | Per §11 |
| Statsig feature gating | Not implemented | Per §10 |
| PWA / offline / service worker | Not implemented | Per §1.5 |
| Authentication and RBAC | Not implemented | Per §9 |
| Patient availability surfacing | Not implemented | Per §6.9 (deferred to V2) |
| Calendar full-page view in profile | Modal only | Per §7.1.2 deferred |
| Per-week schedule overrides | Not implemented in UI | Per §7.1.1 (data model in place) |
| Certification-gated visit warning UI for V1 | Implemented in POC | Per open question #22 — POC choice was to ship the warning |

---

## 3. Mock data caveats for engineers

- **Today is hardcoded to Tuesday, April 21, 2026.** All data is anchored on this date. Replace with real `clinician_id`-scoped data on day-of in production.
- **Patient data is fictional but varied** across all 22 sample patients (varied DOB, sex, language, diagnoses, insurance, allergies, fall risk, primary physician, care details, emergency contact). Designed to *look* realistic; not derived from any real patient record.
- **Buddy Code names match PRD §12.2 exactly** (canonical names + short clinical descriptions). Engineers should preserve these strings.
- **Drive times are deterministic mocks** computed from a hash of address pairs. Replace with real Google Maps API in production.
- **The mock SVG maps** (RouteMap and ServiceAreaMap) are the same regardless of what pod is selected — they're for demo only. Replace with real maps.
- **Calendar sample data** for April 7-11, 2026 + April 22, 2026 is seeded so the calendar shows non-empty cells; remove for production.
- **Yesterday (April 20, 2026)** has a clinician_day record with `startTime` and no `endTime` so the "didn't end your day yesterday" banner is visible by default. Remove for production.

---

## 4. POC-only affordances to remove for production

- Device viewport toggle (top-of-page Desktop/Tablet/Mobile pill) — `src/viewport/ViewportToggle.tsx`. Real product responds to actual viewport width via Tailwind responsive classes plus `useIsMobile`/`useIsTabletOrSmaller` hooks (which would be backed by media queries instead of the toggle).
- "Reset & re-walk (demo)" link in OnboardingFlow when `onboardingComplete` is true.
- "Demo: Switch to Part-Time / Full-Time" toggle at the bottom of OnboardingFlow steps.
- "Demo: simulate admin approval →" link on the Skills page pending-changes banner.
- `ChartingHandoffModal` — replace each instance with the real deep-link to the Charting app or remove the click handler if the route is direct.
- "Mark as resolved (POC)" buttons in the ChartingHandoffModal for overdue docs / QA rejections — these simulate the round-trip; real product gets resolution back via HCHB sync.
- The "POC mock — out of scope for V1" amber banners on Visit Restrictions and Clinician Stats pages.
- The "Demo only — note stored locally, not persisted" disclaimer on the Pullable visit notes (now actually persisted via `SET_NOTES` action — the disclaimer is stale; remove if note persistence is wired to the real API).

---

## 5. Architecture notes for engineers

- **State management:** A single `useReducer` in `src/state/scheduleStore.tsx` holds all visit and schedule state. The reducer is large (~600 lines) but flat and predictable. **Recommended** for production: keep the reducer pattern but split into "slices" by concern (visits / day / onboarding / exceptions / restrictions / calendar) once the API integration is in.
- **Modal architecture:** `<VisitModalsHost />` (mounted once at the App level) renders exactly one visit-scoped modal at a time based on `state.openVisitModal`. Components dispatch `OPEN_VISIT_MODAL { modalType, visitId }` to open. Replicate this pattern for any new visit-scoped modals.
- **Time formatting:** Single source of truth `formatTimeOfDay()` in `src/lib/formatTime.ts`. Always use it — never call `toLocaleTimeString` directly.
- **Phone / address links:** `phoneHref()` and `addressHref()` in `src/lib/contactHref.ts`. Address opens `https://maps.google.com/?q=...` (intercepted by native maps app on iOS/Android); phone opens `tel:` URI.
- **Drive time:** `mockDriveTime(visitA, visitB)` in `src/lib/driveTime.ts`. Replace with the real Google Maps Distance Matrix call (or AWS Location). Should be cached / debounced; PRD §8 mentions 5-min refresh interval.
- **Out-of-scope handoffs:** `ChartingHandoffModal` with a `flow` prop is the standard pattern. Six flows defined in `src/data/handoffCopy.ts`: complete-docs, qa-review, open-visit, voice-scribe, view-pdf, polygon-editor.
- **Component reuse:** `<VisitOverflowMenu />`, `<TerminalVisitRow />`, `<VisitNotes />`, `<EditableDuration />`, `<RequiredActions />`, `<StatusPill />`, `<StatusPills />`, `<LifecycleActionButton />`, `<InProgressActions />` are all reusable across the visit card / RHS panel / sections.
- **Calendar:** Lives in `src/components/calendar/` — split into 8 focused files (`MonthCalendarModal.tsx` orchestrates; `CalendarCell`, `CalendarGrid`, `EventPill`, `DayPopover`, `DayBottomSheet`, `MonthlyTotals`, `PatientSearchResults`, plus `calendarHelpers.ts` and `calendarTypes.ts`).
- **Sheet primitive:** `src/components/ui/sheet.tsx` wraps Radix Dialog with bottom-slide animation. Used for the calendar's day-detail bottom sheet on mobile. Reusable for any future bottom-sheet UX.
- **Performance:** `<VisitCard />` is wrapped in `React.memo` with a shallow `visit` reference comparator. State changes that don't affect a visit's reference don't re-render its card. Sub-components subscribe to the store directly so they update independently.

---

## 6. Open questions surfaced during POC iteration

These are new questions that emerged from building the POC. They're in addition to the original PRD §15 open questions.

1. **Cascading duration shift behavior** — see 1.4 above. Default rule: positive/negative delta shifts all subsequent same-day non-terminal visits. Edge case: if a completed visit sits between two scheduled ones, you get awkward gaps. Confirm.
2. **Accept-with-position vs. immediate accept** — POC uses the modal. Confirm or revert to PRD §4.4's immediate-accept-then-time-assign flow.
3. **"Mark as resolved (POC)" button on overdue docs / QA rejections** — confirms the resolution round-trip works. Real product: how does the resolution come back from HCHB? Real-time push? Polling?
4. **Skills change request approval workflow** — new in POC. Where do approval requests appear for the administrator? Email? Admin dashboard? Confirm.
5. **PTO approval workflow** — same question. New manager approval queue?
6. **"Two-button completion" (docs done / docs pending)** — confirm both paths are valid.
7. **`endTime` derivation** — engineers should compute endTime from `startTime + durationMinutes` (not store it independently) to avoid drift. Confirm.
8. **Notes persistence on cross-page navigation** — POC persists in-memory via reducer. Confirm real persistence happens on every keystroke (debounced) vs. on blur.
9. **Calendar drive-time computation** — POC computes per-day adjacent-pair drive times. Confirm whether monthly totals should use this same approach or pull from a real "trip" record in HCHB.
10. **Mobile-native vs responsive web** — POC ships a responsive web POC inside a device-frame demo toggle. PRD §1.5 says tablet web is V0, mobile-native is future. Confirm: is mobile-web acceptable for V1, or wait for the native shell?

---

## 7. Files to read first as an engineer

1. `clinician_scheduling_prd.md` (the original PRD, in the project root)
2. **This document.**
3. `app/docs/superpowers/specs/2026-04-24-clinician-scheduling-poc-design.md` (the design spec we wrote at the start)
4. `app/docs/superpowers/plans/2026-04-24-clinician-scheduling-poc-implementation.md` (the implementation plan)
5. `app/src/state/scheduleStore.tsx` (state shape + actions — the heart of the app)
6. `app/src/data/types.ts` (Visit, Patient, BuddyCode, etc.)
7. `app/src/pages/MySchedule.tsx` (the daily-driver page composition)
8. `app/src/components/schedule/VisitCard.tsx` (the visit card — the most-read component)
9. `app/src/components/calendar/MonthCalendarModal.tsx` (calendar orchestrator) + the 8 split files in the same directory

To run: `cd app && npm install && npm run dev` → open `http://localhost:5173`.
