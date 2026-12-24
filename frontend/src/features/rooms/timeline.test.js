import { expect, test } from 'vitest';
import {
  createHourMarks,
  describeFreeTime,
  suggestTimes,
  toTimelineColumns,
} from './timeline.js';

const BOOKED = { startTime: '08:00', endTime: '09:15', status: 'BOOKED' };
const FREE = { startTime: '09:15', endTime: '12:15', status: 'FREE' };
const SLOTS = [BOOKED, FREE];

test('gives a slot one column for every 15 minutes', () => {
  expect(toTimelineColumns(BOOKED, SLOTS)).toBe('1 / 6');
  expect(toTimelineColumns(FREE, SLOTS)).toBe('6 / 18');
});

test('marks every hour from the start to the end of the day', () => {
  const tenOClock = { startTime: '09:15', endTime: '10:00' };

  expect(createHourMarks([BOOKED, tenOClock])).toEqual([
    { hour: '08:00', gridColumn: 1 },
    { hour: '09:00', gridColumn: 5 },
    { hour: '10:00', gridColumn: 9 },
  ]);
});

test('suggests one hour from where the user points', () => {
  expect(suggestTimes(FREE, 0)).toEqual({
    startTime: '09:15',
    endTime: '10:15',
  });
  expect(suggestTimes(FREE, 0.5)).toEqual({
    startTime: '10:45',
    endTime: '11:45',
  });
});

test('never suggests a time after the free slot ends', () => {
  expect(suggestTimes(FREE, 1)).toEqual({
    startTime: '12:00',
    endTime: '12:15',
  });
});

test('says in one line when a room is free', () => {
  expect(describeFreeTime([FREE])).toBe('Free all day');
  expect(describeFreeTime(SLOTS)).toBe('Next free 09:15 to 12:15');
  expect(describeFreeTime([BOOKED])).toBe('No free time');
});
