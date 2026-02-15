import { logEvent } from '../lib/logger';
import { readSnapshot } from '../storage/local-storage-adapter';

export interface CalendarCommandInput {
  year: number;
  month: number;
}

export interface CalendarCommandResult {
  entries: Array<{ id: string; mood: string; activityName: string }>;
  durationMs: number;
}

export interface CalendarCommandOptions {
  storage?: Storage;
}

export function calendarView(
  input: CalendarCommandInput,
  options: CalendarCommandOptions = {},
): CalendarCommandResult {
  const storage = options.storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!storage) {
    throw new Error('calendarView requires a storage implementation');
  }
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const snapshot = readSnapshot(storage);
  const entries = Object.values(snapshot.entries)
    .filter((entry) => {
      const date = new Date(entry.id);
      return date.getFullYear() === input.year && date.getMonth() + 1 === input.month;
    })
    .sort((a, b) => (a.id < b.id ? -1 : 1))
    .map((entry) => ({
      id: entry.id,
      mood: entry.mood,
      activityName: entry.activityName,
    }));
  const durationMs = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start);
  logEvent('calendar-view', { year: input.year, month: input.month, count: entries.length, durationMs });
  return { entries, durationMs };
}
