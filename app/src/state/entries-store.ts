import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import type { ActivityLogEntry, HealthTrackerSnapshot } from '../storage/local-storage-adapter';

export type Mood = 'good' | 'neutral' | 'bad';

export interface HealthEntry {
  id: string;
  recordedAt: string;
  weightKg?: number;
  mood: Mood;
  activityName: string;
  activityCompleted: boolean;
}

export interface ActivityPreset {
  id: string;
  label: string;
  isActive: boolean;
  order: number;
}

export interface CalendarViewState {
  year: number;
  month: number;
  selectedDate?: string;
  filter: 'all' | 'with-activity' | 'with-weight';
}

interface EntriesSlice {
  entries: Record<string, HealthEntry>;
  upsertEntry: (entry: HealthEntry) => void;
  removeEntry: (dateId: string) => void;
}

interface PresetsSlice {
  presets: ActivityPreset[];
  addPreset: (preset: ActivityPreset) => void;
  updatePreset: (presetId: string, data: Partial<ActivityPreset>) => void;
}

interface CalendarSlice {
  calendar: CalendarViewState;
  setCalendar: (partial: Partial<CalendarViewState>) => void;
}

interface LogSlice {
  logs: ActivityLogEntry[];
  appendLog: (log: ActivityLogEntry) => void;
}

interface SnapshotSlice {
  hydrate: (snapshot: HealthTrackerSnapshot) => void;
  toSnapshot: () => HealthTrackerSnapshot;
}

export type EntriesStore = EntriesSlice & PresetsSlice & CalendarSlice & LogSlice & SnapshotSlice;

const today = new Date();
export const MAX_ACTIVE_PRESETS = 5;
const defaultCalendarState: CalendarViewState = {
  year: today.getFullYear(),
  month: today.getMonth() + 1,
  selectedDate: today.toISOString().slice(0, 10),
  filter: 'all',
};

export const useEntriesStore = create<EntriesStore>()(
  immer((set, get) => ({
    entries: {},
    presets: [],
    logs: [],
    calendar: defaultCalendarState,
    upsertEntry: (entry) =>
      set((state) => {
        state.entries[entry.id] = entry;
      }),
    removeEntry: (dateId) =>
      set((state) => {
        delete state.entries[dateId];
      }),
    addPreset: (preset) =>
      set((state) => {
        const activeCount = state.presets.filter((item) => item.isActive).length;
        if (preset.isActive && activeCount >= MAX_ACTIVE_PRESETS) {
          return;
        }
        state.presets.push(preset);
        state.presets.sort((a, b) => a.order - b.order);
      }),
    updatePreset: (presetId, data) =>
      set((state) => {
        const preset = state.presets.find((p) => p.id === presetId);
        if (preset) {
          Object.assign(preset, data);
        }
      }),
    setCalendar: (partial) =>
      set((state) => {
        state.calendar = { ...state.calendar, ...partial };
      }),
    appendLog: (log) =>
      set((state) => {
        state.logs.push(log);
      }),
    hydrate: (snapshot) =>
      set(() => ({
        entries: snapshot.entries,
        presets: snapshot.presets,
        logs: snapshot.logs,
      })),
    toSnapshot: () => ({
      entries: get().entries,
      presets: get().presets,
      logs: get().logs,
    }),
  })),
);

export const selectEntries = (state: EntriesStore) => state.entries;
export const selectPresets = (state: EntriesStore) => state.presets;
export const selectCalendar = (state: EntriesStore) => state.calendar;
export const selectLogs = (state: EntriesStore) => state.logs;
