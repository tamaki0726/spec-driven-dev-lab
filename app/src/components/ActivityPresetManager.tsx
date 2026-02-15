import { FormEvent, useState } from 'react';

import { syncSnapshot } from '../storage/local-storage-adapter';
import { MAX_ACTIVE_PRESETS, selectPresets, useEntriesStore } from '../state/entries-store';

export function ActivityPresetManager() {
  const presets = useEntriesStore(selectPresets);
  const addPreset = useEntriesStore((state) => state.addPreset);
  const [label, setLabel] = useState('');
  const [isFormVisible, setIsFormVisible] = useState(false);
  const remainingSlots = MAX_ACTIVE_PRESETS - presets.filter((preset) => preset.isActive).length;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!label.trim()) return;
    addPreset({
      id: `preset-${Date.now()}`,
      label: label.trim(),
      isActive: true,
      order: presets.length,
    });
    syncSnapshot({ presets: useEntriesStore.getState().presets });
    setLabel('');
    setIsFormVisible(false);
  };

  return (
    <section>
      <h2>アクティビティプリセット</h2>
      <p>残り {remainingSlots} / {MAX_ACTIVE_PRESETS}</p>
      <button type="button" onClick={() => setIsFormVisible((state) => !state)}>
        プリセットを追加
      </button>
      {isFormVisible && (
        <form onSubmit={handleSubmit} aria-label="プリセット追加フォーム">
          <label htmlFor="preset-label">プリセット名</label>
          <input
            id="preset-label"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
          />
          <button type="submit" disabled={remainingSlots <= 0}>
            保存
          </button>
        </form>
      )}
      <ul>
        {presets.map((preset) => (
          <li key={preset.id}>
            {preset.label} {preset.isActive ? '' : '(非表示)'}
          </li>
        ))}
      </ul>
    </section>
  );
}
