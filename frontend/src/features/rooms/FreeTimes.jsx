import { SLOT_STATUS } from './slotStatus.js';

/** Says in words when a room is free, so nobody has to read a chart. */
export default function FreeTimes({ slots }) {
  const freeSlots = slots.filter(({ status }) => status === SLOT_STATUS.FREE);

  if (freeSlots.length === 0) {
    return <p className="quiet">No free times on this day</p>;
  }

  if (freeSlots.length === slots.length) {
    return <p className="free-label">Free all day</p>;
  }

  return (
    <div>
      <p className="free-label">Free</p>
      <ul className="free-times">
        {freeSlots.map(({ startTime, endTime }) => (
          <li key={startTime}>
            {startTime} to {endTime}
          </li>
        ))}
      </ul>
    </div>
  );
}
