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

/** Splits a date for the large day number, such as 28 with "Monday, December 2026". */
export function splitDate(isoDate) {
  const date = new Date(`${isoDate}T00:00`);
  return {
    day: date.getDate(),
    weekday: date.toLocaleDateString('en-GB', { weekday: 'long' }),
    month: date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
  };
}
