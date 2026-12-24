import { addDays } from './formatDate.js';

/** An empty date means today, because only the backend knows the office's date. */
const TODAY = '';

export default function DayPicker({ date, onDateChange }) {
  return (
    <div className="day-picker">
      <div className="field">
        <label htmlFor="date">Date</label>
        <input
          id="date"
          type="date"
          required
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
        />
      </div>
      <button
        type="button"
        className="button-quiet button-arrow"
        aria-label="Previous day"
        disabled={!date}
        onClick={() => onDateChange(addDays(date, -1))}
      >
        ←
      </button>
      <button
        type="button"
        className="button-quiet button-arrow"
        aria-label="Next day"
        disabled={!date}
        onClick={() => onDateChange(addDays(date, 1))}
      >
        →
      </button>
      <button
        type="button"
        className="button-quiet"
        onClick={() => onDateChange(TODAY)}
      >
        Today
      </button>
    </div>
  );
}
