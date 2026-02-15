# Feature Specification: Calendar Layout Refresh

**Feature Branch**: `001-calendar-refresh`  
**Created**: 2026-02-15  
**Status**: Draft  
**Input**: User description: "現在のブラウザ体調管理カレンダーのカレンダー部分について、実際のカレンダーのように憑依形式の画面にしたいと思っています。"

> Constitution guardrails: capture links to research/plan artifacts, prove each
> story stands alone, outline the tests that will fail first, and document the
> CLI or other text-based commands plus observability hooks that validate the
> work.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Month Sheet Overview (Priority: P1)

As a solo user I can open the health tracker and immediately see a wall-calendar-like month sheet with weekday headers, evenly sized squares, and my health badges rendered in each cell so I can visually scan patterns the way I do on a paper calendar.

**Why this priority**: The calendar is the primary decision surface; without a recognizable grid the app fails to deliver the requested "actual calendar" experience.

**Independent Test**: `./scripts/health-tracker-cli.sh calendar --year 2026 --month 3 --format sheet` returns JSON describing 6 rows × 7 columns, day labels, and per-cell entry summaries. Playwright scenario `app/tests/integration/us4-calendar-sheet-view.spec.ts` compares rendered screenshot against baseline to confirm header labels, square ratios, and entry badges.

**Acceptance Scenarios**:

1. **Given** previously recorded entries for multiple days, **When** I open the dashboard, **Then** the month grid renders six fixed-height rows with weekday headers and each cell displays the date number plus mood/activity indicators pulled from the entries store.
2. **Given** no entries exist for a month, **When** I open that view, **Then** the sheet still shows a full physical-style grid with placeholder dots, muted colors for empty cells, and an accessibility label telling screen readers "空のエントリー" for that day.

---

### User Story 2 - Page Turn Navigation (Priority: P2)

As a user I can flip between months using prev/next buttons or keyboard shortcuts that animate like turning a paper page while keeping the grid alignment stable, so reviewing history feels like leafing through a desk calendar.

**Why this priority**: Once the sheet layout exists, fluid navigation keeps the illusion of a physical experience and shortens monthly comparisons.

**Independent Test**: Playwright test `app/tests/integration/us4-page-turn.spec.ts` presses prev/next/page-up keys and verifies animation duration <500 ms and that focus lands on the first visible cell. CLI contract `./scripts/health-tracker-cli.sh calendar --year 2026 --month 4 --with-transition-log` logs `calendar-page-turn` events with duration telemetry and week counts.

**Acceptance Scenarios**:

1. **Given** the sheet is visible for April, **When** I click "次のページ" or press `Shift+PageDown`, **Then** a single transition animates within 0.5 seconds, a `calendar-page-turn` log emits `{from:"2026-04",to:"2026-05",durationMs:<500}` to stdout, and the May sheet maintains identical cell positions.
2. **Given** I switch back and forth quickly, **When** I trigger another navigation before the prior animation completes, **Then** the system cancels the previous animation, applies the new target, and logs a `calendar-page-turn-cancelled` event for observability.

---

### User Story 3 - Print & Theme Fidelity (Priority: P3)

As a user I can choose between "wall" and "desk" themes (binding rings vs. tear-off pad) and print the sheet to paper/PDF with all entries, weekend highlights, and legend preserved, matching the physical calendar aesthetic for sharing with a doctor.

**Why this priority**: Styling modes and print fidelity complete the "actual calendar" vision and support offline sharing scenarios.

**Independent Test**: CLI command `./scripts/health-tracker-cli.sh calendar --year 2026 --month 5 --format sheet --theme wall --export pdf` generates a PDF metadata stub for CI diffing. Playwright `app/tests/integration/us4-print-theme.spec.ts` toggles the theme, triggers print preview emulation, and asserts CSS custom properties update while ARIA labels remain intact.

**Acceptance Scenarios**:

1. **Given** I select the wall theme, **When** I print, **Then** the sheet outputs with top binding graphics, weekend shading, and a legend quoting mood colors, and the CLI export metadata reports `theme:"wall"` plus `pageCount:1`.
2. **Given** I switch to desk theme, **When** I preview, **Then** the layout tightens spacing, displays tear-off tabs, and the system logs a `calendar-theme-change` event with before/after theme values.

---

### Edge Cases

- Months that start on Sunday vs. Monday must still align cells so that the first row shows trailing days from the prior month with muted styling.
- Months requiring six weeks (e.g., March 2026) should maintain consistent cell heights without causing scroll bars at the default 1280 px viewport.
- Leap day handling: February in leap years must show 29 cells with correct weekday alignment and CLI exports must flag the extra day.
- Users with >3 entries per day require an overflow indicator (e.g., "+2") to avoid cramped cells while keeping tooltip access via keyboard.
- Printing or PDF export must cap file size while ensuring text contrast for accessibility; failure should raise an error toast plus `calendar-print-error` log with stack trace stub.
- When the browser language is not Japanese, weekday abbreviations should still derive from locale data; missing locale falls back to English but records a warning log for telemetry.

## Requirements *(mandatory)*

Documented below with validation references (CLI outputs, Playwright, Vitest) and expected observability hooks.

### Functional Requirements

- **FR-001**: The month view MUST render as a 7-column by 5–6-row sheet with weekday headers, even cell sizing, and responsive typography that keeps the 1280 px viewport fully visible without scroll bars; verified via Playwright visual diff and CLI metadata showing `columns:7` and `rows:5|6`.
- **FR-002**: Each day cell MUST include date number, mood badge, activity label (truncated with tooltip), and entry count indicator; CLI calendar JSON must include these fields for automated comparisons.
- **FR-003**: Empty cells MUST show placeholder dots and expose `aria-label="エントリーなし"`; unit tests cover accessibility text, and CLI exports should label `status:"empty"`.
- **FR-004**: Navigation controls MUST support mouse (prev/next buttons), keyboard shortcuts (PageUp/PageDown with Shift modifiers), and direct month/year dropdown, all logging `calendar-page-turn` events with durationMs < 500; Vitest verifies reducer logic and CLI contract reads the log output.
- **FR-005**: Theme selector MUST offer at least "wall" and "desk" presets that change colors, borders, and binding graphics, persist preference in local storage, and emit `calendar-theme-change` logs.
- **FR-006**: Print/export MUST produce a one-page PDF-friendly layout honoring the selected theme, include a legend for mood/activity cues, and be invokable via CLI `--export pdf` flag which outputs metadata for CI checks.
- **FR-007**: Layout generation MUST expose deterministic JSON through the CLI to enable snapshot testing of cell ordering, week numbers, and overflow counts.
- **FR-008**: All calendar rendering operations MUST record histogram metrics (`renderDurationMs`, `pageTurnDurationMs`) into the existing `logger` stream to satisfy observability requirements.

### Key Entities

- **CalendarSheet**: Conceptual monthly layout containing metadata such as `year`, `month`, `weekRows`, `cells[]`, `theme`, and `legend`. Produced for both UI rendering and CLI exports.
- **DayCell**: Represents a single grid slot with `date`, `isCurrentMonth`, `entrySummary`, `status` (empty/partial/full), `overflowCount`, and accessibility labels.
- **ThemePreset**: Defines typography, border, and ornamentation values for each visual style (wall vs. desk) along with print-safe overrides.

### Observability & Interfaces

- **Logging/Telemetry**: New log types `calendar-sheet-rendered`, `calendar-page-turn`, `calendar-page-turn-cancelled`, `calendar-theme-change`, `calendar-print-error` capture timestamp, durationMs, theme, and entry counts. Metrics integrate with existing structured logger.
- **CLI/Automation Entry Points**: `./scripts/health-tracker-cli.sh calendar --year <YYYY> --month <M> --format sheet [--theme wall|desk] [--export pdf]` outputs JSON describing the sheet plus optional export artifacts. `calendar --with-transition-log` flag surfaces navigation telemetry for contract tests.

### Assumptions & Dependencies

- Existing health entries, mood presets, and logging infrastructure remain unchanged; this feature layers presentation and metadata only.
- The baseline viewport is 1280 px wide on desktop browsers; responsive tweaks ensure usability down to 1024 px but mobile devices are out of scope for this refresh.
- Localization resources for weekday names already exist; otherwise we fall back to English abbreviations while logging a warning.
- Printing relies on native browser print-to-PDF; we only guarantee layout fidelity, not actual printer hardware quirks.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of usability test participants correctly identify at least five specific days with entries within 15 seconds using only the new sheet layout (validated via moderated study and Playwright screenshot review).
- **SC-002**: Month navigation actions complete (animation + data load) in under 1.5 seconds in 95th percentile, as proven by `calendar-page-turn` duration logs captured during CLI-driven tests.
- **SC-003**: Print/PDF exports retain layout fidelity with zero overlapping text in 100% of automated Playwright print emulations across both themes.
- **SC-004**: Support tickets related to "calendar hard to read" drop by 60% within one month of release, tracked via customer success tagging (or internal proxy metric until live data exists).

Link each outcome to evidence: CLI JSON diffs, performance logs, and Playwright regression suites ensure the criteria stay verifiable without referencing implementation specifics.
