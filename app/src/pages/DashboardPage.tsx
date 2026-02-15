import { useEffect } from 'react';

import { ActivityLog } from '../components/ActivityLog';
import { ActivityPresetManager } from '../components/ActivityPresetManager';
import { CalendarGrid } from '../components/CalendarGrid';
import { EntryList } from '../components/EntryList';
import { HealthEntryForm } from '../components/HealthEntryForm';
import { MonthSwitcher } from '../components/MonthSwitcher';
import { readSnapshot } from '../storage/local-storage-adapter';
import { useEntriesStore } from '../state/entries-store';

export function DashboardPage() {
  const hydrate = useEntriesStore((state) => state.hydrate);

  useEffect(() => {
    try {
      const snapshot = readSnapshot();
      hydrate(snapshot);
    } catch (error) {
      console.error('Failed to hydrate state', error);
    }
  }, [hydrate]);

  return (
    <main>
      <h1>PCブラウザ体調管理カレンダー</h1>
      <HealthEntryForm />
      <ActivityPresetManager />
      <MonthSwitcher />
      <CalendarGrid />
      <EntryList />
      <ActivityLog />
    </main>
  );
}
