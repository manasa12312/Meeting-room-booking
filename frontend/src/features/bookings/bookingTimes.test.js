import { expect, test } from 'vitest';
import {
  describeLength,
  getEndTimes,
  getStartTimes,
  suggestEndTime,
} from './bookingTimes.js';

const FREE_SLOTS = [
  { startTime: '08:00', endTime: '08:30' },
  { startTime: '10:00', endTime: '12:00' },
];

test('offers only start times inside a free slot', () => {
  expect(getStartTimes(FREE_SLOTS, '08:15')).toEqual([
    '08:15',
    '10:00',
    '10:15',
    '10:30',
    '10:45',
    '11:00',
    '11:15',
    '11:30',
    '11:45',
  ]);
});

test('offers end times up to the next booking', () => {
  expect(getEndTimes(FREE_SLOTS, '08:00')).toEqual(['08:15', '08:30']);
  expect(getEndTimes(FREE_SLOTS, '')).toEqual([]);
});

test('suggests one hour, or less when the next booking comes sooner', () => {
  expect(suggestEndTime(FREE_SLOTS, '10:00')).toBe('11:00');
  expect(suggestEndTime(FREE_SLOTS, '08:00')).toBe('08:30');
});

test('says how long a booking is', () => {
  expect(describeLength('10:00', '10:45')).toBe('45 min');
  expect(describeLength('10:00', '11:00')).toBe('1 h');
  expect(describeLength('10:00', '11:30')).toBe('1 h 30 min');
});
