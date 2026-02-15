import { describe, expect, it, beforeEach } from 'vitest';

import healthEntries from '../fixtures/health-entries.json';
import { calendarView } from '../../src/cli/calendar';
import { writeSnapshot } from '../../src/storage/local-storage-adapter';
import { createMemoryStorage } from '../mocks/memory-storage';

const storage = createMemoryStorage();

beforeEach(() => {
  storage.clear();
  writeSnapshot(
    {
      entries: Object.fromEntries(
        healthEntries.map((entry) => [entry.id, entry]),
      ),
      presets: [],
      logs: [],
    },
    storage,
  );
});

describe('CLI calendar contract', () => {
  it('returns entries for requested month', () => {
    const result = calendarView({ year: 2026, month: 2 }, { storage });
    expect(result.entries).toHaveLength(2);
  });

  it('enforces duration budget', () => {
    const result = calendarView({ year: 2026, month: 2 }, { storage });
    expect(result.durationMs).toBeLessThan(2000);
  });
});
