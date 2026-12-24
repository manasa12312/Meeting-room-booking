import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from '../../App.jsx';
import { CEDAR, MAPLE } from '../../test/sampleRooms.js';

const PLANNING = {
  id: 7,
  room: MAPLE,
  date: '2026-12-28',
  startTime: '10:00',
  endTime: '11:00',
  title: 'Sprint planning',
  isCancelled: false,
  canCancel: true,
};
const RETRO = {
  id: 3,
  room: CEDAR,
  date: '2026-12-21',
  startTime: '14:00',
  endTime: '15:00',
  title: 'Retro',
  isCancelled: false,
  canCancel: false,
};
const MY_BOOKINGS = { upcoming: [PLANNING], past: [RETRO] };
const AFTER_CANCELLING = {
  upcoming: [{ ...PLANNING, isCancelled: true, canCancel: false }],
  past: [RETRO],
};

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(
    <MemoryRouter initialEntries={['/my-bookings']}>
      <App />
    </MemoryRouter>,
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function showBookingsOf(email) {
  await userEvent.type(screen.getByLabelText('Your email'), email);
  await userEvent.click(screen.getByRole('button', { name: 'Show bookings' }));
}

async function cancelPlanning() {
  await userEvent.click(
    await screen.findByRole('button', {
      name: 'Cancel booking Sprint planning',
    }),
  );
  await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel it' }));
}

test('asks for a full email before looking anything up', async () => {
  await showBookingsOf('asha');

  expect(screen.getByLabelText('Your email')).toHaveAccessibleDescription(
    'Enter a full email, like asha@example.com.',
  );
  expect(fetchMock).not.toHaveBeenCalled();
});

test('shows upcoming and past bookings apart', async () => {
  fetchMock.mockResolvedValueOnce(Response.json(MY_BOOKINGS));

  await showBookingsOf('asha@example.com');

  const upcoming = await screen.findByRole('region', { name: 'Upcoming' });
  const past = screen.getByRole('region', { name: 'Past' });
  expect(within(upcoming).getByText('Sprint planning')).toBeVisible();
  expect(within(past).getByText('Retro')).toBeVisible();
  expect(within(past).queryByRole('button')).not.toBeInTheDocument();
  expect(fetchMock.mock.calls[0][0]).toBe(
    '/api/v1/bookings?organizerEmail=asha%40example.com',
  );
});

test('says so when there are no bookings', async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ upcoming: [], past: [] }));

  await showBookingsOf('ben@example.com');

  expect(
    await screen.findByText('You have no upcoming bookings.'),
  ).toBeVisible();
  expect(screen.getByText('You have no past bookings.')).toBeVisible();
});

test('cancels a booking after confirming and shows it as cancelled', async () => {
  fetchMock.mockResolvedValueOnce(Response.json(MY_BOOKINGS));
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
  fetchMock.mockResolvedValueOnce(Response.json(AFTER_CANCELLING));

  await showBookingsOf('asha@example.com');
  await cancelPlanning();

  expect(await screen.findByText('Cancelled')).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent(
    'Cancelled Sprint planning.',
  );
  expect(screen.getByRole('status')).toHaveFocus();
  const [url, options] = fetchMock.mock.calls[1];
  expect(url).toBe('/api/v1/bookings/7?organizerEmail=asha%40example.com');
  expect(options.method).toBe('DELETE');
});

test('keeps the booking when the user changes their mind', async () => {
  fetchMock.mockResolvedValueOnce(Response.json(MY_BOOKINGS));

  await showBookingsOf('asha@example.com');
  await userEvent.dblClick(
    await screen.findByRole('button', {
      name: 'Cancel booking Sprint planning',
    }),
  );

  expect(
    screen.queryByRole('button', { name: 'Yes, cancel it' }),
  ).not.toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledOnce();
});

test('explains why a booking that has started cannot be cancelled', async () => {
  fetchMock.mockResolvedValueOnce(Response.json(MY_BOOKINGS));
  fetchMock.mockResolvedValueOnce(
    Response.json(
      { code: 'BOOKING_ALREADY_STARTED', message: 'It has already started.' },
      { status: 409 },
    ),
  );
  fetchMock.mockResolvedValueOnce(
    Response.json({
      ...MY_BOOKINGS,
      upcoming: [{ ...PLANNING, canCancel: false }],
    }),
  );

  await showBookingsOf('asha@example.com');
  await cancelPlanning();

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'It has already started.',
  );
  expect(screen.getByText('Sprint planning')).toBeVisible();
  expect(
    screen.queryByRole('button', { name: /Cancel booking/ }),
  ).not.toBeInTheDocument();
});

test('offers another try when the bookings cannot be loaded', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  fetchMock.mockResolvedValueOnce(Response.json(MY_BOOKINGS));

  await showBookingsOf('asha@example.com');
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'We couldn’t load your bookings.',
  );
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

  expect(await screen.findByText('Sprint planning')).toBeVisible();
});
