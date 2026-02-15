import { logEvent } from '../lib/logger';
import type { ActivityLogEntry, HealthTrackerSnapshot } from '../storage/local-storage-adapter';
import { readSnapshot, writeSnapshot } from '../storage/local-storage-adapter';
import type { HealthEntry } from '../state/entries-store';

export type RecordMode = 'create' | 'update';

export interface RecordCommandInput extends Omit<HealthEntry, 'recordedAt'> {
  recordedAt?: string;
}

export interface RecordCommandOptions {
  storage?: Storage;
  now?: () => Date;
}

export interface RecordCommandResult {
  mode: RecordMode;
  entry: HealthEntry;
  snapshot: HealthTrackerSnapshot;
}

const nowIso = (now?: () => Date) => (now ? now().toISOString() : new Date().toISOString());

export function recordEntry(
  input: RecordCommandInput,
  options: RecordCommandOptions = {},
): RecordCommandResult {
  const storage = options.storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!storage) {
    throw new Error('recordEntry requires a storage implementation');
  }
  const snapshot = readSnapshot(storage);
  const existing = snapshot.entries[input.id];
  const mode: RecordMode = existing ? 'update' : 'create';
  const entry: HealthEntry = {
    ...existing,
    ...input,
    recordedAt: input.recordedAt ?? nowIso(options.now),
  };

  const logEntry: ActivityLogEntry = {
    id: `${entry.id}-${Date.now()}`,
    action: mode === 'create' ? 'create-entry' : 'update-entry',
    payload: {
      id: entry.id,
      mood: entry.mood,
      activityName: entry.activityName,
      activityCompleted: entry.activityCompleted,
    },
    createdAt: nowIso(options.now),
  };

  const nextSnapshot: HealthTrackerSnapshot = {
    ...snapshot,
    entries: {
      ...snapshot.entries,
      [entry.id]: entry,
    },
    logs: [...snapshot.logs, logEntry],
  };

  writeSnapshot(nextSnapshot, storage);
  logEvent(logEntry.action, logEntry.payload);

  return { mode, entry, snapshot: nextSnapshot };
}
