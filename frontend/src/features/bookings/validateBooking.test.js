import { expect, test } from 'vitest';
import { validateBooking } from './validateBooking.js';

const BOOKING = {
  startTime: '10:00',
  endTime: '11:00',
  title: 'Sprint planning',
  organizerEmail: 'asha@example.com',
};

test('finds nothing wrong with a complete booking', () => {
  expect(validateBooking(BOOKING)).toEqual({});
});

test('refuses an end time that is not after the start time', () => {
  expect(validateBooking({ ...BOOKING, endTime: '10:00' })).toEqual({
    endTime: 'The end time must be after the start time.',
  });
});
