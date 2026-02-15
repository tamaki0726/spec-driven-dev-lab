import { beforeEach, describe, expect, it } from 'vitest';

import { useEntriesStore } from '../../../src/state/entries-store';

const resetStore = () => {
  useEntriesStore.setState({ presets: [] });
};

describe('preset slice', () => {
  beforeEach(() => {
    resetStore();
  });

  it('limits active presets to five entries', () => {
    const addPreset = useEntriesStore.getState().addPreset;
    for (let i = 0; i < 6; i += 1) {
      addPreset({ id: `p-${i}`, label: `preset-${i}`, isActive: true, order: i });
    }
    const active = useEntriesStore.getState().presets.filter((preset) => preset.isActive);
    expect(active.length).toBeLessThanOrEqual(5);
  });

  it('orders presets for autocomplete dataset', () => {
    const addPreset = useEntriesStore.getState().addPreset;
    addPreset({ id: 'p-2', label: 'b', isActive: true, order: 2 });
    addPreset({ id: 'p-1', label: 'a', isActive: true, order: 1 });
    const labels = useEntriesStore
      .getState()
      .presets.filter((preset) => preset.isActive)
      .map((preset) => preset.label);
    expect(labels).toEqual(['a', 'b']);
  });
});
