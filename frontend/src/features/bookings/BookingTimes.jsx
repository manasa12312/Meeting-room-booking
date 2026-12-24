import TimeSelect from './TimeSelect.jsx';
import {
  describeLength,
  getEndTimes,
  getStartTimes,
  suggestEndTime,
} from './bookingTimes.js';

/** Offers only times that are free, so most clashes cannot even be picked. */
export default function BookingTimes({
  freeSlots,
  firstBookableTime,
  startTime,
  endTime,
  fieldErrors,
  onChange,
}) {
  function handleStartChange(newStartTime) {
    const canKeepEnd = getEndTimes(freeSlots, newStartTime).includes(endTime);
    onChange({
      startTime: newStartTime,
      endTime: canKeepEnd
        ? endTime
        : (suggestEndTime(freeSlots, newStartTime) ?? ''),
    });
  }

  return (
    <div className="booking-times">
      <TimeSelect
        name="startTime"
        label="Start time"
        times={getStartTimes(freeSlots, firstBookableTime)}
        selectedTime={startTime}
        error={fieldErrors.startTime}
        onChange={handleStartChange}
      />
      <TimeSelect
        name="endTime"
        label="End time"
        times={getEndTimes(freeSlots, startTime)}
        selectedTime={endTime}
        describeTime={(time) => describeLength(startTime, time)}
        error={fieldErrors.endTime}
        onChange={(newEndTime) => onChange({ startTime, endTime: newEndTime })}
      />
    </div>
  );
}
