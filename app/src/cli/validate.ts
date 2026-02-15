import { logEvent } from '../lib/logger';
import { readSnapshot } from '../storage/local-storage-adapter';

export interface ValidateOptions {
  storage?: Storage;
}

export interface ValidateResult {
  valid: boolean;
  reason?: string;
}

const resolveStorage = (storage?: Storage) => {
  if (storage) return storage;
  if (typeof window !== 'undefined') {
    return window.localStorage;
  }
  throw new Error('Validate requires a storage implementation');
};

export function validateActivity(value: string, options: ValidateOptions = {}): ValidateResult {
  const storage = resolveStorage(options.storage);
  const snapshot = readSnapshot(storage);
  const match = snapshot.presets.find((preset) => preset.label === value && preset.isActive);
  const result: ValidateResult = match ? { valid: true } : { valid: false, reason: 'preset-not-found' };
  logEvent('validate-activity', { value, valid: result.valid });
  return result;
}
