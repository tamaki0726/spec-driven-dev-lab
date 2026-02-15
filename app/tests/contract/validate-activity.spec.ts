import { beforeEach, describe, expect, it } from 'vitest';

import { validateActivity } from '../../src/cli/validate';
import { writeSnapshot } from '../../src/storage/local-storage-adapter';
import { createMemoryStorage } from '../mocks/memory-storage';

const storage = createMemoryStorage();

beforeEach(() => {
  storage.clear();
  writeSnapshot(
    {
      entries: {},
      presets: [
        { id: 'p-1', label: 'walk', isActive: true, order: 0 },
        { id: 'p-2', label: 'yoga', isActive: false, order: 1 },
      ],
      logs: [],
    },
    storage,
  );
});

describe('CLI validate activity', () => {
  it('passes when activity is active', () => {
    const result = validateActivity('walk', { storage });
    expect(result.valid).toBe(true);
  });

  it('fails for inactive preset', () => {
    const result = validateActivity('yoga', { storage });
    expect(result.valid).toBe(false);
  });
});
