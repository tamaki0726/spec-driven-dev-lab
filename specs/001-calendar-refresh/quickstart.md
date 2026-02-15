# Quickstart: Calendar Layout Refresh

## Prerequisites

- Node.js 20.11+
- pnpm 8+
- Chromium-based browser (Chrome/Edge 121+) at 1280 px width or greater
- Bash-compatible shell to run `./scripts/health-tracker-cli.sh`

## Install & Run

```bash
pnpm install
pnpm dev          # launches Vite dev server at http://localhost:5173
pnpm build        # generates production bundle
pnpm preview      # serves built bundle on http://localhost:4173
```

## CLI & Test Commands

```bash
# Generate month sheet metadata for March 2026
./scripts/health-tracker-cli.sh calendar --year 2026 --month 3 --format sheet | jq '.'

# Emit navigation telemetry for April → May transition
./scripts/health-tracker-cli.sh calendar --year 2026 --month 4 --with-transition-log

# Export printable PDF metadata using the wall theme
./scripts/health-tracker-cli.sh calendar --year 2026 --month 5 --format sheet --theme wall --export pdf

# Run evidence suites
pnpm test                # Vitest reducers + CLI handlers
pnpm test:ui             # Playwright US4 sheet/nav/print journeys
pnpm test:perf           # Playwright navigation performance probes
pnpm lint                # ESLint + TypeScript checks (ARIA + logging rules)
```

## Manual Review Checklist

1. Open the dashboard at ≥1280 px width and confirm the sheet renders as a 7×6 grid with weekday headers, placeholder dots for empty days, and mood/activity chips for populated days.
2. Use prev/next buttons and keyboard shortcuts (`Shift+PageUp/PageDown`) to verify page-turn animations stay <0.5 s and focus remains inside the grid.
3. Toggle wall vs. desk theme and ensure bindings, colors, and legend text update consistently; reload the page to confirm the preference persists.
4. Initiate a print preview in the browser and confirm the PDF-friendly layout stays on a single page with legend + weekend shading intact.
5. Run the CLI export commands above and compare JSON output against expected snapshots to guarantee automation parity with the UI.
