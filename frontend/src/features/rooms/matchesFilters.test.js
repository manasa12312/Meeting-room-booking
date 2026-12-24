import { expect, test } from 'vitest';
import { BIRCH, CEDAR, MAPLE } from '../../test/sampleRooms.js';
import { NO_FILTERS, matchesFilters } from './matchesFilters.js';

const ROOMS = [BIRCH, CEDAR, MAPLE];

function roomsMatching(filters) {
  return ROOMS.filter((room) =>
    matchesFilters(room, { ...NO_FILTERS, ...filters }),
  );
}

test('keeps every room when no filter is set', () => {
  expect(roomsMatching({})).toEqual(ROOMS);
});

test('finds a room by part of its name, ignoring capital letters', () => {
  expect(roomsMatching({ searchText: ' MAP ' })).toEqual([MAPLE]);
});

test('finds rooms by location', () => {
  expect(roomsMatching({ searchText: 'floor 1' })).toEqual([BIRCH, CEDAR]);
});

test('keeps rooms bigger than the group', () => {
  expect(roomsMatching({ minCapacity: '6' })).toEqual([MAPLE]);
});

test('keeps rooms that fit the group exactly', () => {
  expect(roomsMatching({ minCapacity: '4' })).toEqual([CEDAR, MAPLE]);
});

test('keeps only rooms with all the equipment picked', () => {
  const requiredEquipment = ['hasDisplay', 'hasWhiteboard'];

  expect(roomsMatching({ requiredEquipment })).toEqual([MAPLE]);
});

test('applies every filter together', () => {
  const filters = { searchText: 'floor 1', requiredEquipment: ['hasDisplay'] };

  expect(roomsMatching(filters)).toEqual([CEDAR]);
});
