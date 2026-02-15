---

description: "Task list template for feature implementation"
---

# Tasks: Calendar Layout Refresh

**Input**: Design documents from `/specs/001-calendar-refresh/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Evidence-first approach requires CLI contract checks and Playwright flows listed per story before implementation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

> Constitution guardrails: keep each story independent, cite the CLI/text-based
> commands proving completion, and capture observability/logging work alongside
> functional changes. Tests or validations must be scheduled before coding.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions
- Reference the validating command/test or telemetry artifact so reviewers can
  trace compliance back to the constitution principles

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 Confirm branch `001-calendar-refresh` and sync plan/research/data-model/quickstart in `specs/001-calendar-refresh/`
- [ ] T002 Ensure CLI tooling (`scripts/health-tracker-cli.sh`) exposes new calendar flags (`--format sheet`, `--with-transition-log`, `--export pdf`) in help text
- [ ] T003 [P] Add placeholder Playwright spec files for US4 flows (`app/tests/integration/us4-calendar-sheet-view.spec.ts`, `us4-page-turn.spec.ts`, `us4-print-theme.spec.ts`)
- [ ] T004 [P] Add placeholder contract test files (`app/tests/contract/calendar-sheet.spec.ts`, `calendar-export.spec.ts`) referencing CLI commands

---

## Phase 2: Foundational (Blocking Prerequisites)

- [ ] T005 Update `app/src/state/entries-store.ts` and related slices to include calendar sheet + theme state scaffolds per data-model entities
- [ ] T006 [P] Extend `app/src/storage/local-storage-adapter.ts` to persist `CalendarSheet`, `ThemePreset`, and `PrintExportManifest` metadata
- [ ] T007 [P] Prepare `app/src/lib/logger.ts` + `app/src/lib/metrics.ts` with new events (`calendar-sheet-rendered`, `calendar-page-turn`, `calendar-theme-change`, `calendar-print-error`)
- [ ] T008 Ensure `app/tests/fixtures/` include sample sheet/entry JSON for contract/integration tests
- [ ] T009 Update `specs/001-calendar-refresh/quickstart.md` references inside README or docs if needed

**Checkpoint**: calendar + theme state ready for story work

---

## Phase 3: User Story 1 - Month Sheet Overview (Priority: P1) 🎯 MVP

**Goal**: Render a wall-calendar-like 7×6 sheet with weekday headers, even cells, and entry badges via CLI and UI.

**Independent Test**: `./scripts/health-tracker-cli.sh calendar --year 2026 --month 3 --format sheet` plus Playwright `us4-calendar-sheet-view.spec.ts` screenshot diff.

### Tests for User Story 1 ⚠️

- [ ] T010 [P] [US1] Implement contract test `app/tests/contract/calendar-sheet.spec.ts` calling CLI `calendar --format sheet` and asserting JSON structure (6 rows, 7 columns, entries)
- [ ] T011 [US1] Flesh out Playwright `app/tests/integration/us4-calendar-sheet-view.spec.ts` to capture screenshot, ARIA audit, and CLI parity assertion

### Implementation for User Story 1

- [ ] T012 [P] [US1] Build `CalendarSheet` component in `app/src/components/CalendarSheet.tsx` using CSS Grid + ARIA roles referencing data-model fields
- [ ] T013 [P] [US1] Implement `DayCell` subcomponent in `app/src/components/DayCell.tsx` with overflow indicators, tooltip, and placeholder states
- [ ] T014 [P] [US1] Add selector + derived matrix hooks in `app/src/state/calendar-slice.ts` leveraging date-fns for trailing/leading days
- [ ] T015 [US1] Wire dashboard (`app/src/pages/DashboardPage.tsx`) to hydrate sheet from store, attach CLI metrics, and render calendar legend
- [ ] T016 [US1] Update CLI handler `app/src/cli/calendar.ts` + `scripts/health-tracker-cli.sh` to output sheet JSON with legend + cell metadata
- [ ] T017 [US1] Add observability instrumentation logging `calendar-sheet-rendered` with duration + entry counts in logger/metrics modules

**Checkpoint**: Sheet grid renders + CLI metadata matches; US1 independently shippable

---

## Phase 4: User Story 2 - Page Turn Navigation (Priority: P2)

**Goal**: Provide physical page-turn navigation via buttons + keyboard with <500 ms animation and telemetry.

**Independent Test**: `./scripts/health-tracker-cli.sh calendar --year 2026 --month 4 --with-transition-log` plus Playwright `us4-page-turn.spec.ts` verifying animation + focus.

### Tests for User Story 2 ⚠️

- [ ] T018 [P] [US2] Expand Playwright `app/tests/integration/us4-page-turn.spec.ts` to cover prev/next buttons, keyboard shortcuts, and performance assertions
- [ ] T019 [US2] Enhance contract test `app/tests/contract/calendar-sheet.spec.ts` (or new file) to inspect `calendar-page-turn` log output when `--with-transition-log` flag used

### Implementation for User Story 2

- [ ] T020 [P] [US2] Implement `MonthSwitcher` controls + keyboard handlers in `app/src/components/MonthSwitcher.tsx` referencing react-aria patterns
- [ ] T021 [P] [US2] Integrate View Transitions polyfill + cancellation logic in `app/src/components/CalendarSheet.tsx` (or dedicated animation helper) with telemetry hooks
- [ ] T022 [US2] Add `calendar-page-turn` event logging + cancellation tracking in `app/src/lib/logger.ts` and metrics module
- [ ] T023 [US2] Update CLI `calendar` handler to emit transition metadata when `--with-transition-log` set, ensuring JSON diff friendly output
- [ ] T024 [US2] Ensure state slice supports concurrent navigation (queued months) and prevents layout tearing (`app/src/state/calendar-slice.ts`)

**Checkpoint**: Navigation transitions measurable + CLI outputs enriched; US1+US2 shippable

---

## Phase 5: User Story 3 - Print & Theme Fidelity (Priority: P3)

**Goal**: Provide wall/desk theme toggles and single-page print/PDF exports with CLI manifest.

**Independent Test**: `./scripts/health-tracker-cli.sh calendar --year 2026 --month 5 --format sheet --theme wall --export pdf` plus Playwright `us4-print-theme.spec.ts` toggling themes.

### Tests for User Story 3 ⚠️

- [ ] T025 [P] [US3] Complete Playwright `app/tests/integration/us4-print-theme.spec.ts` to toggle themes, emulate print, and assert layout stays on one page
- [ ] T026 [P] [US3] Implement contract test `app/tests/contract/calendar-export.spec.ts` validating CLI `--export pdf` manifest (theme, pageCount, legend)

### Implementation for User Story 3

- [ ] T027 [P] [US3] Create `ThemeToggle` component + Zustand slice updates in `app/src/components/ThemeToggle.tsx` and `app/src/state/theme-slice.ts`
- [ ] T028 [P] [US3] Add wall/desk CSS tokens + print styles in `app/src/styles/theme.css` and `app/src/styles/calendar-print.css`
- [ ] T029 [US3] Persist theme selection in `app/src/storage/local-storage-adapter.ts` and hydrate on load
- [ ] T030 [US3] Implement CLI export pathway in `app/src/cli/calendar.ts` + `app/src/cli/run-cli.ts` to produce `PrintExportManifest` JSON
- [ ] T031 [US3] Add `calendar-theme-change` and `calendar-print-error` logging paths plus error toasts in UI + CLI output

**Checkpoint**: Themes + print/export functional; all stories independently testable

---

## Phase N: Polish & Cross-Cutting Concerns

- [ ] T032 Review and update documentation (`specs/001-calendar-refresh/quickstart.md`, README) with new commands/screenshots
- [ ] T033 [P] Harden error messaging + fallback locale handling for weekday labels (`app/src/components/CalendarSheet.tsx`, logger warnings)
- [ ] T034 [P] Optimize CSS bundle (tree-shake unused theme styles) and verify lighthouse/a11y budgets via Playwright `app/tests/integration/a11y-performance.spec.ts`
- [ ] T035 Run final CLI + Playwright suite (`pnpm test`, `pnpm test:ui`, `pnpm test:perf`) and capture logs for observability evidence

---

## Dependencies & Execution Order

- **Setup (Phase 1)** → **Foundational (Phase 2)** → **US1 (P1)** → **US2 (P2)** → **US3 (P3)** → **Polish**
- US1 provides sheet rendering baseline required by US2/US3. US2 depends on sheet components but not on print/themes. US3 depends on sheet + navigation state for theme/print integration.

## Parallel Execution Examples

- Phase 1: T003 and T004 (test scaffolds) can run concurrently while T001–T002 execute sequentially.
- Phase 2: Logger (T007) and storage updates (T006) can proceed in parallel once state scaffold (T005) begins.
- US1: Component work (T012, T013) can parallelize with state selector (T014) while CLI handler (T016) runs separately; they converge in T015/T017.
- US2: Navigation controls (T020) and animation helper (T021) can be parallelized after T014 from US1 exists.
- US3: Theme toggle (T027) and styles (T028) can run in parallel; CLI export (T030) waits on storage updates from T029.

## Implementation Strategy

- **MVP First**: Deliver US1 (sheet overview) after Setup + Foundational to provide immediate visual value.
- **Incremental Delivery**: Layer US2 navigation next, then US3 print/themes. Each story has independent tests/CLI commands for validation before merge.
- **Parallel Team Strategy**: Once Phase 2 completes, different developers can own US1/US2/US3 concurrently due to clear component/CLI boundaries.
