import { createHourMarks, toTimelineRows } from './timeline.js';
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
      <div className="timeline">
        {createHourMarks(availability.slots).map(({ hour, gridRow }) => (
          <span
            key={hour}
            className="timeline-hour"
            style={{ gridRow }}
            aria-hidden="true"
          >
            {hour}
          </span>
        ))}
        <ul className="time-slots">
          {availability.slots.map((slot) => (
            <li
              key={slot.startTime}
              className={`time-slot time-slot-${slot.status.toLowerCase()}`}
              style={{ gridRow: toTimelineRows(slot, availability.slots) }}
            >
              <strong>{SLOT_LABELS[slot.status]}</strong>
              <span>
                {slot.startTime} to {slot.endTime}
              </span>
              {slot.title && <span className="slot-title">{slot.title}</span>}
            </li>
          ))}
        </ul>
      </div>
      <p className="quiet">All times are office time.</p>
    </section>
  );
}

function formatDate(isoDate) {
  // Without a time, the browser would read the date as UTC and could show the day before.
  return new Date(`${isoDate}T00:00`).toLocaleDateString('en-GB', LONG_DATE);
}
