import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { BIRCH, CEDAR, MAPLE } from '../../test/sampleRooms.js';
import RoomsPage from './RoomsPage.jsx';
import { NO_FILTERS } from './filterRooms.js';

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function RoomsPageWithFilters() {
  const [filters, setFilters] = useState(NO_FILTERS);
  return (
    <MemoryRouter>
      <RoomsPage filters={filters} onFiltersChange={setFilters} />
    </MemoryRouter>
  );
}

async function renderLoadedPage() {
  fetchMock.mockResolvedValue(Response.json([BIRCH, CEDAR, MAPLE]));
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
    within(mapleCard)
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
  fetchMock.mockResolvedValueOnce(Response.json([MAPLE]));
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
