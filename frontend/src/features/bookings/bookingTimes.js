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

export const START_TIMES = ALL_TIMES.slice(0, -1);
export const END_TIMES = ALL_TIMES.slice(1);

export function isDayOver(firstBookableTime) {
  return firstBookableTime > START_TIMES.at(-1);
}

function formatTime(minutesFromMidnight) {
  const hours = Math.floor(minutesFromMidnight / MINUTES_PER_HOUR);
  const minutes = minutesFromMidnight % MINUTES_PER_HOUR;
  return `${padToTwoDigits(hours)}:${padToTwoDigits(minutes)}`;
}

function padToTwoDigits(number) {
  return String(number).padStart(2, '0');
}
