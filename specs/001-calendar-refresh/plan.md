# Implementation Plan: Calendar Layout Refresh

**Branch**: `001-calendar-refresh` | **Date**: 2026-02-15 | **Spec**: `specs/001-calendar-refresh/spec.md`
**Input**: Feature specification from `/specs/001-calendar-refresh/spec.md`

## Summary

Refresh the health tracker’s calendar to mirror a physical wall/desk calendar:
introduce a 7×6 sheet grid, page-turn navigation with performance logging, and
wall/desk print themes backed by CLI-exportable sheet metadata. Work layers on
the existing TypeScript + React SPA using CSS Grid plus date-fns to build the
sheet, View Transitions API–style animations for navigation, and PDF-friendly
print styles validated through CLI commands and Playwright captures.

## Technical Context

**Language/Version**: TypeScript 5.3 + React 18  
**Primary Dependencies**: Vite 5, Zustand, date-fns, View Transitions polyfill, react-aria hooks for grid semantics  
**Storage**: Browser `localStorage` namespace `health-tracker/v1` for entries, logs, and theme preference  
**Testing**: Vitest (state + CLI reducers), Playwright (sheet rendering, navigation, print), CLI contract harness (`./scripts/health-tracker-cli.sh`)  
**Target Platform**: Desktop Chromium browsers ≥1280 px width  
**Project Type**: Single SPA (React + Vite) with shared CLI handlers  
**Performance Goals**: Page-turn animations <500 ms, sheet render <200 ms, navigation round-trip <1.5 s p95, print exports one page  
**Constraints**: Offline-only, deterministic CLI JSON output, ARIA-compliant calendar grid, PDF export must preserve legend and weekend styling  
**Scale/Scope**: Single user up to 365 entries/year, two theme presets, zero backend calls

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Specification-First Delivery** – Ratified spec already in place. This plan plus
  forthcoming research/data-model/quickstart artifacts keep scope frozen before
  coding, so the gate passes.
- **Independent Story Boundaries** – Spec defines three stories (sheet view,
  navigation, print/themes) with CLI + Playwright validations per slice. Tasks in
  later phases keep these boundaries intact; gate passes.
- **Evidence-Backed Implementation** – Plan schedules failing Playwright suites
  (`us4-calendar-sheet-view`, `us4-page-turn`, `us4-print-theme`) and CLI contracts
  (`calendar --format sheet`, `--with-transition-log`, `--export pdf`) ahead of
  coding, satisfying the evidence gate.
- **Text-First Automation Interfaces** – All validations run through
  `./scripts/health-tracker-cli.sh` and Playwright via CLI. No GUI-only flows;
  gate passes.
- **Observability & Knowledge Continuity** – Plan mandates structured logs
  (`calendar-sheet-rendered`, `calendar-page-turn`, `calendar-theme-change`) and
  documents rationale + assumptions inside research/data-model. Gate passes.

## Project Structure

### Documentation (this feature)

```text
specs/001-calendar-refresh/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md        # created later by /speckit.tasks
```

### Source Code (repository root)

```text
app/
├── src/
│   ├── components/            # CalendarSheet, DayCell, MonthSwitcher, ThemeToggle
│   ├── pages/                 # Dashboard hosts sheet + presets
│   ├── state/                 # Zustand slices incl. calendar + theme
│   ├── storage/               # localStorage adapter + sheet snapshot IO
│   ├── cli/                   # record/calendar/storage/validate handlers
│   ├── lib/                   # logger, metrics, animation helpers
│   └── styles/                # theme tokens + sheet layout CSS
├── tests/
│   ├── contract/              # CLI sheet metadata + navigation logs
│   ├── integration/           # Playwright journeys for sheet, nav, print
│   └── unit/                  # Zustand reducers + CLI handlers
└── public/                    # screenshot + printable assets

scripts/
└── health-tracker-cli.sh      # Text-first automation entry point
```

**Structure Decision**: Continue with the single SPA so the calendar sheet, CLI
handlers, and tests reuse existing Vite tooling. Creating separate packages was
considered but rejected because the refresh only alters presentation and CLI
outputs; duplicating build pipelines would add unnecessary complexity.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| _None_ | – | – |
