import { describe, expect, it, beforeEach } from 'vitest';

import { useEntriesStore } from '../../../src/state/entries-store';

describe('entries store', () => {
beforeEach(() => {
  useEntriesStore.setState({
    entries: {},
    presets: [],
    logs: [],
    calendar: useEntriesStore.getState().calendar,
  });
});

  it('creates entries via upsert', () => {
    const entry = {
      id: '2026-02-14',
      recordedAt: '2026-02-14T00:00:00.000Z',
      mood: 'good' as const,
      activityName: 'walk',
      activityCompleted: true,
    };
    useEntriesStore.getState().upsertEntry(entry);

    expect(useEntriesStore.getState().entries['2026-02-14']).toMatchObject(entry);
  });

  it('overwrites entries on duplicate date', () => {
    const base = {
      id: '2026-02-15',
      recordedAt: '2026-02-15T00:00:00.000Z',
      mood: 'neutral' as const,
      activityName: 'walk',
      activityCompleted: true,
    };
    useEntriesStore.getState().upsertEntry(base);
    useEntriesStore.getState().upsertEntry({ ...base, mood: 'bad' });

    expect(useEntriesStore.getState().entries['2026-02-15']?.mood).toBe('bad');
  });
});
