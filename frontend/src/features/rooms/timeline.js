const MINUTES_PER_HOUR = 60;
const MINUTES_PER_ROW = 15;

/** The timeline is a CSS grid with one row for every 15 minutes of the day shown. */
export function toTimelineRows(slot, slots) {
  const dayStart = slots[0].startTime;
  return `${toRow(slot.startTime, dayStart)} / ${toRow(slot.endTime, dayStart)}`;
}

/** The hours written beside the timeline, each with the grid row it belongs to. */
export function createHourMarks(slots) {
  if (slots.length === 0) return [];

  const dayStart = slots[0].startTime;
  const firstHour = toHour(dayStart);
  const lastHour = toHour(slots.at(-1).endTime);
  return Array.from({ length: lastHour - firstHour + 1 }, (_, hoursLater) => {
    const hour = `${String(firstHour + hoursLater).padStart(2, '0')}:00`;
    return { hour, gridRow: toRow(hour, dayStart) };
  });
}

function toRow(time, dayStart) {
  return (toMinutes(time) - toMinutes(dayStart)) / MINUTES_PER_ROW + 1;
}

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * MINUTES_PER_HOUR + minutes;
}

function toHour(time) {
  return Number(time.split(':')[0]);
}
