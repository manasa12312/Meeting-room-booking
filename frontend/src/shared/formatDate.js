const LONG_DATE = {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
};

export function formatDate(isoDate) {
  // Without a time, the browser would read the date as UTC and could show the day before.
  return new Date(`${isoDate}T00:00`).toLocaleDateString('en-GB', LONG_DATE);
}

/** Counts in UTC, so a change to or from summer time can never skip a day. */
export function addDays(isoDate, dayCount) {
  const date = new Date(`${isoDate}T00:00Z`);
  date.setUTCDate(date.getUTCDate() + dayCount);
  return date.toISOString().slice(0, 'YYYY-MM-DD'.length);
}

/** Splits a date for the large day number, such as 28 with "Monday, December 2026". */
export function splitDate(isoDate) {
  const date = new Date(`${isoDate}T00:00`);
  return {
    day: date.getDate(),
    weekday: date.toLocaleDateString('en-GB', { weekday: 'long' }),
    month: date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
  };
}
