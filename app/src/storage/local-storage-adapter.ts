import type { ActivityPreset, HealthEntry } from '../state/entries-store';

export type ActivityLogEntry = {
  id: string;
  action:
    | 'create-entry'
    | 'update-entry'
    | 'validation-error'
    | 'calendar-switch'
    | 'preset-change';
  payload: Record<string, unknown>;
  createdAt: string;
};

export interface HealthTrackerSnapshot {
  entries: Record<string, HealthEntry>;
  presets: ActivityPreset[];
  logs: ActivityLogEntry[];
}

interface HealthTrackerDocument {
  version: number;
  data: HealthTrackerSnapshot;
}

const STORAGE_KEY = 'health-tracker/v1';

const getStorage = (storage?: Storage): Storage => {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  throw new Error('No storage implementation available');
};

function isHealthEntry(value: unknown): value is HealthEntry {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as HealthEntry;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.recordedAt === 'string' &&
    typeof candidate.mood === 'string' &&
    typeof candidate.activityName === 'string' &&
    typeof candidate.activityCompleted === 'boolean'
  );
}

function isActivityPreset(value: unknown): value is ActivityPreset {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as ActivityPreset;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.label === 'string' &&
    typeof candidate.isActive === 'boolean' &&
    typeof candidate.order === 'number'
  );
}

function isActivityLogEntry(value: unknown): value is ActivityLogEntry {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as ActivityLogEntry;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.action === 'string' &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.payload === 'object' &&
    candidate.payload !== null
  );
}

export function createHealthTrackerDocument(
  snapshot?: Partial<HealthTrackerSnapshot>,
): HealthTrackerDocument {
  return {
    version: 1,
    data: {
      entries: snapshot?.entries ?? {},
      presets: snapshot?.presets ?? [],
      logs: snapshot?.logs ?? [],
    },
  };
}

export function validateSnapshot(doc: HealthTrackerDocument): boolean {
  if (doc.version !== 1) return false;
  const { entries, presets, logs } = doc.data;
  return (
    entries !== null &&
    typeof entries === 'object' &&
    Object.values(entries).every(isHealthEntry) &&
    Array.isArray(presets) &&
    presets.every(isActivityPreset) &&
    Array.isArray(logs) &&
    logs.every(isActivityLogEntry)
  );
}

export function readSnapshot(storage?: Storage): HealthTrackerSnapshot {
  const target = getStorage(storage);
  const raw = target.getItem(STORAGE_KEY);
  if (!raw) {
    return createHealthTrackerDocument().data;
  }
  try {
    const parsed = JSON.parse(raw) as HealthTrackerDocument;
    if (validateSnapshot(parsed)) {
      return parsed.data;
    }
  } catch (error) {
    console.warn('Failed to parse health tracker storage', error);
  }
  return createHealthTrackerDocument().data;
}

export function writeSnapshot(snapshot: HealthTrackerSnapshot, storage?: Storage): void {
  const target = getStorage(storage);
  const doc = createHealthTrackerDocument(snapshot);
  target.setItem(STORAGE_KEY, JSON.stringify(doc));
}

export function clearSnapshot(storage?: Storage): void {
  const target = getStorage(storage);
  target.removeItem(STORAGE_KEY);
}

export function syncSnapshot(partial: Partial<HealthTrackerSnapshot>, storage?: Storage) {
  const snapshot = readSnapshot(storage);
  const next: HealthTrackerSnapshot = {
    entries: partial.entries ?? snapshot.entries,
    presets: partial.presets ?? snapshot.presets,
    logs: partial.logs ?? snapshot.logs,
  };
  writeSnapshot(next, storage);
  return next;
}
