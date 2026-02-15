# Research: PCブラウザ体調管理カレンダー

## Decision 1 – Frontend stack
- **Decision**: Use TypeScript 5.3 with React 18 + Vite 5 to build the single-page UI.
- **Rationale**: React has abundant component patterns for form + calendar layouts, Vite offers fast HMR for iterative learning, and TypeScript preserves explicit data rules for weight/mood/activity validation.
- **Alternatives considered**: Vanilla JS (slower to scale validations), SvelteKit (lean but less familiar CLI scaffolding), Next.js (overkill for offline static site).

## Decision 2 – State management + form control
- **Decision**: Manage global entry data and presets through Zustand stores with Immer helpers, while using React Hook Form locally for validation wiring.
- **Rationale**: Zustand keeps the state machine tiny and testable without context boilerplate, enabling CLI-friendly selectors; Hook Form simplifies input masks and error reporting without heavyweight dependencies.
- **Alternatives considered**: Redux Toolkit (more ceremony for single-user state), Context-only approach (harder to test/time-travel), MobX (less alignment with immutable snapshots).

## Decision 3 – Persistence layer
- **Decision**: Persist entries, presets, and audit logs inside browser `localStorage` under the `health-tracker/v1` key with versioned JSON.
- **Rationale**: Requirements forbid networking, data volume is tiny, and `localStorage` enables synchronous hydration that meets the <500 ms reload target; versioning leaves room for schema migrations.
- **Alternatives considered**: IndexedDB (more complex async API with little benefit for ≤365 rows), File downloads (manual, error-prone), Service worker caches (unnecessary since assets are static).

## Decision 4 – Testing & automation surface
- **Decision**: Combine Vitest for pure functions/state reducers, Playwright for UI regressions, and a Bash CLI script (`./scripts/health-tracker-cli.sh`) that drives headless actions (record/calendar/storage) for contract checks.
- **Rationale**: This trio satisfies constitution Principle III (evidence) and Principle IV (text-first) while ensuring every story has failing tests prior to implementation; CLI script doubles as documentation for manual validation.
- **Alternatives considered**: Cypress (GUI-heavy and less friendly for CLI-only runs), Jest-only stack (insufficient for browser automation), manual QA (violates evidence requirements).

## Decision 5 – Calendar rendering strategy
- **Decision**: Render a custom grid component that uses date-fns to generate month metadata and overlays entry summaries within each cell.
- **Rationale**: Custom grid avoids licensing/size overhead of third-party calendars, ensures offline usage, and gives precise control over highlighting activity/mood color chips per spec.
- **Alternatives considered**: FullCalendar (heavy, expects remote data), browser `<table>` only layout (harder to meet responsive behavior), Canvas/SVG (unnecessary for simple text badges).
