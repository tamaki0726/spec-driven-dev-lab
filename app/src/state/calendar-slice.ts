import { addDays, eachDayOfInterval, endOfMonth, endOfWeek, format, startOfMonth, startOfWeek } from 'date-fns';
import { useMemo } from 'react';

import type { HealthEntry } from './entries-store';
import { selectCalendar, selectEntries, useEntriesStore } from './entries-store';

export interface CalendarCell {
  date: string;
  label: string;
  isCurrentMonth: boolean;
  entry?: HealthEntry;
}

const iso = (date: Date) => format(date, 'yyyy-MM-dd');

function buildMatrix(year: number, month: number, entries: Record<string, HealthEntry>): CalendarCell[][] {
  const start = startOfWeek(startOfMonth(new Date(year, month - 1, 1)));
  const end = endOfWeek(endOfMonth(new Date(year, month - 1, 1)));
  const days = eachDayOfInterval({ start, end });
  const rows: CalendarCell[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    const slice = days.slice(i, i + 7);
    rows.push(
      slice.map((date) => {
        const id = iso(date);
        return {
          date: id,
          label: format(date, 'd日'),
          isCurrentMonth: date.getMonth() + 1 === month,
          entry: entries[id],
        };
      }),
    );
  }
  return rows;
}

export function useCalendarMatrix() {
  const calendar = useEntriesStore(selectCalendar);
  const entries = useEntriesStore(selectEntries);
  return useMemo(() => buildMatrix(calendar.year, calendar.month, entries), [calendar, entries]);
}

export function getNextMonth(year: number, month: number): { year: number; month: number } {
  const date = addDays(new Date(year, month - 1, 1), 31);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

export function getPreviousMonth(year: number, month: number): { year: number; month: number } {
  const date = addDays(new Date(year, month - 1, 1), -1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}
