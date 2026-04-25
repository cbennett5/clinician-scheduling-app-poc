# Clinician Scheduling & Charting: Unified PRD

**Owner:** Christian Bennett
**Status:** Draft
**Last updated:** April 24, 2026
**Scope:** Clinician-facing scheduling experience in the Charting app, including onboarding, daily schedule view, self-scheduling, visit lifecycle management, exceptions, visit restrictions, and profile management. Covers parity with HCHB where required for data round-trip, and UX improvements where we have license to deviate. Targets tablet-optimized responsive web for V0 with PWA compatibility; mobile-first is future direction.

---

## 1. Overview & goals

This PRD consolidates the clinician-facing scheduling experience into a single coherent spec. It covers three surfaces:

1. **Onboarding flow** — one-time setup (3 steps) that configures weekly availability, productivity points, and service area.
2. **My Schedule** — the clinician's primary daily driver, showing today's visits, required actions, documentation debt, unconfirmed appointments, self-scheduling capabilities, and the full visit lifecycle from Scheduled through Completed.
3. **Clinician Profile** — persistent settings for weekly schedule (with per-week variation), service area, skills/certifications, and visit restrictions.

### Core goals

- **Reduce documentation debt and QA rejections** by surfacing them as focused sections the clinician can resolve before starting their day.
- **Preserve HCHB data parity** for Buddy Codes, Service Codes, and mileage so that data flows cleanly back into HCHB.
- **Improve on HCHB UX** where we have room to — grouping reasons by category, using real maps, replacing dropdowns with radio lists on mobile, etc.
- **Handle full-time and part-time clinicians in one UI** with dynamic validation rules based on employment type.
- **Give clinicians confidence in the attestation process** by making Buddy Code attestation explicit, auditable, and per-action rather than all-or-nothing.
- **Empower clinicians to self-schedule** their own day by assigning specific times and ordering visits, reducing back-and-forth with schedulers.

### Non-goals (for this PRD)

- Redesigning the charting/documentation authoring experience (separate workstream owned by Greg).
- **Scheduler Availability Viewer (Part B)** — see Section 2.5.
- Native mobile app shell — this spec targets tablet-optimized responsive web for V0, with PWA compatibility required (see Section 1.5). Native mobile is future direction, not V1.
- Auto-scheduling / route optimization engines (future enhancement).
- Patient-facing scheduling.
- Patient availability surfacing in time-assignment flow (data model in place, UX deferred — see Section 6.9).

---

## 1.5 Platform targets & PWA compatibility

**V0 target device: tablet (responsive web).** The primary design target for this release is a tablet-sized viewport (e.g., iPad landscape and portrait). Clinicians in the field commonly use tablets for documentation and charting, and the tablet form factor comfortably fits the section-card layout and right-side panel described in Section 4.

**Future target: mobile web and mobile app.** We expect the primary consumption pattern over time to shift to phone-sized viewports, both as mobile web and eventually a native mobile app. Clinicians spend most of their day driving between visits, and mobile-first access for route navigation, patient calls, and on-the-spot attestation is the long-term direction.

**PWA compatibility requirement.** The Charting app currently has lightweight Progressive Web App (PWA) functionality — installable, offline-tolerant for certain flows, push notification capable. Everything in this PRD must be built in a way that is compatible with the existing PWA infrastructure. Specifically:

- All views must degrade gracefully when network connectivity is poor (e.g., between patient homes in rural areas).
- Critical read paths (today's schedule, patient contact info, Required Actions) should be cached locally so clinicians can reference them offline. Write paths (attestation, status transitions, mileage entry) should queue locally when offline and sync when connectivity returns.
- Service worker behavior must not break when new features are added. Any new asset bundles should be versioned in step with the rest of the Charting app.
- No new browser APIs that Charting's PWA shell does not already support should be introduced without engineering review.

**Design implication.** Components should be designed with tap targets, typography, and information density that work on tablet first but gracefully compact to phone viewports. Avoid hover-only affordances. Avoid dense data tables that cannot wrap or stack. Any visual pattern that requires a side-by-side panel (Section 5 RHS panel) should have a defined mobile collapse behavior (likely: RHS panel becomes a bottom sheet or collapses into a tab).

---

## 2. Employment types & business rules

Two clinician employment types are supported. Employment type is set by HR in the user record and is read-only in the clinician-facing UI.

**Full-Time**
- Must set availability to 35 points/week (7 points × 5 weekdays).
- Must be available Monday through Friday.
- Expected to complete at least 28 points/week to maintain full-time status.
- Cannot proceed through onboarding without meeting the 35-point availability minimum.

**Part-Time**
- No minimum availability requirement.
- No validation gates in onboarding.
- Soft expectation only: if inactive for too many consecutive weeks, the clinician may be removed from the platform. The exact threshold is intentionally undefined at the policy level.

**Points definition:** 1 point ≈ 1 visit of average complexity. **Points are always integers** — no fractional values. This definition is surfaced inline and via tooltips; it is not a setting.

**Shared UI:** The onboarding and weekly schedule UIs are unified across employment types. A badge displays the clinician's type (blue for FT, neutral for PT), and validation rules swap based on the type. Defaults are 7 points Mon–Fri for both FT and PT; PT clinicians can freely adjust down to 0.

### 2.1 Productivity target resolution

When the system computes a clinician's productivity target for any given day, it falls back through this hierarchy:

1. **Schedule exception override** (if an exception applies to the date with a `productivity_target_override` value)
2. **Weekly schedule target** (if set for that day of the week)
3. **Provider organization target** (matching the clinician's discipline and employment type at the org level)
4. **None** — no target enforced (e.g., PRN clinicians, uncovered cases)

This hierarchy is important for the scheduler tool (Part B, out of scope) but also informs what number the clinician sees as their "Daily Target" in the profile view.

---

## 2.5 Relationship to Scheduling Spike and Part B (Scheduler View)

This PRD sits alongside the engineering spike authored by Sam Bieler ([Clinician Scheduling Spike](https://www.notion.so/Clinician-Scheduling-334b12b2426c809d8742e76ab33a382f)). The spike scopes two workstreams:

- **Part A — Clinician Portal:** the scope of this PRD. Self-service clinician tooling for managing availability, service areas, certifications, exceptions, and for self-scheduling assigned visits.
- **Part B — Scheduler Availability Viewer:** a separate read-only tool for scheduling coordinators to view clinician capacity across the organization and get ranked suggestions when assigning new visits. **Part B is acknowledged but out of scope for this PRD — it will be specced as a later project.**

The two surfaces share a common data model (clinician profiles, weekly schedules, service areas, exceptions, scheduled visits). The engineering spike owns the data model and API contracts; this PRD owns the clinician-facing UX.

**Where this PRD extends beyond the spike:** Buddy Codes / Required Actions attestation, Needs Your Attention section (overdue docs, QA rejections), Visits That Need Documentation section, Mileage/Drive HCHB parity, the reorganized Decline/Reschedule reason taxonomy, and the revised My Schedule layout with bordered section cards.

**Where this PRD supersedes earlier Figma in the spike:** the revised My Schedule layout (Section 4), updated onboarding defaults (Section 3.2 — 7 points Mon-Fri default, 35/35 target), and the unified Add to Schedule dialog (Section 6.6) which replaces the separate "Order Appointments" and "Add Exception" dialogs referenced in the spike. There is no separate "Order Next Day" workflow — to plan tomorrow, the clinician navigates the date picker forward and works in the normal day view.

---

## 3. Onboarding flow

A 3-step one-time setup. Employment type is known before onboarding begins and drives variant behavior in Step 2. The entire flow is Statsig-gated, and on first release clinicians are required to complete onboarding on their next login before they can receive visit assignments.

### 3.1 Step 1: Welcome

- Page title: "Welcome to Clinician Scheduling!"
- Subtitle: "Set up your scheduling profile by defining your working hours and service area. This is a one-time setup that will take just a few minutes."
- Required Setup callout: "Complete your weekly schedule and service area setup to begin receiving visit assignments."
- Step list preview:
  1. Set Your Weekly Schedule — "Set working hours and allocate productivity points"
  2. Select Your Service Area — "Choose your branch and pod assignment"
- Primary CTA: "Get Started"
- Top-right: "Skip Setup" link — visible only for PT clinicians. FT clinicians cannot skip.

### 3.2 Step 2: Set Your Weekly Schedule

**Shared layout**

- Page title: "Set Your Weekly Schedule"
- Subtitle: "Set working hours and daily productivity points"
- Employment type badge directly below the subtitle (blue pill for "Full-Time", neutral gray pill for "Part-Time"). Info icon reveals type-specific tooltip.
- One-liner below the badge: "1 point ≈ 1 visit of average complexity."

**Rules card (dynamic, appears between the badge and day rows)**

*Full-Time variant:*
- Headline: "Weekly Availability: [X] / 35 points"
- Progress bar toward 35. Green when total = 35, red when under.
- Two lines of guidance:
  - Bold: "Full-time availability: 35 points/week (required)"
  - Muted: "Expected completion: 28 points/week to maintain full-time status"
- Tooltip: "Full-time clinicians set availability to 35 points per week (7 points per day, Monday through Friday). You're expected to complete at least 28 points per week to maintain full-time status."

*Part-Time variant:*
- Headline: "Weekly Availability: [X] points" (no denominator)
- No progress bar.
- Muted guidance: "Part-time clinicians have no minimum. Set availability that works for you."
- Tooltip: "Part-time clinicians have no minimum point requirement. If you're unavailable for several weeks in a row, we may reach out about your status on the platform."

**Day rows (identical for both types)**

- Seven rows: Mon, Tue, Wed, Thu, Fri, Sat, Sun.
- Row layout: checkbox to enable/disable the day, day abbreviation, start time input, "to" separator, end time input, then a points input with "−" and "+" steppers, labeled "pts" with a small info icon.
- **Time inputs use 24-hour format** (e.g., 08:00 to 17:00) to avoid AM/PM ambiguity.
- **Defaults for both FT and PT:** Mon–Fri checked, 08:00 to 17:00, 7 points each. Sat and Sun unchecked (shown as "Day off"), but the checkbox is clickable to enable weekend availability.
- Per-day points info icon tooltip: "1 point ≈ 1 visit of average complexity."

**Validation**

*Full-Time:*
- If total < 35 points: red error banner below the Rules card: "Full-time clinicians must set availability to 35 points per week. You're currently at [X]." Continue button disabled.
- If fewer than 5 days checked: red error banner: "Full-time clinicians must be available Monday through Friday." Continue button disabled.

*Part-Time:*
- No validation. No error banners. Continue always enabled.

**Skip Setup link**

- FT: not shown.
- PT: shown top-right.

**Footer:** "Step 2 of 3" (left), "Continue to Service Area" (right, enabled/disabled per validation).

### 3.3 Step 3: Select Your Service Area

- Page title: "Select Your Service Area"
- Subtitle: "Choose your branch and pod assignment"
- Info callout: "Service Area Assignment: Select your branch first, then choose your pod. This determines the geographic region where you'll receive visit assignments."
- Form:
  - Branch dropdown (required)
  - Pod dropdown (required, populated based on branch selection)
- **Service Area Coverage map** (real map, not placeholder):
  - Centered on the pod's geographic area.
  - Pod boundary rendered as a semi-transparent blue polygon with a solid blue border.
  - Light/minimal map style.
  - Roughly 3–5 mile radius of context around the polygon.
- Selection confirmation row below the map: "✓ Service Area Selected: [Branch Name] – [Pod Name]"
- Footer: "Step 3 of 3" (left), "Complete Setup" (right).

**Initial seeding:** On completion, the clinician's initial service area polygon is seeded from the provider organization's default polygon for the selected pod. The clinician can later edit or add additional service area polygons from their profile (see Section 7.2).

---

## 4. My Schedule — primary view

The clinician's daily driver. Organized as a top-down stack of bordered section cards, each self-contained with its title inside the border. The date picker at the top of the page lets the clinician navigate to any day — there is no separate "next day" view or workflow; tomorrow is just the next date.

### 4.1 Page header

- Page title: "My Schedule"
- Subtitle: "Manage your daily visits and availability"
- Top-right: date navigator (`< Tue, Apr 21 >`), "Today" shortcut link when viewing past/future days, notifications bell.
- Below the date navigator on non-today views: an info bar "Viewing April 21, 2026 — this is not today's schedule" with "Edit start/end times" and "Back to Today" links.
- Persistent banner (when applicable): "You didn't end your day yesterday" — with "Set End Time" and "End now as current time" actions. Auto-resolves when the clinician closes out the previous day.
- **"+ Add Stop" button** (primary, top-right of the daily view) — opens the unified Add to Schedule dialog (see Section 6.6).

### 4.2 Section structure

All sections on the page use a consistent pattern:
- Self-contained bordered container card.
- Section title sits **inside** the border at the top (not as a floating header above loose items).
- Each section has a collapse/expand chevron in the header.
- Child items inside a section use a slightly different background shade OR have no individual borders, so they read as rows within the section rather than nested cards.
- Internal padding: 16–20px.

Sections appear in this order:

1. **Needs Your Attention** (red-tinted, only if items exist)
2. **Unconfirmed Appointments Need Review** (amber-tinted, only if items exist)
3. **Confirmed Schedule** (neutral, always)
4. **Pullable Future Appointments** (light blue-tinted, only if items exist)
5. **Visits That Need Documentation** (yellow-tinted, only if items exist)
6. **Visits Closed** (neutral/success-tinted, always shows day totals)

### 4.3 Needs Your Attention section

Contains two sub-groups: overdue documentation and QA rejections.

**Header:** "Needs Your Attention" with warning icon. Subtitle: "[N] items need review: [X] overdue documentation · [Y] QA rejections". Tertiary line: "Complete these before starting today's visits."

**Overdue Documentation sub-group:**
- Each row: patient name, visit date/time, overdue indicator ("2 days overdue"), service code tag, progress bar showing documentation completion %, primary CTA "Complete Documentation →".

**QA Rejections sub-group:**
- Each row: patient name, visit date/time, visit type tag (e.g., "OASIS Start of Care"), rejection timestamp ("Returned by QA 4h ago"), QA reviewer name, quoted rejection reason, primary CTA "Review & Fix →".

### 4.4 Unconfirmed Appointments section

These are pc_visit_appointments assigned to the clinician in HCHB but not yet confirmed or scheduled by the clinician. The clinician's first decision is whether to take the visit (Accept/Decline/Reschedule). Once accepted, the visit moves to the Confirmed Schedule section, where the clinician assigns a specific time.

**Header:** "Unconfirmed Appointments Need Review" with warning icon. Subtitle: "[N] unconfirmed appointments".

Each unconfirmed visit card shows:
- Patient name
- Address (with map pin icon)
- Phone number (tappable, with phone icon)
- Service code tag and duration
- **Required certifications pill row** (if the visit has certification requirements — see Section 4.4.1). E.g., a small pill showing "Requires: Wound Care" or "Requires: OASIS, Wound Care".
- **Three-action layout** (stacked, not inline):
  - Primary button: **Accept** — filled primary color, full-width, prominent.
  - Below, horizontal row with two equal-width ghost/outline buttons: **Reschedule** (left, neutral) and **Decline** (right, red-tinted text).

**Accept behavior:** Clinician confirms willingness to take the visit. Visit moves to the Confirmed Schedule section in a "Time not yet assigned" state. Clinician then assigns a specific time using the time-assignment flow (Section 6.5). Once a time is assigned, the visit enters the **Scheduled** lifecycle state (Section 4.5.1).

**Decline behavior:** Opens the Decline modal (see 6.2).

**Reschedule behavior:** Opens the Reschedule modal (see 6.3).

### 4.4.1 Visit requirements & certification gating

Some visits require the clinician to hold specific certifications (e.g., a wound care visit requires the Wound Care certification). These requirements are expressed in the data model as `visit_requirements` linked to a `visit_request` (which underlies each pc_visit_appointment).

**Clinician-facing behavior:**

- If a visit has certification requirements and the clinician holds all of them, the visit appears normally in the Unconfirmed Appointments section. A small info pill lists the required certifications ("Requires: Wound Care") as a transparency cue.
- If a visit has certification requirements and the clinician does **not** hold one or more of them, the visit should not be assignable to the clinician in the first place — this is enforced upstream by the scheduler tool (Part B) and the HCHB assignment process. If such a visit does appear (e.g., due to HCHB assignment error), the clinician sees a warning state on the card: "⚠ This visit requires [Certification Name], which isn't on your profile. Please contact your scheduler."
- In the warning case, Accept is disabled; only Decline or Reschedule are available.

**Scope note for V1:** The certification-gating UX described here (warning state, disabled Accept) is the long-term target. For V1, we can ship without the warning state and rely on upstream enforcement (scheduler + HCHB). The visit requirements data model should still be built in Phase 1 so that Part B's suggested-clinicians algorithm can use it. Owner to decide V1 scope: Christian.

### 4.5 Confirmed Schedule section

Ordered list of today's confirmed visits, interspersed with drive-time chips between visits. Visits within this section can be in any of the lifecycle states defined in Section 4.5.1 (Scheduled, Confirmed, En Route, In Progress, Completed no docs, Completed).

A visit can also be in a pre-lifecycle state:
- **Time not yet assigned:** Visit has been accepted (moved out of Unconfirmed Appointments) but the clinician hasn't picked a specific time yet. The card shows a placeholder time and a "Set time" CTA. Once a time is assigned, the visit enters the Scheduled state (see Section 4.5.1).

**Reordering:** Each visit card has **up/down arrow controls** on its right side, allowing the clinician to move the visit earlier or later in the day's sequence. Reordering recalculates drive times and adjusts suggested start times (though the clinician retains control over exact times). See Section 6.5.

**Drive-time chips (between visits):**
- Small font (12–13px), muted gray color.
- No background fill, no border.
- Format: "15 min drive · 4.2 mi" or "15 min return home" (final).
- Computed from AWS Location Service based on consecutive scheduled visit addresses.
- Reduced vertical spacing — functions as connective tissue, not standalone items.

**Visit card layout:**

Top row:
- Time (left): "09:00" — or "Set time" CTA if unscheduled
- Patient name (primary visual anchor, larger type)
- Required Actions pill count ("3 required actions" — only shown if count > 0)
- **Status pill** (see Section 4.5.1 for full lifecycle — filled color varies by state)
- **Primary action button** (right side, varies by current status — see Section 4.5.1)
- **Three-dot overflow menu** on the far right edge of the card (see Section 4.5.2 for contents)
- **Up/Down arrow controls** (below the three-dot menu or inline with it) for reordering

Contact block (under patient name):
- Address with pin icon
- Phone number with phone icon (tappable to call)

Service info line: service code tag + duration (e.g., "SN11 · 45 min")

**Required Actions section (only rendered if the visit has Buddy Codes):**

If the visit has NO Buddy Codes, no Required Actions section is rendered. Do not show a placeholder or "0 actions" message — just omit.

If Buddy Codes exist:
- **Default state: collapsed.** Compact summary row inside the visit card: "Required Actions (N) ›" where N is the count. If some are already attested, show "Required Actions (N) · M attested".
- **Expanded state:** reveals each action as a checkable row inline — no modal.
  - Row layout: checkbox (left), human-readable action name (primary text), HCHB code tag (e.g., `SN-CATH`) as a monospace pill on the right, short description in smaller secondary text below the action name.
  - **Tapping a checkbox attests to that action individually.** Clinician name and timestamp are recorded.
  - Once checked, row transitions to attested state: checkmark replaces checkbox, "Attested [time]" in secondary text, row locks with an Undo link visible for ~30 seconds before locking permanently.
- **No bulk-attestation button.** Each action must be checked individually per product direction.
- **Fully attested state:** section collapses to a single green summary row: "✓ All required actions attested · [timestamp]".

**"Show details" link** (bottom-left of each visit card): expands to show additional patient context:
- DOB
- Primary Diagnosis
- Insurance
- "View full snapshot →" link
- Clinician notes field (editable)

(Phone number is not repeated here — it's already shown in the main contact block at the top of the card.)

### 4.5.1 Visit lifecycle state machine

Every scheduled visit moves through an explicit sequence of states, each transitioned by a button press from the clinician. This creates a clear audit trail and gives the clinician intentional control over visit progression.

**The six states, in order:**

1. **Scheduled** — visit has a time assigned but the clinician has not yet reached out to confirm with the patient. This is the default state for a newly time-assigned visit.
2. **Confirmed** — clinician has confirmed the visit time with the patient (via call, text, or other direct contact).
3. **En Route** — clinician is driving to the visit.
4. **In Progress** — clinician has arrived and is conducting the visit.
5. **Completed (no docs)** — visit is complete but documentation has not yet been finalized. This is a transitional state that surfaces documentation debt on the day-of.
6. **Completed** — visit is fully closed out: all Buddy Code attestations complete, all documentation submitted, visit is finalized.

**Transitions are manual button presses.** Each state has a corresponding primary action button on the visit card that moves the visit to the next state. Buttons are positioned on the right side of the card in place of any prior action:

| Current state | Button label | Next state |
|---|---|---|
| Scheduled | "Confirm with patient" | Confirmed (after confirmation modal) |
| Confirmed | "Mark En Route" | En Route |
| En Route | "Start visit" | In Progress |
| In Progress | "Complete visit" | Completed (no docs) |
| Completed (no docs) | "Close out visit" | Completed |

**Status pill visual treatment** (in the card header):

- **Scheduled:** light blue filled pill
- **Confirmed:** blue filled pill with a check icon
- **En Route:** amber filled pill with a car/arrow icon
- **In Progress:** green filled pill with a pulse/active indicator
- **Completed (no docs):** yellow/orange filled pill with a document icon and "Docs pending" label
- **Completed:** dark green filled pill with a checkmark and "Completed" label

**Confirm with patient modal:**

Clicking "Confirm with patient" opens a small modal to capture how the confirmation was done. This provides accountability and makes the Confirmed state meaningful.

- Title: "Confirm visit with patient"
- Subtitle: "How did you confirm this visit with the patient?"
- Required radio selection:
  - Phone call
  - Text message
  - In-person / previous visit
  - Other (with required notes)
- Optional notes field: "Additional notes (optional)"
- Footer: "Cancel" and "Confirm" (primary, disabled until a method is selected).

**State-specific behaviors:**

- **En Route:** When a visit transitions to En Route, the "Leave by [time]" card in the RHS panel updates, and the live drive-time refresh on a 5-minute interval (Section 8) begins.
- **In Progress:** Required Actions section expands automatically (clinician is at the visit and can check off actions as they're completed). The visit card temporarily pins to the top of the Confirmed Schedule section so it's always visible.
- **Completed (no docs):** Visit card shows a persistent "Complete Documentation →" CTA. Visit remains in the Confirmed Schedule section until docs are closed out, then moves to the Visits Closed section (Section 4.8). The Visits That Need Documentation section (Section 4.7) also surfaces these visits for quick access.
- **Completed:** Visit moves to the Visits Closed section.

**Reverting states.** Any state transition can be reversed via the three-dot menu (Section 4.5.2) if the clinician makes a mistake — e.g., accidentally marking En Route before they've left. Reverting a transition generates an audit log entry but is otherwise unlimited.

### 4.5.2 Three-dot overflow menu

Every visit card has a three-dot (⋮) overflow menu on its far right edge. Tapping it opens a dropdown with the following options:

- **Mileage/Drive** — opens the Mileage/Drive modal (Section 6.1)
- **Mark as Missed** — opens the Missed modal (Section 6.7)
- **Mark as Canceled** — opens the Cancel modal (Section 6.8)
- **Revert status** — only shown if the visit has progressed beyond Scheduled; reverts the visit one state backwards
- **Clear time assignment** — only shown for Scheduled visits that haven't progressed; reverts the visit to the unscheduled state so a new time can be picked
- **View in HCHB** — opens a link to the visit record in HCHB (future enhancement — placeholder for now)

The three-dot menu replaces the previous inline "Mileage/Drive" button on visit cards. Consolidating these destructive or less-common actions into a menu keeps the primary action button (status transition) visually prominent.

### 4.6 Pullable Future Appointments section

**Header:** "[N] potential appointments can be pulled to today" with subtitle "Optional — scheduled for future dates".

Each row:
- Patient name
- Originally scheduled date pill ("Scheduled: 2026-04-10")
- Address
- Phone number (tappable)
- Service code and duration
- Primary CTA: "Pull to Today"
- Secondary: "+ Add note" link

### 4.7 Visits That Need Documentation section

**Header:** "[X] of [Y] visits need documentation" with subtitle "Complete by end of day".

Each row:
- Patient name
- Service code tag
- Completion timestamp ("Completed 2h ago")
- Progress bar showing documentation completion status
- Primary CTA: "Complete Documentation →"
- Three-dot overflow menu (same contents as the main visit card — Section 4.5.2)

### 4.8 Visits Closed section

**Header:** "[X] of [Y] visits closed" with subtitle "Fully documented and closed out".

Each row:
- Checkmark icon
- Patient name and service code tag
- "View visit →" link
- Three-dot overflow menu (same contents as the main visit card — Section 4.5.2)

**Day totals card** at the bottom (not part of a section):
- Total Drive Time
- Total Mileage

### 4.9 Day-complete banner (plan tomorrow)

When the clinician has finished today's work, a prominent banner appears at the top of the My Schedule view prompting them to plan the next day.

**Trigger condition:** All of today's confirmed visits are in a `Completed` state AND all required attestations are complete AND all visit documentation is closed out. The banner does not trigger if the clinician still has pending actions on today.

**Banner design:**
- Success-tinted (green) background, prominent placement at the top of the page (above Needs Your Attention if that section has items).
- Icon: checkmark circle
- Headline: "You're all done for today! 🎉"
- Subtitle: "[N] tomorrow's appointments are waiting to be scheduled." (If tomorrow has unscheduled appointments; otherwise "Ready to plan tomorrow?")
- Primary CTA: "Plan Tomorrow →" — navigates the date picker forward by one day, loading tomorrow's schedule view.
- Secondary link: "Dismiss" — hides the banner for this session (reappears next time the clinician loads the view if conditions still apply).

**Softer variant:** Late in the day (e.g., after 4 PM local time) with tomorrow having unscheduled appointments but today's visits not yet all closed, show a less prominent version of the banner at the bottom of the page: "Tip: Tomorrow has [N] appointments ready to schedule. [Plan Tomorrow →]"

---

## 5. Right-hand side panel

Three stacked sections, in this order:

### 5.1 Next Up (top)

- Section header: "NEXT UP"
- Currently-with indicator: "Currently with: [Patient Name] · [time]"
- Next patient block:
  - Patient name (large, anchor)
  - Time · duration · discipline tag (e.g., "10:08 · 30 min · PT")
- "Leave by [time]" card with drive time and traffic note ("18 min drive · light traffic").
- Full address (tappable for navigation)
- Phone number (tappable to call)
- Patient clinical summary card:
  - Diagnosis
  - Allergies
  - Fall risk (with severity pill)
  - Last visit (relative time)
- Four action buttons in a 2×2 grid: Navigate, Call, Mark En Route, Start Voice Scribe.

### 5.2 Route Map (middle)

- Section header: "Route Preview"
- Mini map showing all today's visit locations clustered in the clinician's service area.
- All visits plotted as numbered pins (1 through N) in chronological order.
- Connecting route line between pins in order.
- Current/next visit pin highlighted in distinct blue; completed visits dimmed grey; upcoming visits neutral.
- Map height ~260–300px.

### 5.3 Today's Visits Summary (bottom)

- Section header: "Today's Visits ([N])"
- Compact ordered list — one row per visit.
- Each row: numbered indicator (matching map pins) + time + patient name + small status indicator (checkmark for completed, clock for upcoming, arrow/highlight for current).
- No addresses in this list — kept tight.
- Tapping a row scrolls the main schedule to that visit's card.
- Current/next visit row has subtle light blue background.

---

## 6. Interaction patterns

### 6.1 Mileage/Drive modal (HCHB parity)

Triggered by the "Mileage/Drive" button on any visit card. Matches HCHB's data model for clean round-trip.

**Modal:**
- Title: "Edit drive mileage"
- Subtitle: "Provide drive start, drive end, and distance or select no mileage."
- Close (X) icon top-right.
- Form fields (stacked):
  1. **Drive Start** — datetime input with calendar/clock icon (format mm/dd/yyyy, HH:MM AM/PM).
  2. **Drive End** — datetime input with calendar/clock icon.
  3. **Distance (Miles)** — numeric input.
  4. **Mileage Pay Method** — two horizontal radio options: "Actual Mileage" and "Company Vehicle".
  5. Bordered container with a single checkbox: "No mileage to report".
- Footer: right-aligned "Cancel" (secondary) and "Save" (primary, disabled until required fields complete).

**Notes:**
- The button title "Mileage/Drive" is intentionally retained from HCHB for clinician familiarity, despite being awkward.
- Applied to **all scheduled and completed visits**.
- Distance is pre-filled from the computed drive-time leg (AWS Location Service) but is editable by the clinician.

### 6.2 Decline modal

Triggered by the "Decline" button on an unconfirmed visit card.

**Modal:**
- Title: "Decline visit"
- Subtitle: "Let the scheduling team know why you can't take this visit. They'll reassign or cancel it."
- Reason selection: **radio-button list (not a dropdown)**, grouped under category headers. Category headers are small-caps secondary text; each reason is a full-width tappable row with a radio control on the left.

**Reason groups:**

*Clinician-side (I can't do this visit)*
- Clinician illness
- Clinician personal/family emergency
- Transportation issue (car trouble, weather, etc.)
- Outside my skill set / clinical mismatch
- At capacity (workload)

*Patient-side*
- Patient hospitalized / in facility
- Patient has conflicting appointment
- Patient declined the visit
- Caregiver declined the visit
- Patient not reachable (no answer door/phone)
- Patient expired
- Patient refusing this discipline entirely

*Visit / order-side*
- Incorrect service code
- Orders or documentation not ready
- Scheduled time doesn't work
- Location issue (distance, access, safety)
- Duplicate / unnecessary visit

*Other*
- Other — selecting this reveals a required free-text notes field.

**Notes field:** Always-visible optional single-line input labeled "Additional notes (optional)", expands to multi-line on focus.

**Footer:** "Cancel" (secondary/ghost) and "Submit decline" (primary, disabled until a reason is selected; if "Other" picked, also requires notes).

### 6.3 Reschedule modal

Triggered by the "Reschedule" button on an unconfirmed visit card.

Identical structure to the Decline modal:
- Title: "Request reschedule"
- Subtitle: "Let the scheduling team know why this visit needs to move. They'll propose a new time."
- Same grouped radio reason list (shared taxonomy — the action distinguishes, not the reason).
- Same optional notes field.
- Footer: "Cancel" and "Submit reschedule request".

### 6.4 Buddy Code attestation (individual check)

Triggered by expanding a Required Actions row on a visit card and tapping a checkbox next to an individual action.

**Behavior:**
- Single tap on the checkbox initiates attestation for that action only.
- System records clinician name + timestamp.
- Row transitions: checkmark replaces checkbox, "Attested [time]" shown as secondary text.
- Undo link visible for ~30 seconds, then the row locks permanently.
- No confirmation modal — the attestation is the tap itself. The brevity of the interaction is intentional; the undo window provides the safety net.
- When all actions in a visit are attested, the Required Actions section collapses to "✓ All required actions attested · [timestamp]".

**Why individual (not all-or-nothing):** Per product direction, each Buddy Code is attested individually rather than via a bulk "Complete visit & attest to all" button. This was the latest decision in the design process and supersedes earlier bulk-attestation proposals.

### 6.5 Self-scheduling: assigning times and reordering visits

Clinicians self-schedule their own day by assigning specific start/end times to visits they've accepted, and by reordering the day's sequence. There is no separate "Order Next Day" flow — to plan tomorrow, the clinician navigates the date picker forward and works in the normal view.

**Assigning a time to an unscheduled visit:**

When a visit has been accepted but no time assigned yet, its card in the Confirmed Schedule section shows a "Set time" CTA instead of a start time. Tapping "Set time" opens a lightweight time-assignment modal:

- Title: "Schedule [Patient Name]"
- Fields:
  - Date picker (pre-filled to the current view's date; adjustable within the visit's allowable date range from HCHB)
  - Start time picker (24-hour format)
  - End time picker (auto-filled based on service code's expected duration, editable)
- **Proposed Route preview** (small map): shows where this visit would slot into the current day's sequence.
- **Visit sequence list:** shows the ordered list of the day's visits with the new visit highlighted with a "NEW" badge at its inferred position based on start time.
- Footer: "Cancel" and "Confirm & Schedule Visit".
- **Conflict handling:** if the chosen time overlaps with another scheduled visit, inline error: "This time overlaps with [Patient Name] at [time]. Please pick a different time."

**Reordering visits in the day:**

Each visit card has up/down arrow controls on its right edge:

- **↑ (up arrow):** Moves the visit one position earlier in the day.
- **↓ (down arrow):** Moves the visit one position later in the day.
- Arrows are disabled at the extremes (first visit can't move up; last can't move down).
- When a visit is reordered, the system:
  1. Recomputes drive-time legs between consecutive visits using AWS Location Service.
  2. Updates the Route Map pin order.
  3. Updates the Today's Visits Summary in the RHS panel.
  4. **Does NOT automatically change the assigned start times** — the clinician is responsible for adjusting times if the new order creates timing conflicts. A soft warning appears if the new order results in insufficient drive-time gaps between visits.
- Reordering is drag-and-drop capable as a progressive enhancement (arrows are the primary affordance for accessibility and desktop/mobile parity).

**Editing an existing visit's time:**

Tapping the time on an already-scheduled visit card opens the same time-assignment modal, pre-filled with the current values.

**Canceling a scheduled time assignment:**

If a clinician needs to "undo" a time assignment (e.g., they assigned a time but now need to defer the decision), they can revert the visit to the unscheduled state via a "Clear time" option in the visit card's overflow menu. The visit reappears with the "Set time" CTA.

### 6.6 Add to Schedule dialog (unified — stops, PTO, exceptions)

The "+ Add Stop" button on the My Schedule view opens a unified "Add to Schedule" dialog. This single dialog handles all non-visit additions to a clinician's schedule: errands, PTO, sick days, training, and modified hours. (Visit scheduling is a separate flow — see Section 6.5.)

**Dialog structure:**

- Title: "Add to Schedule"
- **Type selector at top** (segmented control or dropdown) with these options:
  - **Stop** — an errand or non-visit stop in the clinician's route (e.g., office pickup, supply run)
  - **PTO** — paid time off
  - **Sick** — sick leave
  - **Training** — training or continuing education
  - **Modified Hours** — change to working hours on a specific date
  - **Other** — any other blocker/exception
- Fields below the type selector adapt based on the type selected:

**If type = Stop:**
- Date (single date, pre-filled to current view)
- Stop Description (required)
- Address (required)
- Duration in minutes (default 30)
- Notes (optional, multi-line)

**If type = PTO / Sick / Training:**
- Date range: Start Date + End Date (both required)
- Full day / Partial day toggle
  - If Full day: no time fields
  - If Partial day: Start Time + End Time fields appear
- Notes (optional, multi-line)

**If type = Modified Hours:**
- Date (single date, required)
- Modified Start Time (required)
- Modified End Time (required)
- Productivity Target Override (optional numeric input)
- Notes (optional, multi-line)

**If type = Other:**
- Date range: Start Date + End Date (both required)
- Full day / Partial day toggle (same behavior as PTO)
- Description (required — since this is the catch-all, require a label)
- Notes (optional, multi-line)

**Footer:**
- Left: "Cancel"
- Right: "Add to Schedule" (primary, disabled until required fields are filled)

**Effect on schedule:**
- **Stops** are inserted into the day's visit sequence at an appropriate time based on address proximity; drive times recalculate. Stops have up/down arrows like visits.
- **PTO, Sick, Training, Other (full-day):** the affected date(s) show a full-day banner replacing the normal schedule: "PTO — [Reason]". No visits can be scheduled on these dates.
- **PTO/Sick/Training/Other (partial-day):** the day shows normally but the time range is blocked off as unavailable.
- **Modified Hours:** the day's working hours are adjusted; visits can only be scheduled within the modified range.

**All exception types are visible on the affected day's schedule view** with a distinct visual treatment (muted color, icon indicating type, and reason label) so both the clinician and any scheduler viewing their availability understand the block.

### 6.7 Mark as Missed modal

Triggered from the three-dot menu on a visit card. Used when the clinician arrived at (or attempted) the visit but the visit did not happen.

**Key distinction from Decline/Reschedule:** Decline and Reschedule apply to *unconfirmed* visits where the clinician is deciding whether to take the visit at all. Missed applies to *scheduled* visits where the clinician showed up (or tried to) but could not complete the visit.

**Modal:**

- Title: "Mark visit as missed"
- Subtitle: "Record that this visit did not happen as planned. The visit will be moved to the Missed state and a reason will be recorded for HCHB."
- Reason selection: radio-button list, grouped:

*Patient-side*
- Patient not home
- Patient refused at door
- Patient hospitalized (found out on arrival)
- Patient expired (found out on arrival)
- Caregiver refused visit

*Environment-side*
- Unsafe conditions at residence
- Unable to access residence (no key, no answer)
- Address issue (incorrect / cannot locate)

*Other*
- Other (requires free-text notes)

- Notes field: "Additional notes (optional)" — multi-line.
- Footer: "Cancel" and "Mark as Missed" (primary, disabled until a reason is selected).

**Effect on visit:**
- Visit status transitions to a terminal "Missed" state.
- Visit card moves out of the Confirmed Schedule section into a dedicated Missed visits area at the bottom of the day view (or merged into Visits Closed with a distinct Missed badge — final placement TBD in design review).
- Missed reason is recorded and syncs back to HCHB via the cancellation_reason_type = MISS path (see Section 11.2).
- Mileage/Drive can still be logged for a missed visit (since the clinician may have driven to the address).

### 6.8 Cancel visit modal

Triggered from the three-dot menu on a visit card. Used when a visit will not happen at all and should be removed from the schedule entirely.

**Key distinction from Missed:** Missed = the visit was attempted but didn't happen. Canceled = the visit is not going to happen and we're removing it from the schedule before any attempt.

**Modal:**

- Title: "Cancel this visit"
- Subtitle: "Remove this visit from your schedule. The reason will be recorded and synced to HCHB."
- Reason selection: radio-button list, grouped:

*Patient-initiated*
- Patient canceled
- Caregiver canceled
- Patient hospitalized
- Patient expired
- Patient no longer needs the visit

*Clinical / orders*
- Orders changed — visit no longer needed
- Duplicate visit in the schedule
- Wrong service code / wrong clinician

*Other*
- Other (requires free-text notes)

- Notes field: "Additional notes (optional)" — multi-line.
- Footer: "Cancel" (dismiss modal) and "Cancel visit" (primary, red, disabled until a reason is selected).

**Effect on visit:**
- Visit status transitions to a terminal "Canceled" state.
- Visit card is removed from the Confirmed Schedule and moves to a Canceled visits area at the bottom of the day view.
- Cancellation reason syncs back to HCHB via cancellation_reason_type = DECLINE or a distinct CANCELLED enum value (final HCHB mapping TBD with RCM workstream).
- The time slot is freed up in the clinician's availability, potentially allowing a pulled-forward visit from a future date to take the slot.

### 6.9 Patient availability (future — not in V1 scope)

Sam's data model supports `patient_availabilities` — recurring day-of-week availability windows or one-off specific-date availability with preference levels (PREFERRED / AVAILABLE / UNAVAILABLE) and sources (CLINICIAN_ENTERED / PATIENT_REPORTED / SYSTEM_DEFAULT). The intent is that when a clinician self-schedules a visit (Section 6.5), the time-assignment modal can surface the patient's preferred windows so the clinician picks a time the patient is most likely to accept.

**V1 behavior:** This is **not in scope for V1.** The time-assignment modal in Section 6.5 does not show patient availability. Clinicians pick times based on their own drive-time considerations and confirm with the patient out-of-band (via the "Confirm with patient" flow in Section 4.5.1).

**Future behavior (V2 or later):** The time-assignment modal should display the patient's availability windows inline as shaded bands on the time picker, with PREFERRED windows visually highlighted. If the clinician picks a time outside an AVAILABLE window, a soft warning appears.

**Why deferred:** Patient availability data is not currently captured anywhere in our system. Building this feature requires (a) a patient-facing intake or staff-entry flow to collect the availability data, and (b) the UI layer on the clinician side. The data collection side is the blocker — there's no clean source of this information today. The data model is in place so we can build the UI layer incrementally when the data is available.

---

## 7. Clinician Profile

Accessible via sidebar under "Clinician Profile". Three sub-pages:

### 7.1 Weekly Schedule (profile view — default landing page)

**Default profile landing page.** When a clinician navigates to "Clinician Profile" from the sidebar, the Weekly Schedule view is the default landing page. Other profile sub-pages (Service Area, Skills & Certifications, Visit Restrictions) are accessible via the sidebar.

Back link: "← Back to My Schedule".

**Current week view (default):**

Top summary cards (horizontal row, for the currently-selected week):
- **Total Points This Week:** "[X] / 28" with a progress bar. The "/ 28" refers to the *completion* expectation, not the availability setting. (This is distinct from the 35 availability target set in onboarding.)
- **Total Working Hours:** "[X] hrs" with subtitle "Across all working days".
- **Working Days:** "[X] / 7" with subtitle "Days scheduled".
- **Daily Avg Hours:** "[X] hrs" with subtitle "Per working day".

Week selector row:
- `< [Week of Apr 20 – Apr 26] >` navigator with prev/next arrows.
- "Jump to calendar view" link on the right — opens the full calendar view (see below).

Weekly schedule table:
| Day | Status | Working Hours | Daily Target | Points |
|-----|--------|---------------|--------------|--------|
| MON | Working (green pill) | 08:00 – 17:00 | [stepper] | 7 points |
| ... | ... | ... | ... | ... |
| SAT | Day Off (gray pill) | On-call available (checkbox) | — | — |
| SUN | Day Off (gray pill) | On-call available (checkbox) | — | — |

**Daily Target** is a stepper field where the clinician can set a target completion number for the day (distinct from the availability points — this represents how many they aim to complete, not their capacity).

**Status column** shows working/off state with a colored pill.

**Exceptions list** (below the weekly table, for the selected week):
- Shows all schedule exceptions (PTO, Sick, Training, Modified Hours, Other) that affect the currently-selected week.
- Each row: date range, exception type (colored pill), start/end times if partial-day, notes, and edit/delete actions.
- "+ Add Exception" button opens the unified Add to Schedule dialog (Section 6.6) pre-filtered to exception types.

### 7.1.1 Time-varying weekly schedules

Clinicians can have different weekly schedules for different weeks. The system supports this via `effective_from` / `effective_until` dates on each weekly schedule record.

**Default ("template") schedule:** Every clinician has a default weekly schedule set during onboarding. This is the schedule that applies to any week not covered by a specific override.

**Per-week overrides:** Clinicians can customize their availability for a specific week (or range of weeks) without changing their default. Common use cases:

- Seasonal shifts (summer schedule vs winter schedule)
- Temporary reductions (reduced hours during a family event)
- Known upcoming changes (new permanent schedule starting mid-quarter)

**How to set a per-week override:**

From the Weekly Schedule view:
1. Clinician navigates to the target week using the week selector.
2. Edits the day rows for that week directly.
3. When the clinician saves, a prompt appears: "Apply these changes to just this week, or make this the new default going forward?"
   - **Just this week** — creates a single-week override.
   - **This week onwards** — updates the default schedule starting from this week (previous weeks unchanged).
   - **A range of weeks** — opens a date range picker to set `effective_from` and `effective_until`.
4. The change is saved and the week selector reflects the override visually (e.g., a small "Custom" pill appears next to the week title).

### 7.1.2 Calendar view

A full calendar view is accessible via the "Jump to calendar view" link on the Weekly Schedule page. This view shows the clinician's schedule at a monthly scale with the ability to control individual week schedules.

**Calendar layout:**

- Month title with prev/next arrows.
- 7-column weekday grid (Sun–Sat).
- Each week row is clickable — selecting a week navigates back to the Weekly Schedule view filtered to that week.
- Days are colored to indicate schedule status:
  - Standard working day (gray)
  - Custom override applied (blue tint)
  - Exception day (PTO, Sick, Training — colored by exception type)
  - Day off (muted)
- Hovering/tapping a day shows a tooltip with the day's working hours, target points, and any exceptions.

**Calendar footer:**
- Legend showing color meanings.
- Monthly totals: Total Available Points, Total Working Hours.
- "+ Add Exception" button (opens the same unified Add to Schedule dialog).

**Scope note for V1:** The calendar view is a stretch goal for Phase 3 (polish). For Phase 1–2, the week-by-week navigator on the Weekly Schedule page is sufficient to support time-varying schedules. The full calendar can ship later.

### 7.2 Service Area

Back link: "← Back to My Schedule".

**Current Assignment card:**
- Branch and Pod displayed in read-only fields (these come from HR and cannot be self-changed).
- Service Area Coverage map showing the pod polygon (same rendering as onboarding — real polygon on a minimal map).
- Info callout: "Service Coverage: Your service area is determined by your pod assignment. All patient visits within your pod's geographic boundaries will be eligible for assignment to you."
- "Change Assignment" button (primary, top-right) — submits a request to admin/scheduler to change pod; this is not self-service.

**Custom Service Areas card** (below the pod assignment):
- Clinicians may have additional service area polygons beyond the default pod assignment (e.g., a clinician who covers a specific neighborhood within the pod's broader area, or has secondary coverage).
- Each custom service area shown as a card: name, priority (1 = primary, 2 = secondary, etc.), active/inactive toggle, mini-map preview with polygon.
- Actions per card: "Edit Polygon", "Delete".
- "+ Add Service Area" button at the bottom.
- Editing a polygon opens a full-screen map editor where the clinician can draw/adjust the polygon boundary (GeoJSON stored in PostGIS).

**Note on pod vs custom:** The pod assignment is immutable from the clinician's side. Custom service areas are additive — they don't override or replace the pod, but can be used by the scheduler to prioritize certain neighborhoods or routes for this clinician.

### 7.3 Skills & Certifications

Back link: "← Back to My Schedule".

**License Type card:**
- Heading: "License Type" with a lock icon.
- Subtitle: "Managed by your administrator".
- Pills shown (read-only, one highlighted): RN, LVN, PT, PTA, OT, COTA, ST, MSW, HHA, RD.
- **Employment Status** field below: read-only, shows "Full-time" or "Part-time".

**Certified Skills card:**

*Visit Types* (multi-select pills):
- SOC (Start of Care)
- ROC (Resumption of Care)
- Recertification visit
- Discharge visit

*Clinical Procedures* (multi-select pills):
- Wound care
- Infusion/IV therapy
- PICC line care
- Foley catheter care
- Tracheostomy/vent care
- Ostomy care
- Insulin management
- Cardiac monitoring

*Specialized Care* (multi-select pills):
- Pediatric care
- Behavioral/mental health
- Diabetes education
- Fall risk assessment

*Other* (multi-select pills):
- Bilingual (with language tag, e.g., "Bilingual (Spanish)")
- OASIS-certified

Footer: "Last updated: [timestamp]" and "Save changes" button (disabled when no changes).

### 7.4 Visit Restrictions

Back link: "← Back to My Schedule".

Clinicians can set caps on the number of specific visit types they're willing to handle per day or per week. This is a clinician-owned capacity management tool — the scheduler's assignment algorithm (Part B) should respect these caps.

**Page layout:**

- Page title: "Visit Restrictions"
- Subtitle: "Set daily or weekly caps on specific visit types. Schedulers will respect these limits when assigning visits to you."
- Info callout: "Restrictions are optional. Use them to manage your workload for high-complexity or time-intensive visit types (like SOCs or OASIS visits)."

**Restrictions list:**

- Each restriction shown as a row:
  - Visit type (or "All visit types") as a pill
  - Scope pill (Daily or Weekly)
  - Max count (e.g., "Max 2")
  - Active/Inactive toggle
  - Edit and Delete actions
- "+ Add Restriction" button at the bottom of the list.

**Add Restriction dialog:**

- Title: "Add Visit Restriction"
- Fields:
  - **Visit type** dropdown — lists specific visit types (SOC, ROC, Recert, Discharge, or specific service codes like SN11, PT30) or "All visit types" for a generic cap.
  - **Scope** radio: Daily or Weekly
  - **Max count** numeric stepper input (default: 1, minimum: 0)
  - Notes (optional)
- Footer: "Cancel" and "Save Restriction".

**Example restrictions a clinician might set:**

- "Max 2 SOCs per day" — limit start-of-care visits to two per day due to the documentation burden.
- "Max 5 OASIS visits per week" — cap weekly OASIS volume.
- "Max 8 visits per day (all types)" — global daily cap.

**Interaction with assignment:**

- When a scheduler attempts to assign a visit that would exceed a clinician's restriction, Part B should surface a warning. The scheduler can still override (restrictions are clinician preferences, not hard blocks).
- The clinician sees no direct impact from restrictions — they just get fewer assignments of that type.
- Restrictions do not retroactively affect already-assigned visits; they apply only to new assignments going forward.

**Scope note:** Visit Restrictions are a V1 profile feature. The data model is in place (from Sam's spike), but the enforcement layer (scheduler warnings) is part of Part B scope.

---

## 8. Drive time computation

All drive-time displays in the product (between-visit chips, "Leave by" calculations, route previews) are computed via **AWS Location Service** using the `calculate_route` API.

**What gets computed:**
- Per-leg drive time between consecutive scheduled visits (e.g., visit 1 → visit 2).
- Per-leg drive distance in miles.
- Total daily drive time (sum of all legs + return home).
- Total daily mileage.
- Leave-by time for next visit = current time + drive duration from current location.

**When computation runs:**
- When a new visit is scheduled (time assigned).
- When a visit is reordered via up/down arrows.
- When a visit is canceled or rescheduled.
- When the day view is first loaded.
- On an interval (e.g., every 5 minutes) while the clinician is on the road, to update the "Leave by" time based on live traffic data.

**Inputs to computation:**
- Origin address (previous visit address or clinician home base for first visit of day).
- Destination address (next visit address).
- Live traffic data (AWS Location returns this).

**Output displayed to clinician:**
- Drive time in minutes ("18 min drive").
- Distance in miles ("4.2 mi") — shown in the drive-time chip between visits.
- Traffic condition when available ("light traffic", "moderate traffic", "heavy traffic") — shown in the "Leave by" card.

**Auto-population into Mileage/Drive modal:**
- When the clinician opens the Mileage/Drive modal, the Distance field is pre-filled from the computed drive leg. The clinician can override.
- Drive Start and Drive End times are not pre-filled (the clinician enters these manually based on actual drive).

---

## 9. Access control & permissions

This section describes the authorization model for clinician-facing endpoints. Scheduler-side permissions are out of scope (Part B).

**Clinician role:**
- Clinicians access **only their own data** via `/clinician-profiles/me/...` API routes.
- All `/me/` endpoints resolve the clinician identity from the authenticated session.
- Clinicians cannot view, modify, or access other clinicians' profiles, schedules, service areas, or exceptions.

**Scheduler role (future — Part B scope):**
- Read-only access to all clinician data via top-level routes (`/service-areas`, `/clinician-profiles`, `/weekly-schedules`, `/schedule-exceptions`) with filters.
- No ability to modify clinician data — clinicians own their own scheduling profile.
- Scheduler assigns visits in HCHB directly; new visits sync back via PointCare ETL.

**Admin role:**
- Can change employment type, license type, pod/branch assignment on behalf of a clinician.
- Used for onboarding new clinicians and for correcting records.

---

## 10. Feature gating and rollout

**Statsig feature gate:** The entire clinician scheduling portal is gated behind a Statsig flag. When enabled:
- Clinicians are prompted on next login to complete the onboarding flow (weekly schedule + service area).
- Onboarding is required before the clinician can receive visit assignments.
- Schedulers in HCHB continue to assign visits as today; the portal provides an additive self-scheduling layer.

**Initial rollout:**
- Phase 0: Feature flag enabled for a small test group of clinicians (e.g., 2–3 per pod).
- Phase 1: Rolled out to full pods as adoption proves out.
- Phase 2: Org-wide.

**Monitoring (Datadog dashboards):**
- Schedule completeness rate (% of clinicians with complete profiles).
- Visit request → scheduled visit conversion rate (how many clinicians self-schedule vs leave unscheduled).
- Self-scheduling adoption rate (% of accepted visits that get a time assigned within 24 hours).
- Decline / Reschedule reason distribution.
- Buddy Code attestation completion rate.

---

## 11. HCHB sync and data flow

The Adaptive system is not the system of record. HCHB remains authoritative for patient data, visit assignments, and service codes. Data flows bidirectionally via the existing PointCare ETL.

### 11.1 HCHB → Adaptive (inbound)

The PointCare ETL runs on a cron schedule and syncs:
- `pc_clinicians` — clinician identity and HCHB user IDs.
- `pc_patients` — patient demographics and addresses.
- `pc_visit_appointments` — visit assignments made by schedulers in HCHB.
- `pc_service_codes` — service code catalog.
- `pc_disciplines` — discipline taxonomy.
- `pc_branches`, `pc_pods` — org hierarchy.

**Clinician profile sync:**
- On each sync cycle, the system upserts `clinician_profiles` records from `pc_clinicians` (keyed on `hchb_user_id`).
- Default employment type, license type, and pod assignment are derived from HCHB fields.
- Once a clinician has onboarded, their Adaptive-specific fields (custom service areas, exceptions, certifications) persist independently.

**Branch/pod sync:**
- Pod polygon definitions are stored in Adaptive (sourced from provider org configuration).
- When a clinician's pod assignment changes in HCHB, the sync updates their service area seed.

### 11.2 Adaptive → HCHB (outbound)

- Scheduled visit times (when a clinician self-schedules a pc_visit_appointment) write back to HCHB via the PointCare API.
- Buddy Code attestations write back as visit attestation records.
- Mileage/Drive data writes back to HCHB's visit mileage fields.
- Decline/Reschedule reasons are mapped through a translation layer (see Section 12.4) to HCHB's reason codes.

### 11.3 End-to-end visit flow

1. Scheduler assigns a patient to a clinician in HCHB (creates `pc_visit_appointment` with a date but no specific time).
2. PointCare ETL syncs the appointment into Adaptive.
3. Clinician sees the appointment in the Unconfirmed Appointments section.
4. Clinician Accepts (or Declines/Reschedules).
5. If accepted, visit moves to Confirmed Schedule in an unscheduled state.
6. Clinician assigns a specific start/end time, creating a `scheduled_visit` record.
7. Scheduled time syncs back to HCHB.
8. Clinician completes the visit, attests to Buddy Codes, records mileage.
9. All completion data syncs back to HCHB.

---

## 12. HCHB parity requirements

These are data-model requirements where we mirror HCHB exactly so that data round-trips cleanly. UX treatment can deviate; data fields cannot.

### 12.1 Service Codes

All service codes use HCHB's discipline-prefixed format (e.g., `SN11`, `PT30`, `OT40`). Service codes must be present on every visit and preserved on round-trip.

### 12.2 Buddy Codes

Full list of active Buddy Codes (as of current Notion source of truth). These are rendered as "Required Actions" in the UI but retain HCHB code format for round-trip:

**Skilled Nursing (SN / RN):**
- `SN-CATH` / `RN-CATH` — Indwelling catheter change due
- `SN-INJECT` / `RN-INJECT` — Injection due
- `SN-LAB` / `RN-LAB` — Lab draw due
- `SN-PROC` / `RN-PROC` — Procedure due
- `SN-WEIGHT` / `RN-WEIGHT` — Weight/measurements
- `SN-WNDMEAS` / `RN-WNDMEAS` — Wound measurements
- `SN-WNDPICS` / `RN-WNDPICS` — Wound pictures due
- `SNWNDMESPC` / `RNWNDMESPC` — Wound measurements and pictures due
- `SN-NOMNC` — SN reminder to give NOMNC

**Therapy disciplines (NOMNC only):**
- `PT-NOMNC` — PT reminder to give NOMNC
- `PA-NOMNC` — PTA reminder to give NOMNC
- `OT-NOMNC` — OT reminder to give NOMNC
- `CT-NOMNC` — COTA reminder to give NOMNC
- `ST-NOMNC` — ST reminder to give NOMNC
- `ST-NOMNCC` — ST reminder to give NOMNC – contract

**MSW:**
- `MS-NOMNC` — MSW reminder to give NOMNC

**UI treatment:**
- Discipline-appropriate variants are assigned at scheduling time based on the clinician's licensure (e.g., an RN sees `RN-CATH`, not both `RN-CATH` and `SN-CATH`). The UI never shows disambiguation options to the clinician.
- NOMNC codes get a distinct document icon; clinical procedures get a medical/procedure icon.
- Codes display as monospace pills in the UI but the underlying data model preserves the exact HCHB code string.

### 12.3 Mileage

Mileage fields mirror HCHB's `Edit drive mileage` dialog exactly — Drive Start, Drive End, Distance (Miles), Mileage Pay Method (Actual Mileage / Company Vehicle), No mileage to report. The button label "Mileage/Drive" is retained from HCHB verbatim.

### 12.4 Decline & Reschedule reasons

**Important deviation:** we are **not** mirroring HCHB's existing Decline and Reschedule reason lists verbatim. Our taxonomy (Section 6.2) reorganizes reasons by *blocker* (clinician / patient / visit / other) rather than by action type.

**HCHB parity approach:** the UI displays our cleaner reason structure, but on submission, reasons are mapped to the closest HCHB reason code for round-trip. An "Other" selection with notes maps to HCHB's free-text equivalent. This mapping lives in a translation layer and is owned by the RCM/Intake workstream.

"Reassign for Apricot data entry" — present in both HCHB lists — is **not exposed** in the clinician-facing UI. It's an ops-only reason and is hidden from clinicians.

---

## 13. Design system & visual treatment

### 13.1 Section container cards

All top-level sections on My Schedule use a consistent pattern:
- Bordered container with internal padding (16–20px).
- Section title inside the border at the top, bold heading.
- Child items use a slightly different background shade OR have no individual borders — they read as rows within the section, not cards-within-cards.
- Chevron on the section header for collapse/expand.
- Color tint signals section purpose: red (urgent), amber (needs attention), yellow (soft deadline), blue (informational), green/neutral (complete).

### 13.2 Visit card styling

- **No color coding by discipline.** A given clinician only sees one discipline's visits in practice, so discipline color-coding adds noise without value.
- All visit cards share the same background and border treatment.
- Cards separated by 16–20px vertical whitespace.
- Subtle drop shadow (2–4px, low opacity) to lift cards off the page background.
- Patient name is the clear visual anchor — larger type than other text in the card.
- Service code tag (e.g., SN11) displayed as a neutral pill next to duration.
- Status pill uses filled colors (not outline): Scheduled = light blue, In Progress = amber, Completed = light green with checkmark.

### 13.3 Drive-time chips

De-emphasized connective tissue:
- Small font (12–13px)
- Muted gray text color
- No background fill, no border
- Just icon + text inline on the page background
- Minimal vertical spacing around them

### 13.4 Status pills on visit cards

Status pills follow the visit lifecycle state machine (Section 4.5.1). All use filled colors rather than outline:

- **Scheduled:** light blue filled pill
- **Confirmed:** blue filled pill with checkmark icon
- **En Route:** amber filled pill with car/arrow icon
- **In Progress:** green filled pill with pulse/active indicator
- **Completed (no docs):** yellow/orange filled pill with document icon, label "Docs pending"
- **Completed:** dark green filled pill with checkmark, label "Completed"
- **Missed:** muted red filled pill with label "Missed"
- **Canceled:** gray filled pill with label "Canceled"

### 13.5 Status badges on visit cards with Required Actions

- Pending attestation: neutral "N required actions" badge.
- Fully attested (completed visit): green "✓ N attested" badge.
- Completed visit with missing attestation: red warning "⚠ N actions not attested" badge.

### 13.6 Exception visual treatment

- Full-day exceptions (PTO/Sick/Training): muted colored banner replaces the day's visit list. Icon indicates type, label shows reason.
- Partial-day exceptions: time range shown as a muted block in the visit sequence, with exception label.
- Modified Hours: no banner — day renders normally but within adjusted working hours.---

## 14. Sample data (Midlothian, TX scenario)

Used for design review and spec validation. Clinician is a Skilled Nursing RN, full-time, working M–F with 7 productivity points/day in the South Branch / South Pod 2 service area (Midlothian, TX 76065).

**Tuesday, April 21, 2026 — 8 visits:**

1. **08:30 · Margaret Chen** — 2145 N 9th St, Midlothian, TX 76065 · (469) 555-0142 · SN11 · 45 min · Required Actions (3): `SN-CATH`, `SN-LAB`, `SN-WNDPICS`
2. **09:45 · Robert Alvarez** — 3302 Mockingbird Ln, Midlothian, TX 76065 · (469) 555-0188 · SN11 · 30 min · Required Actions (1): `SN-NOMNC`
3. **10:45 · Gloria Tanaka** — 1580 Walnut Grove Rd, Midlothian, TX 76065 · (972) 555-0231 · SN11 · 45 min · Required Actions (5): `SN-CATH`, `SN-LAB`, `SNWNDMESPC`, `SN-WEIGHT`, `SN-NOMNC`
4. **12:00 · Theodore Nguyen** — 4421 McAlpin Rd, Midlothian, TX 76065 · (972) 555-0419 · SN11 · 30 min · **No Required Actions section rendered**
5. **13:15 · Emily Wang** — 706 S 14th St, Midlothian, TX 76065 · (469) 555-0367 · SN11 · 45 min · Required Actions (3) · 2 attested: `SN-INJECT` (attested), `SN-WEIGHT` (attested), `SN-WNDPICS` (pending)
6. **14:30 · Henry Blackwood** — 2890 FM 663, Midlothian, TX 76065 · (972) 555-0503 · SN11 · 45 min · Required Actions (2): `SN-INJECT`, `SN-PROC`
7. **15:45 · Dolores Whitaker** — 1204 Ashford Ln, Midlothian, TX 76065 · (469) 555-0615 · SN11 · 30 min · Completed, fully attested: `SN-WNDMEAS`, `SN-WEIGHT`
8. **16:45 · Frank Ramirez** — 3755 Silken Crossing, Midlothian, TX 76065 · (972) 555-0724 · SN11 · 30 min · Required Actions (1): `SN-LAB`

**Needs Your Attention (from prior days):**
- Overdue Documentation: Margaret Lopez (Sun Apr 19, 14:30, SN, 2 days overdue, 60% complete); William Harris (Mon Apr 20, 10:15, PT, 1 day overdue, Not started).
- QA Rejections: Dorothy Anderson (Thu Apr 16, 09:00, OASIS Start of Care, returned by QA 4h ago by Chelsea Rodriguez, "M1830 bathing score inconsistent with narrative description."); Robert Kim (Wed Apr 15, 13:00, OASIS Recert, returned by QA yesterday by Trevor Nguyen, "M2020 medication management rating needs supporting documentation.").

**Unconfirmed Appointments:** Robert Chen (234 Valley Street, SN, 45 min).

**Pullable Future Appointments:**
- Thomas Anderson (Scheduled 2026-04-10, 890 Bay Street, PT, 30 min).
- Jennifer Lee (Scheduled 2026-04-11, 123 Ocean Ave, SN, 45 min).

**Documentation Due:** Henry Blackwood (SN11, completed 2h ago).

**Closed:** Dolores Whitaker (SN11).

**Sample exceptions (for profile view demonstration):**
- PTO: April 27–29, 2026, full days, note "Family trip."
- Modified Hours: May 5, 2026, 08:00–12:00 only, note "Afternoon training."

---

## 15. Open questions & follow-ups

These were flagged during design discussions and need resolution before or during build.

1. **Single-vs-dual signature Buddy Code attestation.** The current model records the primary clinician's attestation. HCHB has some nuance around co-signed/supervisor-attested visits. Owner: Greg + Ryan. Due: before build.

2. **HCHB partial attestation support.** Confirmed by Christian that HCHB is all-or-nothing on attestation at the data level. Our UI allows per-action check-off, which we then submit as a batch at visit completion. Need to verify this batching approach passes HCHB round-trip validation. Owner: Ryan / engineering.

3. **Reschedule vs Decline semantic overlap for certain reasons.** Some reasons (e.g., "Patient hospitalized") make sense with Decline but not Reschedule, and vice versa. V1 approach: show the full reason list in both modals, trust clinicians to pick sensibly. Revisit in V2 based on usage data. Owner: Hunter (Ops).

4. **NOMNC capture flow.** NOMNC Buddy Codes require the patient to receive a physical form. Does attestation require a photo/signature capture, or is an attestation timestamp sufficient for HCHB? Owner: Shana (RCM) + compliance.

5. **HCHB reason code mapping.** Our reorganized Decline/Reschedule reason taxonomy, plus the new Missed and Canceled reason lists (Sections 6.7 and 6.8), all need a mapping layer to HCHB's existing codes for round-trip. Owner: RCM workstream. Due: before build.

6. **"Pull to Today" ownership.** Is pulling future visits forward actually a clinician decision, or should it be scheduler-initiated and clinician-accepted? Current spec treats it as clinician-initiated; worth validating with Hunter.

7. **Employment type taxonomy completeness.** FT and PT cover the two main types. If PRN, contract, or per-diem exists, the rules card and validation need additional variants. Owner: Hunter.

8. **Daily Target vs Availability in profile view.** The profile-view Weekly Schedule introduces a "Daily Target" concept distinct from availability points. Needs a clear conceptual model shared across the team — is Target what the clinician aims to complete, vs Availability being their reserved capacity? Owner: Christian.

9. **"Reset Onboarding" in sidebar.** Currently visible in screenshots — looks like a debug artifact. Remove before production or hide behind admin-only access. Owner: engineering.

10. **Skip Setup consequences.** For PT clinicians who skip setup, what happens? Do they receive no visits until they complete setup? Get a persistent reminder? Owner: Christian + Hunter.

11. **Reorder conflict resolution.** When a clinician reorders visits via up/down arrows, the system recomputes drive times but does NOT auto-adjust assigned start times. This can result in impossible schedules (e.g., visits scheduled back-to-back with insufficient drive time between them). Current plan: soft warning only. Alternative: auto-shift subsequent visit times. Owner: Christian + Ryan.

12. **Custom service area editing model.** Section 7.2 allows clinicians to define custom polygons beyond their pod assignment. Sam's spike supports this; the UX for a full-screen polygon editor is non-trivial. Scope question: ship custom service areas in V1, or defer to V2? Owner: Christian.

13. **Day-complete banner trigger edge cases.** What happens if a visit is later reopened (e.g., documentation is rejected by QA)? Does the day-complete banner retract? Should the banner persist until the clinician dismisses it? Owner: Christian.

14. **Day-complete banner on part-time / light days.** For PT clinicians with 0-point days or FT clinicians with few visits, the day may be "complete" very early. Should we throttle the banner (e.g., only show after 2 PM)? Owner: Christian.

15. **🚩 Certification taxonomy mismatch.** Sam's eng spike defines a `certification_type` enum with only 4 values (OASIS_CERTIFIED, WOUND_CARE, IV_THERAPY, PEDIATRIC). This PRD's Skills & Certifications section (7.3) has a much richer taxonomy (~15 skills including Wound care, Infusion/IV, PICC, Foley, Trach/vent, Ostomy, Insulin, Cardiac, Pediatric, Behavioral, Diabetes ed, Fall risk, Bilingual, OASIS-certified). **The final certification list must be reconciled between Sam's eng spike and this PRD before build.** Questions to resolve: (a) Do all skills in the PRD need to be first-class enum values in the data model, or can some be free-form tags? (b) Which certifications actually gate visit assignment (per `visit_requirements`) vs which are informational-only? Owner: Christian + Sam. **Blocker before build.**

16. **Weekly schedule review cadence.** Should clinicians be required to review and update their weekly schedule on a recurring basis (e.g., weekly prompt on first login of the week)? Or is set-once-with-exceptions sufficient? Sam's spike flagged this as a product question. Owner: Christian + Hunter.

17. **Pod polygon mapping readiness.** The onboarding Step 3 service area map requires each pod to have a defined polygon. Do these polygons exist in the provider org configuration today, or do we need to author them as part of this project? If we need to author them, who owns that one-time data entry task? Owner: Christian + Sam + Hunter.

18. **Productivity target hard cap vs soft warning.** When a clinician is assigned visits that exceed their daily/weekly target, is this a hard cap (scheduler cannot exceed) or a soft warning (scheduler sees warning but can override)? Currently assumed soft warning, aligned with Visit Restrictions in Section 7.4. Owner: Hunter.

19. **Past visit views.** What does a clinician see when they navigate to a past date via the date picker? Read-only historical view? Can they still add or amend documentation? Can they change mileage retroactively? Scope question for V1. Owner: Christian + Greg.

20. **Status transition permissions and audit.** Any visit status transition (Confirmed, En Route, In Progress, Completed no docs, Completed, Missed, Canceled) generates an audit log entry. Revert actions also generate audit entries. Question: should there be permission limits on revert (e.g., can't revert out of Completed if docs are already closed)? Owner: Ryan + Christian.

21. **Missed vs Canceled HCHB mapping.** Section 6.7 (Missed) and 6.8 (Canceled) are conceptually distinct in our product but HCHB's `cancellation_reason_type` enum has RESCHEDULE / DECLINE / MISS. Where does Canceled map? Is there a separate HCHB CANCELLED status we should use, or does everything collapse to DECLINE on round-trip? Owner: RCM workstream + Ryan.

22. **Certification-gated visit enforcement level for V1.** Section 4.4.1 describes a warning UI when a visit's required certifications aren't held by the clinician. V1 scope question: do we build this warning UI, or rely purely on upstream (scheduler + HCHB) to prevent mismatched assignments? Owner: Christian.

---

## 16. Build sequencing recommendation

Not a formal commitment — just a suggested order to get highest-impact shipping first.

**Phase 1 (foundational):**
- HCHB sync cronjob for clinician profiles and pc_visit_appointments.
- Data model migrations (clinician_profiles, weekly_schedules, service_areas, exceptions, scheduled_visits, visit_restrictions, visit_requests, visit_requirements).
- Onboarding flow (all 3 steps, unified FT/PT UI).
- Profile pages: Weekly Schedule (default landing), Service Area, Skills & Certifications, Visit Restrictions.
- Basic My Schedule view with confirmed visits + section container pattern.
- PWA compatibility validation.

**Phase 2 (core interactions):**
- Mileage/Drive modal.
- Three-action pattern for unconfirmed visits + Decline/Reschedule modals.
- Required Actions (Buddy Codes) with individual attestation.
- Self-scheduling time assignment flow.
- Up/down arrow reordering with drive-time recomputation via AWS Location Service.
- Three-dot overflow menu on visit cards.
- Visit lifecycle state machine (Scheduled → Confirmed → En Route → In Progress → Completed no docs → Completed) with all transition buttons.
- Confirm with patient modal.

**Phase 3 (polish & completeness):**
- Unified Add to Schedule dialog (stops + exceptions).
- Needs Your Attention section (overdue docs + QA rejections).
- Documentation Due + Closed Visits sections.
- Mark as Missed and Cancel modals.
- RHS panel: Route Map + Today's Visits Summary.
- Day-complete banner with "Plan Tomorrow" CTA.
- Time-varying weekly schedules (per-week overrides via week navigator).

**Phase 4 (optimization):**
- Full calendar view on the Weekly Schedule profile page.
- Time-aware focus card at top of schedule.
- Visit-card collapse-by-default (expanded only for current/next visit).
- Unified documentation debt section consolidation.
- Custom service area polygon editor (if scoped for V1).
- Certification-gated visit warning UI (Section 4.4.1).

**Future (not in this PRD):**
- Scheduler Availability Viewer (Part B — separate project, separate PRD).
- Patient Availability surfacing in time-assignment modal (Section 6.9).
- Mobile-native app shell.

---

## 17. Future enhancements (post-V1 wish list)

Items out of scope for this PRD but worth tracking as future work. Consolidated from Sam's spike and this PRD's deferred items.

**Mobile-native experience.** Today this PRD targets tablet-optimized responsive web with PWA compatibility. Future direction is a mobile-native app, with the primary use case being navigation and patient communication while on the road. Mobile is expected to become the dominant consumption pattern.

**One-click export to Google Maps.** From any visit card or the route map, export the day's route (or a single leg) to Google Maps for turn-by-turn navigation.

**Patient availability in time-assignment.** Once patient availability data is captured (via intake or patient-facing flow), surface patient preferred windows in the time-assignment modal (Section 6.9).

**RingCentral integration.** Direct phone/text integration for patient confirmations, tied to the "Confirm with patient" flow. Out of Q2 scope per Sam's spike.

**Clinician drive time reporting.** Aggregate drive-time and mileage reports at the clinician, pod, and branch level. Useful for operations and clinician compensation analysis.

**Past visit review and amendment.** Read-only historical view for any past date, plus the ability to amend documentation or mileage retroactively if needed. See open question #19 for V1 scope debate.

**Scheduling as the main page of Charting.** Longer-term vision: My Schedule becomes the default landing page of the entire Charting app (replacing or complementing the current Home page). Visits + documentation + QA are the clinician's day, and they deserve a unified daily driver.

**Auto-scheduling suggestions.** System-suggested time assignments based on drive-time optimization, patient preferences, and productivity targets. Clinician reviews and accepts. Out of scope until core flow stabilizes.

**Scheduler Availability Viewer (Part B).** The companion scheduler-facing tool covering Availability Dashboard, Find Clinicians (address → ranked clinicians), and Schedule Management. See Section 2.5 and Sam's engineering spike.

