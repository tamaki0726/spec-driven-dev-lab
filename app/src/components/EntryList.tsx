import { useMemo } from 'react';

import { selectEntries, useEntriesStore } from '../state/entries-store';

export function EntryList() {
  const entries = useEntriesStore(selectEntries);
  const orderedEntries = useMemo(
    () =>
      Object.values(entries).sort((a, b) => (a.id < b.id ? 1 : -1)),
    [entries],
  );

  if (!orderedEntries.length) {
    return <p>まだエントリーがありません。</p>;
  }

  return (
    <section aria-live="polite">
      <h2>最新のエントリー</h2>
      <ul>
        {orderedEntries.map((entry) => (
          <li key={entry.id}>
            <strong>{entry.id}</strong> – {entry.mood}/{entry.activityName}
          </li>
        ))}
      </ul>
    </section>
  );
}
