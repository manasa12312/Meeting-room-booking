import { SLOT_STATUS } from './slotStatus.js';

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_STEP = 15;
const SUGGESTED_MINUTES = 60;

/** The day is a CSS grid with one column for every 15 minutes. */
export function toTimelineColumns({ startTime, endTime }, slots) {
  const dayStart = slots[0].startTime;
  return `${toColumn(startTime, dayStart)} / ${toColumn(endTime, dayStart)}`;
}

/** The hours written above the day, each with the grid column where it starts. */
export function createHourMarks(slots) {
  if (slots.length === 0) return [];

  const dayStart = slots[0].startTime;
  const firstHour = toHour(dayStart);
  const lastHour = toHour(slots.at(-1).endTime);
  return Array.from({ length: lastHour - firstHour + 1 }, (_, hoursLater) => {
    const hour = toTime((firstHour + hoursLater) * MINUTES_PER_HOUR);
    return { hour, gridColumn: toColumn(hour, dayStart) };
  });
}

/**
 * Suggests one hour, starting where the user pointed in a free slot. `position` goes
 * from 0 at the start of the slot to 1 at its end. The user can still change both times.
 */
export function suggestTimes(slot, position) {
  const slotStart = toMinutes(slot.startTime);
  const slotEnd = toMinutes(slot.endTime);
  const stepCount = (slotEnd - slotStart) / MINUTES_PER_STEP;
  const step = Math.min(Math.floor(position * stepCount), stepCount - 1);
  const start = slotStart + Math.max(step, 0) * MINUTES_PER_STEP;
  return {
    startTime: toTime(start),
    endTime: toTime(Math.min(start + SUGGESTED_MINUTES, slotEnd)),
  };
}

/** One line that says when a room is free, for the room list. */
export function describeFreeTime(slots) {
  const firstFreeSlot = slots.find(({ status }) => status === SLOT_STATUS.FREE);
  if (!firstFreeSlot) return 'No free time';
  if (slots.length === 1) return 'Free all day';
  return `Next free ${firstFreeSlot.startTime} to ${firstFreeSlot.endTime}`;
}

function toColumn(time, dayStart) {
  return (toMinutes(time) - toMinutes(dayStart)) / MINUTES_PER_STEP + 1;
}

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * MINUTES_PER_HOUR + minutes;
}

function toHour(time) {
  return Number(time.split(':')[0]);
}

function toTime(minutesFromMidnight) {
  const hours = Math.floor(minutesFromMidnight / MINUTES_PER_HOUR);
  const minutes = minutesFromMidnight % MINUTES_PER_HOUR;
  return [hours, minutes]
    .map((number) => String(number).padStart(2, '0'))
    .join(':');
}
