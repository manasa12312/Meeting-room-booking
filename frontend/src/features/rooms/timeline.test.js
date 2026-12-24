import { expect, test } from 'vitest';
import { createHourMarks, toTimelineRows } from './timeline.js';

const SLOTS = [
  { startTime: '08:00', endTime: '09:15' },
  { startTime: '09:15', endTime: '10:00' },
];

test('gives a slot one row for every 15 minutes', () => {
  expect(toTimelineRows(SLOTS[0], SLOTS)).toBe('1 / 6');
  expect(toTimelineRows(SLOTS[1], SLOTS)).toBe('6 / 9');
});

test('marks every hour from the start to the end of the day', () => {
  expect(createHourMarks(SLOTS)).toEqual([
    { hour: '08:00', gridRow: 1 },
    { hour: '09:00', gridRow: 5 },
    { hour: '10:00', gridRow: 9 },
  ]);
});
