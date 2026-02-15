import { describe, expect, it } from 'vitest';

import { runStorageDiff } from '../../../src/cli/storage';
import { writeSnapshot } from '../../../src/storage/local-storage-adapter';
import { createMemoryStorage } from '../../mocks/memory-storage';

describe('CLI storage handler', () => {
  it('returns empty diff when snapshot unchanged', () => {
    const storage = createMemoryStorage();
    writeSnapshot({ entries: {}, presets: [], logs: [] }, storage);
    const result = runStorageDiff({ storage });
    expect(result.differences).toHaveLength(0);
  });

  it('detects diff when reload loses data', () => {
    const storage = createMemoryStorage();
    writeSnapshot(
      {
        entries: { '2026-02-14': { id: '2026-02-14', recordedAt: '2026-02-14T00:00:00.000Z', mood: 'good', activityName: 'walk', activityCompleted: true } },
        presets: [],
        logs: [],
      },
      storage,
    );
    storage.removeItem('health-tracker/v1');
    const result = runStorageDiff({ storage });
    expect(result.differences.length).toBeGreaterThan(0);
  });
});
