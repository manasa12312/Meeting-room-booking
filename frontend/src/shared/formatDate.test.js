import { expect, test } from 'vitest';
import { splitDate } from './formatDate.js';

test('splits a date into its day, weekday and month', () => {
  expect(splitDate('2026-12-28')).toEqual({
    day: 28,
    weekday: 'Monday',
    month: 'December 2026',
  });
});
