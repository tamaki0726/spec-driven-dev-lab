# Data Model: Calendar Layout Refresh

## CalendarSheet

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| year | integer | 4-digit range (currentYear±1) | Derived from calendar state |
| month | integer | 1–12 | Drives date matrix generation |
| weekRows | integer | 5 or 6 | Indicates number of rendered grid rows |
| cells | DayCell[] | length = weekRows × 7 | Ordering strictly left→right, top→bottom |
| theme | ThemePreset.key | `wall` or `desk` | Controls styling + export metadata |
| legend | LegendEntry[] | Colors + labels used for print accessibility |

## DayCell

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| date | string (ISO `YYYY-MM-DD`) | Required | Unique identifier per cell |
| isCurrentMonth | boolean | Required | False for trailing/leading days |
| weekday | string | Locale-aware short label | Displayed in heading tooltips |
| entrySummary | { mood: Mood, activity: string, status: `empty`\|`partial`\|`full`, count: number } | Optional | Reflects aggregated entries per day |
| overflowCount | integer | ≥0, required when count > 3 | Displayed as "+N" marker |
| ariaLabel | string | Required | Used for assistive tech to describe the cell |

## ThemePreset

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| key | string | `wall` or `desk` | Primary key |
| name | string | Display label | Localized string |
| palette | object | Colors for weekdays/weekends, legend, bindings | Must meet WCAG AA contrast |
| ornaments | object | Describes binding style (rings, tear tabs) | Used only in UI/print |

## PageTurnEvent

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| fromMonth | string (`YYYY-MM`) | Required | Source month |
| toMonth | string (`YYYY-MM`) | Required | Target month |
| durationMs | integer | Must be <500 per spec | Logged for telemetry |
| cancelled | boolean | Optional | Marks aborted transitions |
| timestamp | ISO datetime | Required | For chronological tracing |

## PrintExportManifest

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| sheet | CalendarSheet | Required | Snapshot of rendered layout |
| pageCount | integer | Must equal 1 | Guard against multi-page overflow |
| theme | ThemePreset.key | Required | Mirrors user selection |
| legend | LegendEntry[] | Required | Provided for PDF diffing |
| generatedAt | ISO datetime | Required | Logged for CLI automation |

## Relationships & Transitions

1. `CalendarSheet` aggregates `DayCell` entities; the CLI export uses the same structure consumed by the React component to avoid divergence.
2. Theme changes mutate `ThemePreset.key` in state, triggering both UI restyle and CLI metadata updates; each change yields a `calendar-theme-change` log entry referencing before/after keys.
3. Navigation events append `PageTurnEvent` logs and rehydrate the `CalendarSheet` matrix; cancelled events still persist telemetry for diagnostics.
4. Print/export uses the current `CalendarSheet` plus `ThemePreset` to populate `PrintExportManifest`, ensuring CLI diffing catches mismatches before PDF generation.
