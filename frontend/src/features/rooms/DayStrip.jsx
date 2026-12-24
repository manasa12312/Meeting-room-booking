import { useRef, useState } from 'react';
import { SLOT_LABELS, SLOT_STATUS } from './slotStatus.js';
import { suggestTimes, toTimelineColumns } from './timeline.js';

/**
 * A day from left to right. Pointing at a free slot shows the hour it would book, and
 * clicking picks it. Slots have no id, but no two slots in a day start at the same time.
 */
export default function DayStrip({ label, slots, pickedTimes, onPickTimes }) {
  const [pointedTimes, setPointedTimes] = useState(null);
  const listRef = useRef(null);

  function findTimesAt(slot, event) {
    // On a phone the slots can be a plain list, where the position of a tap says nothing.
    const isStrip = getComputedStyle(listRef.current).display === 'grid';
    const isKeyboard = event.detail === 0 && event.type === 'click';
    if (!isStrip || isKeyboard) return suggestTimes(slot, 0);

    const { left, width } = event.currentTarget.getBoundingClientRect();
    return suggestTimes(slot, (event.clientX - left) / width);
  }

  const markedTimes = pointedTimes ?? pickedTimes;

  return (
    <div className="day-strip">
      {markedTimes?.startTime &&
        markedTimes.endTime > markedTimes.startTime && (
          <div className="marked-times" aria-hidden="true">
            <span style={{ gridColumn: toTimelineColumns(markedTimes, slots) }}>
              {markedTimes.startTime}
            </span>
          </div>
        )}
      <ul ref={listRef} className="time-slots" aria-label={label}>
        {slots.map((slot) => (
          <li
            key={slot.startTime}
            className={`time-slot time-slot-${slot.status.toLowerCase()}`}
            style={{ '--columns': toTimelineColumns(slot, slots) }}
            title={slot.title ?? undefined}
          >
            {slot.status === SLOT_STATUS.FREE ? (
              <button
                type="button"
                onPointerMove={(event) =>
                  setPointedTimes(findTimesAt(slot, event))
                }
                onPointerLeave={() => setPointedTimes(null)}
                onClick={(event) => onPickTimes(findTimesAt(slot, event))}
              >
                <SlotText slot={slot} />
              </button>
            ) : (
              <SlotText slot={slot} />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SlotText({ slot }) {
  return (
    <>
      <strong className="slot-status">{SLOT_LABELS[slot.status]}</strong>
      <span className="slot-times">
        {slot.startTime} to {slot.endTime}
      </span>
      {slot.title && <span className="slot-title">{slot.title}</span>}
    </>
  );
}
