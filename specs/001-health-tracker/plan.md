# Implementation Plan: PCブラウザ体調管理カレンダー

**Branch**: `001-health-tracker` | **Date**: 2026-02-15 | **Spec**: `/specs/001-health-tracker/spec.md`
**Input**: Feature specification from `/specs/001-health-tracker/spec.md`

## Summary

Single-screen desktop web application that lets a solo user capture daily
health stats (date, weight, mood, planned activity) and review them via a monthly
calendar. The solution ships as a TypeScript + React SPA bundled with Vite,
persists entries/presets in browser `localStorage`, and provides a CLI script
plus Vitest + Playwright coverage to uphold the lab’s text-first and
evidence-backed governance rules.

## Technical Context

**Language/Version**: TypeScript 5.3 + React 18  
**Primary Dependencies**: Vite 5 bundler, Zustand for global state, date-fns for calendar math  
**Storage**: Browser `localStorage` namespace `health-tracker/v1` with JSON payloads  
**Testing**: Vitest (unit/state), Playwright (integration/UI), `./scripts/health-tracker-cli.sh` (contract harness)  
**Target Platform**: Desktop Chromium (Chrome/Edge 121+) at ≥1280px wide  
**Project Type**: Single SPA served as static assets via Vite build  
**Performance Goals**: Entry submission to rendered calendar update <200ms (Playwright performance marks); month switch <2s (CLI duration logs + screenshot diff); reload hydration <500ms for 12 months of data  
**Constraints**: Offline-only, zero network requests, structured stdout logging for CLI automation (schema: timestamp/level/action/durationMs/payload), layout keeps form + calendar side-by-side at 1280px, CLI surface must expose `record`, `calendar`, `storage`, and `validate` modes  
**Scale/Scope**: Single user, ≤365 entries/year, ≤5 activity presets; emphasis on clarity for the specification→plan→tasks learning flow

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Specification-First Delivery** – PASS. Spec v1.0.0 plus this plan, research,
  data model, quickstart, and contracts maintain a traceable artifact chain.
- **Independent Story Boundaries** – PASS. Input capture, calendar review, and
  persistence/validation stories remain isolated for planning/testing.
- **Evidence-Backed Implementation** – PASS. Vitest + Playwright suites and the
  CLI harness are mandated to fail before code changes merge.
- **Text-First Automation Interfaces** – PASS. `./scripts/health-tracker-cli.sh`
  exposes record/calendar/storage modes used in CI and manual reviews.
- **Observability & Knowledge Continuity** – PASS. Structured stdout logging,
  quickstart instructions, and research rationale prevent context loss.

*Post-Design Check:* PASS – data-model, OpenAPI contract, and quickstart stay
aligned with the spec.

## Project Structure

### Documentation (this feature)

```text
specs/001-health-tracker/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── health-tracker.openapi.yaml
└── tasks.md   # generated later by /speckit.tasks
```

### Source Code (repository root)

```text
app/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   ├── state/
│   ├── storage/
│   ├── styles/
│   └── cli/
├── tests/
│   ├── contract/
│   ├── integration/
│   └── unit/
└── public/

scripts/
└── health-tracker-cli.sh
```

**Structure Decision**: Single SPA inside `app/` keeps UI + CLI harness in one
deployable artifact, while the colocated `app/tests/` folders fulfill the
constitution’s evidence and independence gates. `scripts/` centralizes
automation entry points.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| _None_ | – | – |
