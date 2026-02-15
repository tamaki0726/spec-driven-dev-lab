import type { ChangeEvent } from 'react';

import { getNextMonth, getPreviousMonth } from '../state/calendar-slice';
import { selectCalendar, useEntriesStore } from '../state/entries-store';

export function MonthSwitcher() {
  const calendar = useEntriesStore(selectCalendar);
  const setCalendar = useEntriesStore((state) => state.setCalendar);

  const handleMonthChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setCalendar({ month: Number(event.target.value) });
  };

  const handleYearChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCalendar({ year: Number(event.target.value) });
  };

  const handlePrev = () => {
    const prev = getPreviousMonth(calendar.year, calendar.month);
    setCalendar(prev);
  };

  const handleNext = () => {
    const next = getNextMonth(calendar.year, calendar.month);
    setCalendar(next);
  };

  return (
    <div>
      <label>
        年を入力
        <input type="number" value={calendar.year} onChange={handleYearChange} />
      </label>
      <label htmlFor="month-select">月を選択</label>
      <select id="month-select" value={calendar.month} onChange={handleMonthChange}>
        {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => (
          <option key={month} value={month}>
            {month}
          </option>
        ))}
      </select>
      <button type="button" onClick={handlePrev} aria-label="前の月">
        前の月
      </button>
      <button type="button" onClick={handleNext} aria-label="次の月">
        次の月
      </button>
    </div>
  );
}
