# Data Model: PCブラウザ体調管理カレンダー

## HealthEntry

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | string (ISO date `YYYY-MM-DD`) | Primary key, exactly one per day | Derived from date picker or CLI arg |
| recordedAt | ISO timestamp | Auto-set when submission occurs | Used for sorting audit log |
| weightKg | number | Optional, 0.0 < value < 500 | Rounded to one decimal when stored |
| mood | enum (`good`, `neutral`, `bad`) | Required | Drives calendar badge color |
| activityName | string | Required, must match active ActivityPreset | Stores user-selected habit |
| activityCompleted | boolean | Required | Derived from checkbox / CLI flag |

## ActivityPreset

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | uuid | Primary key | Generated when preset added |
| label | string | Required, 2–20 chars | Display name in autocomplete |
| isActive | boolean | Defaults true | Hidden presets remain in storage but excluded from selector |
| order | integer | 0–4 (max five presets) | Controls display ordering |

## CalendarViewState

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| year | number | Required, between currentYear-1 and currentYear+1 | Bound to year dropdown |
| month | number | Required, 1–12 | Updates grid when changed |
| selectedDate | string (ISO date) | Optional | Used for focus and keyboard nav |
| filter | enum (`all`, `with-activity`, `with-weight`) | Defaults `all` | Helps highlight entries |

## ActivityLogEntry

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | uuid | Primary key | Allows deduping logs |
| action | enum (`create-entry`, `update-entry`, `validation-error`, `calendar-switch`, `preset-change`) | Required | Mirrors CLI/text logs |
| payload | object | Required | Stores summary data (date, mood, etc.) |
| createdAt | ISO timestamp | Required | For chronological debug trail |

## Relationships & Lifecycle

- `HealthEntry.id` references the calendar cell for that date; re-submission replaces the prior record.
- `HealthEntry.activityName` must correspond to an active `ActivityPreset`; deactivating a preset does not retroactively edit stored entries.
- Deleting a preset is modeled by toggling `isActive=false`; entries keep historical text.
- `CalendarViewState` is hydrated on load from persisted values, defaulting to today if absent.
- Activity log entries are appended for every mutation or validation error to maintain observability for CLI tooling.

## Validation Rules & State Transitions

1. **Entry creation**: Validate form fields → persist to state → write to `localStorage` → append `ActivityLogEntry` → refresh calendar grid.
2. **Entry overwrite**: Same as creation but mark `action=update-entry` and replace existing `HealthEntry` keyed by date.
3. **Invalid submission**: Do not mutate `HealthEntry`; append `ActivityLogEntry` with `validation-error` and expose inline error.
4. **Preset management**: Add/Remove toggles `isActive` and reorders `ActivityPreset` list; updates propagate to autocomplete component.
5. **Calendar switch**: Mutating `CalendarViewState.year/month` recalculates the grid and logs `calendar-switch` with duration metadata for performance tracking.
