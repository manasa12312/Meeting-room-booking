import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { MAPLE } from '../../test/sampleRooms.js';
import RoomPage from './RoomPage.jsx';

const MONDAY = {
  room: MAPLE,
  date: '2026-12-28',
  firstBookableTime: '09:00',
  slots: [
    { startTime: '08:00', endTime: '09:00', status: 'PASSED', title: null },
    { startTime: '09:00', endTime: '10:00', status: 'FREE', title: null },
    {
      startTime: '10:00',
      endTime: '11:00',
      status: 'BOOKED',
      title: 'Sprint planning',
    },
    { startTime: '11:00', endTime: '20:00', status: 'FREE', title: null },
  ],
};

const TUESDAY = {
  room: MAPLE,
  date: '2026-12-29',
  firstBookableTime: '08:00',
  slots: [
    { startTime: '08:00', endTime: '20:00', status: 'FREE', title: null },
  ],
};

// Some browsers and Node versions put a comma after the weekday.
const MONDAY_HEADING = /^Monday,? 28 December 2026$/;
const TUESDAY_HEADING = /^Tuesday,? 29 December 2026$/;

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function RoomPageWithDate() {
  const [pickedDate, setPickedDate] = useState('');
  return (
    <MemoryRouter initialEntries={['/rooms/1']}>
      <Routes>
        <Route
          path="/rooms/:roomId"
          element={
            <RoomPage
              pickedDate={pickedDate}
              onDateChange={setPickedDate}
              organizerEmail=""
              onOrganizerEmailChange={() => {}}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

function shownSlots() {
  return screen.getAllByRole('listitem').map((slot) => slot.textContent);
}

test('shows which times are free, booked and already passed', async () => {
  fetchMock.mockResolvedValue(Response.json(MONDAY));

  render(<RoomPageWithDate />);

  expect(
    await screen.findByRole('heading', { name: MONDAY_HEADING }),
  ).toBeVisible();
  expect(shownSlots()).toEqual([
    '08:00 to 09:00Already passed',
    '09:00 to 10:00Free',
    '10:00 to 11:00Booked: Sprint planning',
    '11:00 to 20:00Free',
  ]);
});

test('opens on the office’s today, as told by the backend', async () => {
  fetchMock.mockResolvedValue(Response.json(MONDAY));

  render(<RoomPageWithDate />);
  await screen.findByRole('heading', { name: 'Book Maple' });

  expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/rooms/1/availability');
  expect(screen.getByLabelText('Date')).toHaveValue('2026-12-28');
});

test('shows a floor plan of the room next to the booking form', async () => {
  fetchMock.mockResolvedValue(Response.json(MONDAY));

  render(<RoomPageWithDate />);

  expect(
    await screen.findByRole('img', { name: 'Floor plan of Maple' }),
  ).toBeVisible();
  expect(screen.getByRole('button', { name: 'Book room' })).toBeVisible();
});

test('shows the times for another date when one is picked', async () => {
  fetchMock.mockResolvedValueOnce(Response.json(MONDAY));
  fetchMock.mockResolvedValueOnce(Response.json(TUESDAY));
  render(<RoomPageWithDate />);
  await screen.findByRole('heading', { name: MONDAY_HEADING });

  await userEvent.type(screen.getByLabelText('Date'), TUESDAY.date, {
    initialSelectionStart: 0,
    initialSelectionEnd: MONDAY.date.length,
  });

  expect(
    await screen.findByRole('heading', { name: TUESDAY_HEADING }),
  ).toBeVisible();
  expect(shownSlots()).toEqual(['08:00 to 20:00Free']);
  expect(fetchMock.mock.calls[1][0]).toBe(
    '/api/v1/rooms/1/availability?date=2026-12-29',
  );
});

test('shows a loading message while the times load', () => {
  fetchMock.mockReturnValue(new Promise(() => {}));

  render(<RoomPageWithDate />);

  expect(screen.getByRole('status')).toHaveTextContent('Loading times...');
});

test('loads the times after trying again when the first load fails', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
  fetchMock.mockResolvedValueOnce(Response.json(TUESDAY));
  render(<RoomPageWithDate />);

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'We couldn’t load the times.',
  );
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

  expect(
    await screen.findByRole('heading', { name: TUESDAY_HEADING }),
  ).toBeVisible();
});

test('says so when the room does not exist', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  fetchMock.mockResolvedValue(new Response(null, { status: 404 }));

  render(<RoomPageWithDate />);

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'We couldn’t find that room.',
  );
  expect(screen.getByRole('link', { name: 'Back to rooms' })).toBeVisible();
});

test('shows the new times after someone else took the slot first', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const takenTuesday = {
    ...TUESDAY,
    slots: [
      { startTime: '08:00', endTime: '10:00', status: 'FREE', title: null },
      {
        startTime: '10:00',
        endTime: '11:00',
        status: 'BOOKED',
        title: 'Team lunch',
      },
      { startTime: '11:00', endTime: '20:00', status: 'FREE', title: null },
    ],
  };
  fetchMock.mockResolvedValueOnce(Response.json(TUESDAY));
  fetchMock.mockResolvedValueOnce(
    Response.json(
      { code: 'BOOKING_CONFLICT', message: 'This room is already booked.' },
      { status: 409 },
    ),
  );
  fetchMock.mockResolvedValueOnce(Response.json(takenTuesday));
  render(<RoomPageWithDate />);

  await userEvent.selectOptions(
    await screen.findByLabelText('Start time'),
    '10:00',
  );
  await userEvent.selectOptions(screen.getByLabelText('End time'), '11:00');
  await userEvent.type(screen.getByLabelText('Title'), 'Design review');
  await userEvent.type(screen.getByLabelText('Your email'), 'asha@example.com');
  await userEvent.click(screen.getByRole('button', { name: 'Book room' }));

  expect(await screen.findByText('Booked: Team lunch')).toBeVisible();
  expect(screen.getByRole('alert')).toHaveTextContent(
    'This room is already booked.',
  );
  expect(screen.getByLabelText('Title')).toHaveValue('Design review');
});

test('offers only the times that can still be booked today', async () => {
  fetchMock.mockResolvedValueOnce(
    Response.json({ ...TUESDAY, firstBookableTime: '19:30' }),
  );
  render(<RoomPageWithDate />);

  const startTime = await screen.findByLabelText('Start time');
  expect(startTime).toHaveTextContent('19:30');
  expect(startTime).not.toHaveTextContent('19:15');
});

test('offers no time that is already booked', async () => {
  fetchMock.mockResolvedValueOnce(Response.json(MONDAY));
  render(<RoomPageWithDate />);
  await screen.findByRole('heading', { name: MONDAY_HEADING });

  const startTime = screen.getByLabelText('Start time');
  expect(startTime).toHaveTextContent('09:45');
  expect(startTime).not.toHaveTextContent('10:00');
  expect(startTime).toHaveTextContent('11:00');
});
