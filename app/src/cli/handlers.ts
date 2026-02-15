import type { HealthEntry } from '../state/entries-store';
import { logEvent } from '../lib/logger';
import { calendarView } from './calendar';
import { recordEntry } from './record';
import { runStorageDiff } from './storage';
import { validateActivity } from './validate';

export interface CliResult {
  success: boolean;
  message: string;
  payload?: Record<string, unknown>;
}

export type CliCommand = 'record' | 'calendar' | 'storage' | 'validate';

export interface CliContext {
  now?: () => Date;
}

const ok = (message: string, payload?: Record<string, unknown>): CliResult => ({
  success: true,
  message,
  payload,
});

export function handleRecordCommand(entry: Partial<HealthEntry>): CliResult {
  const result = recordEntry(entry as HealthEntry);
  return ok('record command executed', {
    mode: result.mode,
    entry: result.entry,
  });
}

export function handleCalendarCommand(params: { year: number; month: number }): CliResult {
  const result = calendarView(params);
  return ok('calendar command executed', result);
}

export function handleStorageCommand(): CliResult {
  const result = runStorageDiff();
  return ok('storage command executed', result);
}

export function handleValidateCommand(field: string, value: string): CliResult {
  if (field === 'activity') {
    const result = validateActivity(value);
    return ok('validate command executed', result as unknown as Record<string, unknown>);
  }
  logEvent('cli-validate', { field, value });
  return ok('validate command executed', { field, value, supported: false });
}
