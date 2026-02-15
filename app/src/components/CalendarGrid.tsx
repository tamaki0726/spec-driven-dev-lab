import { addDays, format } from 'date-fns';
import { useEffect } from 'react';

import { updateMetrics } from '../lib/metrics';
import { selectCalendar, useEntriesStore } from '../state/entries-store';
import { useCalendarMatrix } from '../state/calendar-slice';

const iso = (date: Date) => format(date, 'yyyy-MM-dd');

const keyMap: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowUp: -7,
  ArrowDown: 7,
};

export function CalendarGrid() {
  const matrix = useCalendarMatrix();
  const calendar = useEntriesStore(selectCalendar);
  const setCalendar = useEntriesStore((state) => state.setCalendar);

  useEffect(() => {
    const start = performance.now();
    requestAnimationFrame(() => {
      updateMetrics({ calendarRenderDurationMs: Math.round(performance.now() - start) });
    });
  }, [matrix, calendar.year, calendar.month]);

  const handleKeyboardNav = (currentDate: string, key: string) => {
    const delta = keyMap[key];
    if (!delta) return;
    const target = addDays(new Date(currentDate), delta);
    setCalendar({
      selectedDate: iso(target),
      year: target.getFullYear(),
      month: target.getMonth() + 1,
    });
  };

  return (
    <section>
      <h2>カレンダー</h2>
      <div role="grid" aria-label="月間カレンダー">
        {matrix.map((week, index) => (
          <div role="row" key={index}>
            {week.map((cell) => (
              <div
                role="gridcell"
                key={cell.date}
                aria-selected={calendar.selectedDate === cell.date}
                data-current={cell.isCurrentMonth}
                data-has-entry={Boolean(cell.entry)}
              >
                <button
                  type="button"
                  onClick={() => setCalendar({ selectedDate: cell.date })}
                  onKeyDown={(event) => {
                    if (keyMap[event.key]) {
                      event.preventDefault();
                      handleKeyboardNav(cell.date, event.key);
                    }
                  }}
                >
                  <span>{cell.label}</span>
                  {cell.entry && <span>{cell.entry.mood}</span>}
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
