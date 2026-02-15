import { logEvent } from '../lib/logger';
import type { HealthTrackerSnapshot } from '../storage/local-storage-adapter';
import { readSnapshot, writeSnapshot } from '../storage/local-storage-adapter';

export interface StorageDiffOptions {
  storage?: Storage;
}

export interface StorageDiffResult {
  differences: string[];
  snapshot: HealthTrackerSnapshot;
}

const resolveStorage = (storage?: Storage) => {
  if (storage) return storage;
  if (typeof window !== 'undefined') {
    return window.localStorage;
  }
  throw new Error('Storage handler requires a storage implementation');
};

const diffSnapshots = (a: HealthTrackerSnapshot, b: HealthTrackerSnapshot) => {
  const diffs: string[] = [];
  if (JSON.stringify(a.entries) !== JSON.stringify(b.entries)) {
    diffs.push('entries mismatch');
  }
  if (JSON.stringify(a.presets) !== JSON.stringify(b.presets)) {
    diffs.push('presets mismatch');
  }
  if (JSON.stringify(a.logs) !== JSON.stringify(b.logs)) {
    diffs.push('logs mismatch');
  }
  return diffs;
};

export function runStorageDiff(options: StorageDiffOptions = {}): StorageDiffResult {
  const storage = resolveStorage(options.storage);
  const before = readSnapshot(storage);
  writeSnapshot(before, storage);
  const after = readSnapshot(storage);
  const differences = diffSnapshots(before, after);
  logEvent('storage-verify', { differences: differences.length });
  return { differences, snapshot: after };
}
