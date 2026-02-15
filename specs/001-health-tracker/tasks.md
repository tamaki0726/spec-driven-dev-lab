---

description: "Task list template for feature implementation"
---

# Tasks: PCブラウザ体調管理カレンダー

**Input**: Design documents from `/specs/001-health-tracker/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Evidence-first approach requires Vitest (unit/state), Playwright (integration/UI), and CLI contract checks before implementation.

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

## Path Conventions

- **Single project**: `app/` contains the SPA, `scripts/` holds CLI helpers, `app/tests/` houses contract/integration/unit suites
- Paths shown below align with plan.md structure

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Initialize Vite React TypeScript project in `app/` with pnpm (typescript + eslint templates)
- [X] T002 Configure package scripts and tooling in `package.json` + `pnpm-workspace.yaml` for dev/build/test commands
- [X] T003 [P] Add base folder structure in `app/src/` (`components`, `pages`, `state`, `storage`, `cli`, `styles`) and stub index files
- [X] T004 Install dependencies (React 18, Zustand, Immer, date-fns, React Hook Form, Playwright, Vitest) via `pnpm add` and record versions in `package.json`
- [X] T005 Create `scripts/health-tracker-cli.sh` with command routing stubs for `record`, `calendar`, `storage`
- [X] T006 [P] Set up shared ESLint + Prettier configuration in `app/.eslintrc.cjs` and `app/.prettierrc`
- [X] T007 [P] Configure Vite environment (`app/vite.config.ts`) to expose CLI proxy endpoint and 1280px viewport defaults

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T008 Implement global Zustand store scaffold in `app/src/state/entries-store.ts` with placeholder slices for entries, presets, calendar state
- [X] T009 Build `app/src/storage/local-storage-adapter.ts` with versioned namespace `health-tracker/v1` and JSON schema validation helpers
- [X] T010 Wire React Hook Form base form provider in `app/src/hooks/use-health-form.ts` with default field rules from spec
- [X] T011 [P] Create structured logging utility in `app/src/lib/logger.ts` that writes JSON lines consumed by CLI
- [X] T012 [P] Implement CLI command dispatcher in `app/src/cli/handlers.ts` exposing `record`, `calendar`, `storage` logic stubs used by the Bash script
- [X] T013 Establish Vitest + Playwright configuration files (`app/vitest.config.ts`, `app/playwright.config.ts`) referencing Chromium 1280px viewport
- [X] T014 [P] Add baseline data fixtures for tests in `app/tests/fixtures/health-entries.json` and `app/tests/fixtures/activity-presets.json`
- [X] T015 Document developer bootstrap steps in `specs/001-health-tracker/quickstart.md` (install, dev server, CLI usage)

---

## Phase 3: User Story 1 - 日次の体調を秒で記録する (Priority: P1) 🎯 MVP

**Goal**: Capture daily health inputs via form + CLI and reflect instantly in current month view.

**Independent Test**: `./scripts/health-tracker-cli.sh record --date today --mood good --activity walk --weight 60` updates calendar/badge plus Playwright journey verifying UI refresh.

### Tests for User Story 1 ⚠️

- [X] T016 [P] [US1] Write contract test in `app/tests/contract/record-entry.spec.ts` calling CLI `record` mode and asserting JSON output
- [X] T017 [P] [US1] Add Vitest suite in `app/tests/unit/state/entries-store.spec.ts` verifying store reducer handles create/update events
- [X] T018 [US1] Create Playwright flow in `app/tests/integration/us1-record-entry.spec.ts` covering button + Enter submission paths
- [X] T043 [US1] Extend `app/tests/integration/us1-record-entry.spec.ts` with Performance API assertions that fail if submission duration ≥10s
- [X] T053 [US1] Add Playwright perf probe in `app/tests/integration/us1-record-entry.spec.ts` that captures `renderDurationMs` and fails when ≥200ms per FR-004
- [X] T051 [US1] Add Vitest coverage in `app/tests/unit/cli/record-handler.spec.ts` ensuring create vs update paths emit structured log events

### Implementation for User Story 1

- [X] T019 [P] [US1] Build `app/src/components/HealthEntryForm.tsx` with inputs, validation messages, and Enter key handler
- [X] T020 [US1] Implement `app/src/pages/DashboardPage.tsx` to display form and bind to Zustand store actions
- [X] T021 [US1] Render inline entry list component in `app/src/components/EntryList.tsx` showing newly saved records
- [X] T022 [P] [US1] Connect CLI `record` handler in `app/src/cli/record.ts` to store + storage layer, emitting logs
- [X] T023 [US1] Add observability instrumentation (logger calls, performance marks) in form submit + CLI record path (`app/src/lib/logger.ts` usage)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently.

---

## Phase 4: User Story 2 - 月次カレンダーで振り返る (Priority: P2)

**Goal**: Allow year/month switching with calendar grid rendering entries and summarizing mood/activity per day.

**Independent Test**: `./scripts/health-tracker-cli.sh calendar --year 2026 --month 1` output matches expected JSON snapshot + Playwright screenshot comparison of calendar grid.

### Tests for User Story 2 ⚠️

- [X] T024 [P] [US2] Extend contract tests in `app/tests/contract/calendar-view.spec.ts` validating CLI `calendar` mode payloads
- [X] T025 [US2] Playwright journey in `app/tests/integration/us2-calendar-switch.spec.ts` checking month navigation + detail popovers
- [X] T044 [P] [US2] Implement CLI duration assertion in `app/tests/contract/calendar-view.spec.ts` to fail when logged `durationMs` ≥ 2000
- [X] T045 [US2] Add Performance API measurement to `app/tests/integration/us2-calendar-switch.spec.ts` ensuring grid render <2s

### Implementation for User Story 2

- [X] T026 [US2] Implement `app/src/components/CalendarGrid.tsx` using date-fns to render cells and highlight mood/activity chips
- [X] T027 [US2] Build `app/src/components/MonthSwitcher.tsx` with dropdown + prev/next controls tied to `CalendarViewState`
- [X] T028 [P] [US2] Update Zustand calendar slice in `app/src/state/calendar-slice.ts` to compute derived month matrix
- [X] T029 [US2] Wire CLI `calendar` handler in `app/src/cli/calendar.ts` to reuse store selectors and log duration metrics
- [X] T030 [US2] Add accessibility labels + keyboard navigation support in calendar components per quickstart checklist

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently.

---

## Phase 5: User Story 3 - ローカル永続化とバリデーション (Priority: P3)

**Goal**: Enforce validation rules, show inline errors, and guarantee localStorage persistence survives reload.

**Independent Test**: `./scripts/health-tracker-cli.sh storage --scenario reload` plus Playwright reload test verifying prior entries/presets hydrate with no UI regressions.

### Tests for User Story 3 ⚠️

- [X] T031 [P] [US3] Vitest suite in `app/tests/unit/storage/local-storage-adapter.spec.ts` covering schema validation + version upgrades
- [X] T032 [US3] Playwright test `app/tests/integration/us3-validation-persistence.spec.ts` verifying error states and reload hydration
- [X] T046 [P] [US3] Enhance `scripts/health-tracker-cli.sh` storage mode to diff expected vs actual JSON and exit non-zero on mismatch
- [X] T047 [US3] Add Vitest coverage in `app/tests/unit/cli/storage-handler.spec.ts` ensuring reload diff reports failures
- [X] T049 [P] [US3] Create Vitest preset slice tests in `app/tests/unit/state/presets-slice.spec.ts` enforcing ≤5 active presets and autocomplete dataset output
- [X] T050 [US3] Add Playwright scenario `app/tests/integration/us3-preset-autocomplete.spec.ts` verifying preset dropdown caps options at five and refreshes instantly
- [X] T052 [US3] Extend `app/tests/integration/us3-validation-persistence.spec.ts` to assert validation errors emit log entries with `payload.details`
- [X] T054 [P] [US3] Implement CLI `validate --field activity` handler in `app/src/cli/validate.ts` and wire command routing in `scripts/health-tracker-cli.sh`
- [X] T055 [US3] Add contract test `app/tests/contract/validate-activity.spec.ts` covering valid/invalid presets via CLI validate mode

### Implementation for User Story 3

- [X] T033 [US3] Enforce validation + error messaging in `app/src/hooks/use-health-form.ts` (required mood/activity, weight bounds, date limits)
- [X] T034 [P] [US3] Implement persistence sync in `app/src/storage/local-storage-adapter.ts` for entries, presets, logs with versioning
- [X] T035 [US3] Add activity preset management modal in `app/src/components/ActivityPresetManager.tsx` with max-five enforcement
- [X] T036 [US3] Enhance CLI `storage` handler in `app/src/cli/storage.ts` to run reload scenario and emit JSON diff results
- [X] T037 [US3] Integrate activity log viewer module in `app/src/components/ActivityLog.tsx` showing validation errors + updates for observability

**Checkpoint**: All user stories should now be independently functional.

---

## Phase N: Polish & Cross-Cutting Concerns

- [X] T038 Update documentation (`specs/001-health-tracker/quickstart.md` + README excerpt) with new CLI examples and screenshots
- [X] T039 [P] Add Lighthouse accessibility + performance checks via Playwright plugin in `app/tests/integration/a11y-performance.spec.ts`
- [X] T040 [P] Implement theming + responsive tweaks in `app/src/styles/theme.css` ensuring layout holds at 1280px and scales gracefully
- [X] T041 Harden logging + error handling paths, ensuring every CLI command prints structured JSON results (`app/src/lib/logger.ts`, `scripts/health-tracker-cli.sh`)
- [X] T048 [P] Write Vitest snapshot test in `app/tests/unit/lib/logger.spec.ts` confirming log schema (`timestamp`, `level`, `action`, `durationMs`, `payload`) for all actions
- [X] T042 [P] Cleanup TODOs, ensure TypeScript strict mode and ESLint pass (`app/tsconfig.json`, `pnpm lint`)

---

## Dependencies & Execution Order

- **Setup (Phase 1)**: Must complete to establish project skeleton, tooling, and CLI stub.
- **Foundational (Phase 2)**: Depends on Setup; unlocks shared state, storage, and testing harnesses needed by every story.
- **User Story Order**: US1 (record) → US2 (calendar) → US3 (validation/persistence). Each story is independently shippable once its tasks + tests pass.
- **Polish**: Runs after desired stories complete to finalize documentation, cross-cutting quality, and hardening.

## Parallel Opportunities

- In Phase 1, T003, T006, and T007 can run concurrently after repo init.
- During US1, tasks T019–T022 touching different files (form, page, CLI) can proceed in parallel once state/store scaffolds exist.
- For US2 and US3, teams can split between UI components (calendar, preset manager) and CLI/storage handlers since they operate on separate modules.

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phases 1–2.
2. Implement US1 tasks (form + CLI record) and associated tests.
3. Validate via CLI `record` command and Playwright scenario before shipping MVP.

### Incremental Delivery

1. Ship US1 MVP.
2. Layer in US2 calendar review features once US1 stable.
3. Add US3 validation/persistence enhancements for full offline reliability.

### Parallel Team Strategy

1. After foundational work, dedicate one stream to UI (forms, calendar) and another to CLI + storage.
2. Use contract tests to validate each stream independently before integration checkpoints.

---

## Summary Metrics

- **Total Tasks**: 54
- **Per Story**: US1 (11), US2 (9), US3 (14) — remaining tasks cover setup/foundation/polish.
- **Parallel Opportunities**: Highlighted above under each phase and parallel section.
- **Independent Tests**:
  - US1: CLI `record` + Playwright submission flow.
  - US2: CLI `calendar` + Playwright calendar navigation.
  - US3: CLI `storage` reload scenario + Playwright validation/reload test.
- **Suggested MVP Scope**: Deliver Phases 1–3 (US1) to demonstrate the form-to-calendar pipeline.

All tasks follow the required checklist format with explicit file paths and story labels where applicable.
