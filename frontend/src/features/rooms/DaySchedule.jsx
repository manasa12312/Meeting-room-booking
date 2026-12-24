import LoadError from '../../shared/LoadError.jsx';
import { LOAD_STATUS } from '../../shared/useLoader.js';

const SLOT_STATUS = { FREE: 'FREE', BOOKED: 'BOOKED', PASSED: 'PASSED' };

const SLOT_LABELS = {
  [SLOT_STATUS.FREE]: 'Free',
  [SLOT_STATUS.BOOKED]: 'Booked',
  [SLOT_STATUS.PASSED]: 'Already passed',
};

const LONG_DATE = {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
};

/** Slots have no id, but no two slots in a day start at the same time. */
export default function DaySchedule({ availability, loadStatus, onRetry }) {
  if (loadStatus === LOAD_STATUS.LOADING) {
    return <p role="status">Loading times...</p>;
  }

  if (loadStatus === LOAD_STATUS.FAILED) {
    return (
      <LoadError message="We couldn’t load the times." onRetry={onRetry} />
    );
  }

  return (
    <section aria-labelledby="schedule-heading">
      <h3 id="schedule-heading">{formatDate(availability.date)}</h3>
      <ul className="time-slots">
        {availability.slots.map((slot) => (
          <li
            key={slot.startTime}
            className={`time-slot time-slot-${slot.status.toLowerCase()}`}
          >
            <span>
              {slot.startTime} to {slot.endTime}
            </span>
            <strong>{SLOT_LABELS[slot.status]}</strong>
            {slot.title && <span>{slot.title}</span>}
          </li>
        ))}
      </ul>
      <p>All times are office time.</p>
    </section>
  );
}

function formatDate(isoDate) {
  // Without a time, the browser would read the date as UTC and could show the day before.
  return new Date(`${isoDate}T00:00`).toLocaleDateString('en-GB', LONG_DATE);
}
