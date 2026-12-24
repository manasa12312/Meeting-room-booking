// The backend checks the same hours and steps. These only fill the drop-downs.
const OPENING_HOUR = 8;
const CLOSING_HOUR = 20;
const STEP_MINUTES = 15;
const MINUTES_PER_HOUR = 60;

const stepsPerDay =
  ((CLOSING_HOUR - OPENING_HOUR) * MINUTES_PER_HOUR) / STEP_MINUTES;

/** Every time from 08:00 to 20:00, such as "08:15". */
const ALL_TIMES = Array.from({ length: stepsPerDay + 1 }, (_, step) =>
  formatTime(OPENING_HOUR * MINUTES_PER_HOUR + step * STEP_MINUTES),
);

export const OPENING_TIME = ALL_TIMES[0];
export const CLOSING_TIME = ALL_TIMES.at(-1);
const USUAL_MINUTES = 60;

/** Every time a booking can start: inside a free slot and not in the past. */
export function getStartTimes(freeSlots, firstBookableTime) {
  return ALL_TIMES.filter(
    (time) => time >= firstBookableTime && findSlotAt(time, freeSlots),
  );
}

/** Every time a booking can end: after its start and before the next booking. */
export function getEndTimes(freeSlots, startTime) {
  if (!startTime) return [];
  const latestEnd = findSlotAt(startTime, freeSlots)?.endTime ?? CLOSING_TIME;
  return ALL_TIMES.filter((time) => time > startTime && time <= latestEnd);
}

/** One hour after the start, or less when the next booking comes sooner. */
export function suggestEndTime(freeSlots, startTime) {
  return getEndTimes(freeSlots, startTime)
    .slice(0, USUAL_MINUTES / STEP_MINUTES)
    .at(-1);
}

/** Says how long a booking is, such as "1 h 30 min". */
export function describeLength(startTime, endTime) {
  const totalMinutes = toMinutes(endTime) - toMinutes(startTime);
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;
  return [hours > 0 && `${hours} h`, minutes > 0 && `${minutes} min`]
    .filter(Boolean)
    .join(' ');
}

function findSlotAt(time, slots) {
  return slots.find((slot) => slot.startTime <= time && time < slot.endTime);
}

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * MINUTES_PER_HOUR + minutes;
}

function formatTime(minutesFromMidnight) {
  const hours = Math.floor(minutesFromMidnight / MINUTES_PER_HOUR);
  const minutes = minutesFromMidnight % MINUTES_PER_HOUR;
  return `${padToTwoDigits(hours)}:${padToTwoDigits(minutes)}`;
}

function padToTwoDigits(number) {
  return String(number).padStart(2, '0');
}
