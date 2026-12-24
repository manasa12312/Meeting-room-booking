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
