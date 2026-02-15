import { beforeEach, describe, expect, it, vi } from 'vitest';

import { recordEntry } from '../../../src/cli/record';
import { createMemoryStorage } from '../../mocks/memory-storage';

const storage = createMemoryStorage();

describe('CLI record handler', () => {
  beforeEach(() => {
    storage.clear();
  });

  it('emits structured log events for create', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const result = recordEntry(
      {
        id: '2026-02-14',
        recordedAt: '2026-02-14T00:00:00.000Z',
        mood: 'good',
        activityName: 'walk',
        activityCompleted: true,
      },
      { storage },
    );

    expect(result.mode).toBe('create');
    const payload = JSON.parse(spy.mock.calls[0][0]);
    expect(payload.action).toBe('create-entry');
    spy.mockRestore();
  });

  it('emits update log when entry exists', () => {
    recordEntry(
      {
        id: '2026-02-14',
        recordedAt: '2026-02-14T00:00:00.000Z',
        mood: 'good',
        activityName: 'walk',
        activityCompleted: true,
      },
      { storage },
    );

    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const result = recordEntry(
      {
        id: '2026-02-14',
        recordedAt: '2026-02-15T00:00:00.000Z',
        mood: 'bad',
        activityName: 'walk',
        activityCompleted: false,
      },
      { storage },
    );

    expect(result.mode).toBe('update');
    const payload = JSON.parse(spy.mock.calls[0][0]);
    expect(payload.action).toBe('update-entry');
    spy.mockRestore();
  });
});
