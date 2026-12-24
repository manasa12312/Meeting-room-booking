import { expect, test } from 'vitest';
import { addDays, splitDate } from './formatDate.js';

test('moves to the next and previous day across a month and a year', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
});

test('splits a date into its day, weekday and month', () => {
  expect(splitDate('2026-12-28')).toEqual({
    day: 28,
    weekday: 'Monday',
    month: 'December 2026',
  });
});
