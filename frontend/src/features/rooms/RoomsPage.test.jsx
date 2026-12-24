import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { BIRCH, CEDAR, MAPLE } from '../../test/sampleRooms.js';
import RoomsPage from './RoomsPage.jsx';
import { NO_FILTERS } from './matchesFilters.js';

const MONDAY = '2026-12-28';
const FREE_DAY = [
  { startTime: '08:00', endTime: '20:00', status: 'FREE', title: null },
];
const BOOKED_MORNING = [
  {
    startTime: '08:00',
    endTime: '12:00',
    status: 'BOOKED',
    title: 'Workshop',
  },
  { startTime: '12:00', endTime: '20:00', status: 'FREE', title: null },
];

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** Answers like the backend: the list of rooms, or the times of one room. */
function answerWith(rooms) {
  return async (url) => {
    const room = rooms.find(({ id }) => url.includes(`/rooms/${id}/`));
    if (!room) return Response.json(rooms);
    const [, date = MONDAY] = url.split('date=');
    const slots = room === MAPLE ? BOOKED_MORNING : FREE_DAY;
    return Response.json({ room, date, firstBookableTime: '08:00', slots });
  };
}

function PickedTime() {
  const { pathname, state } = useLocation();
  return (
    <p>
      {pathname} at {state?.startTime}
    </p>
  );
}

function RoomsPageWithFilters() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [pickedDate, setPickedDate] = useState('');
  return (
    <MemoryRouter>
      <Routes>
        <Route
          path="/"
          element={
            <RoomsPage
              filters={filters}
              onFiltersChange={setFilters}
              pickedDate={pickedDate}
              onDateChange={setPickedDate}
            />
          }
        />
        <Route path="/rooms/:roomId" element={<PickedTime />} />
      </Routes>
    </MemoryRouter>
  );
}

async function renderLoadedPage() {
  fetchMock.mockImplementation(answerWith([BIRCH, CEDAR, MAPLE]));
  render(<RoomsPageWithFilters />);
  await screen.findByText('Showing 3 of 3 rooms');
}

function shownRoomNames() {
  return screen
    .queryAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent);
}

test('shows the name, location, capacity and equipment of a room', async () => {
  await renderLoadedPage();

  const mapleCard = screen
    .getAllByRole('article')
    .find((card) => within(card).queryByRole('heading', { name: 'Maple' }));

  expect(mapleCard).toHaveTextContent('Floor 2, up to 8 people');
  expect(
    within(within(mapleCard).getByRole('list', { name: 'Equipment' }))
      .getAllByRole('listitem')
      .map((equipment) => equipment.textContent),
  ).toEqual(['Display', 'Whiteboard']);
});

test('shows a loading message while rooms load', () => {
  fetchMock.mockReturnValue(new Promise(() => {}));

  render(<RoomsPageWithFilters />);

  expect(screen.getByRole('status')).toHaveTextContent('Loading rooms...');
});

test('shows a message when there are no rooms', async () => {
  fetchMock.mockResolvedValue(Response.json([]));

  render(<RoomsPageWithFilters />);

  expect(await screen.findByText('There are no rooms yet.')).toBeVisible();
});

test('loads the rooms after trying again when the first load fails', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
  fetchMock.mockImplementation(answerWith([MAPLE]));
  render(<RoomsPageWithFilters />);

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'We couldn’t load the rooms.',
  );
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

  expect(await screen.findByRole('heading', { name: 'Maple' })).toBeVisible();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('searches and filters rooms as the user types and ticks', async () => {
  await renderLoadedPage();

  await userEvent.type(screen.getByLabelText('Name or location'), 'floor 1');
  expect(shownRoomNames()).toEqual(['Birch', 'Cedar']);

  await userEvent.type(screen.getByLabelText('Number of people'), '3');
  expect(shownRoomNames()).toEqual(['Cedar']);

  await userEvent.click(screen.getByLabelText('Whiteboard'));
  expect(shownRoomNames()).toEqual([]);
});

test('brings every room back when the filters are cleared', async () => {
  await renderLoadedPage();
  await userEvent.type(screen.getByLabelText('Name or location'), 'attic');

  expect(screen.getByText('No rooms match your filters.')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(shownRoomNames()).toEqual(['Birch', 'Cedar', 'Maple']);
  expect(screen.getByLabelText('Name or location')).toHaveValue('');
});

test('shows on one page when every room is free', async () => {
  await renderLoadedPage();

  expect(screen.getAllByText('Free all day')).toHaveLength(2);
  expect(screen.getByText('Next free 12:00 to 20:00')).toBeVisible();
  expect(screen.getByLabelText('Date')).toHaveValue(MONDAY);
});

test('moves every room to the next day', async () => {
  await renderLoadedPage();

  await userEvent.click(screen.getByRole('button', { name: 'Next day' }));

  expect(await screen.findByDisplayValue('2026-12-29')).toBeVisible();
  expect(fetchMock.mock.calls.at(-1)[0]).toBe(
    '/api/v1/rooms/1/availability?date=2026-12-29',
  );
});

test('opens the room with the free time that was picked', async () => {
  await renderLoadedPage();

  const mapleTimes = screen.getByRole('list', { name: 'Times for Maple' });
  await userEvent.click(within(mapleTimes).getByRole('button'));

  expect(screen.getByText('/rooms/1 at 12:00')).toBeVisible();
});
