# Quickstart: PCブラウザ体調管理カレンダー

## Prerequisites

- Node.js 20.11+
- pnpm 8 (preferred) or npm 10+
- Chromium-based browser (Chrome/Edge 121+)
- Bash-compatible shell to run `./scripts/health-tracker-cli.sh`

## Install & Run

```bash
# Run from repo root to install workspace deps (app/ + scripts/)
pnpm install

# Launch the Vite dev server on http://localhost:5173
pnpm dev

# Build + preview the production bundle
pnpm build
pnpm preview
```

## CLI Validation Commands

All automated checks must run via the CLI to satisfy the constitution’s text-first
principle.

```bash
# Record a sample entry (also updates localStorage)
./scripts/health-tracker-cli.sh record --date $(date +%F) --mood good --activity walk --weight 61.2

# Export calendar JSON for January 2026 and diff with expected snapshot
./scripts/health-tracker-cli.sh calendar --year 2026 --month 1 | jq '.'

# Performance log: view `durationMs` in the CLI output; tests fail automatically if ≥2000

# Verify persistence survives reload simulation (non-zero exit when diff detected)
./scripts/health-tracker-cli.sh storage

# Validate activity preset availability for CLI users
./scripts/health-tracker-cli.sh validate --field activity --value "筋トレ"

# Direct TypeScript invocation without the Bash wrapper (useful in CI)
pnpm --filter app ts-node src/cli/run-cli.ts record --date $(date +%F) --mood neutral --activity yoga --completed true
```

## Screenshots

Add screenshots captured from the Vite preview build when sharing specs or demos.

```text
app/public/screenshot-dashboard.png   # Dashboard + calendar layout (placeholder asset committed)
```

## Testing

```bash
pnpm test         # Vitest unit/state tests
pnpm test:ui      # Playwright integration journey for each user story
pnpm lint         # ESLint + TypeScript checks ensure log calls & accessibility labels
pnpm test:perf    # Playwright scenarios asserting 10s entry + 2s calendar limits
```

## Manual Review Checklist

1. Launch the dev server and open the app at ≥1280px width.
2. Enter mood/activity/weight and submit via both button click and Enter key; verify calendar updates immediately.
3. Switch months using the dropdown and prev/next controls; confirm the grid rerenders within 2 seconds.
4. Toggle activity presets in the settings modal and ensure autocomplete reflects changes instantly.
5. Reload the page; confirm prior entries and presets hydrate without flicker.
