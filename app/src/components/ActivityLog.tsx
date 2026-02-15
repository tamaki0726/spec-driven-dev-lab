import { selectLogs, useEntriesStore } from '../state/entries-store';

export function ActivityLog() {
  const logs = useEntriesStore(selectLogs);

  if (logs.length === 0) {
    return null;
  }

  return (
    <section aria-label="activity log">
      <h2>観測ログ</h2>
      <ul>
        {logs.map((log) => (
          <li key={log.id}>
            <code>{log.action}</code> – {JSON.stringify(log.payload)}
          </li>
        ))}
      </ul>
    </section>
  );
}
