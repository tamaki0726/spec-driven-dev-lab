import { describe, expect, it } from 'vitest';

import { createMemoryStorage } from '../../mocks/memory-storage';
import {
  createHealthTrackerDocument,
  readSnapshot,
  validateSnapshot,
  writeSnapshot,
} from '../../../src/storage/local-storage-adapter';

describe('local storage adapter', () => {
  const storage = createMemoryStorage();

  it('persists snapshot with version metadata', () => {
    writeSnapshot(createHealthTrackerDocument().data, storage);
    const dump = storage._dump();
    expect(dump['health-tracker/v1']).toBeDefined();
    const parsed = JSON.parse(dump['health-tracker/v1']);
    expect(parsed.version).toBe(1);
  });

  it('falls back when schema is invalid', () => {
    storage.setItem(
      'health-tracker/v1',
      JSON.stringify({ version: 2, data: { entries: [], presets: [], logs: [] } }),
    );
    const snapshot = readSnapshot(storage);
    expect(snapshot.entries).toEqual({});
  });

  it('validates correct snapshots', () => {
    const doc = createHealthTrackerDocument();
    expect(validateSnapshot(doc)).toBe(true);
  });
});
