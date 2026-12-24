import LoadError from '../../shared/LoadError.jsx';
import { formatDate } from '../../shared/formatDate.js';
import { LOAD_STATUS } from '../../shared/useLoader.js';
import { SLOT_LABELS } from './slotStatus.js';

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
      {/* Slots have no id, but no two slots in a day start at the same time. */}
      <ul className="time-slots">
        {availability.slots.map((slot) => (
          <li
            key={slot.startTime}
            className={`time-slot time-slot-${slot.status.toLowerCase()}`}
          >
            <span className="slot-times">
              {slot.startTime} to {slot.endTime}
            </span>
            <span>
              {SLOT_LABELS[slot.status]}
              {slot.title && `: ${slot.title}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
