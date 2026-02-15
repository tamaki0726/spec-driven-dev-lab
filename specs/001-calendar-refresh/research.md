# Research: Calendar Layout Refresh

## Decision 1 – Sheet rendering approach
- **Decision**: Build the month sheet with CSS Grid + date-fns derived metadata, exported through the CLI as deterministic JSON (6 rows × 7 columns).
- **Rationale**: CSS Grid keeps all cells strictly aligned without manual absolute positioning, making it trivial to mimic physical calendar proportions and to enforce accessibility semantics (`role="grid"`). date-fns already ships in the app and provides the week-range utilities we need for leading/trailing days. Exporting the same matrix through the CLI guarantees automation parity with UI rendering.
- **Alternatives considered**: Canvas/SVG (would require duplicating rendering logic for CLI vs. UI and complicate accessibility); third-party calendar libraries (heavyweight, harder to control styling/print fidelity, and often assume networked events).

## Decision 2 – Navigation and animation strategy
- **Decision**: Use the View Transitions API (with a React-compatible polyfill) to animate page turns and capture `calendar-page-turn` duration metrics in the logger.
- **Rationale**: View Transitions keeps DOM diffing simple while producing a single-page-turn effect that feels physical. The API exposes transition lifecycle hooks so we can cancel mid-animation and log durations for the success criteria. Polyfill fallback ensures browsers lacking support still get an instant transition with logs recorded.
- **Alternatives considered**: CSS-only keyframe animations (harder to cancel mid-flight and to hook telemetry), third-party animation libraries (larger payload, conflicting with existing CSS modules), manual requestAnimationFrame loops (more code, less declarative).

## Decision 3 – Print/PDF export pipeline
- **Decision**: Reuse the existing CLI `calendar` command with a new `--export pdf` flag that serializes sheet metadata plus theme info to a deterministic JSON manifest; the SPA applies dedicated `@media print` CSS to honor wall/desk themes.
- **Rationale**: Keeping exports inside the CLI maintains the constitution’s text-first requirement and lets us diff metadata in CI before the browser generates the PDF. Applying print styles via CSS ensures the same React component drives both on-screen and printed results, reducing drift.
- **Alternatives considered**: Server-side PDF rendering (violates offline constraint), client-only print without CLI manifest (harder to automate tests), separate HTML templates per theme (duplicated maintenance).

## Decision 4 – Theme management
- **Decision**: Model themes as presets stored alongside calendar state in Zustand and persisted through the existing localStorage adapter.
- **Rationale**: Themes influence both UI colors and CLI exports; colocating the state keeps toggles in sync across entry form, sheet, and print flows. Zustand slices keep mutations testable via Vitest.
- **Alternatives considered**: CSS-only theme toggles (would not update CLI metadata or logs), storing theme outside application state (risk of divergence between CLI and UI).
