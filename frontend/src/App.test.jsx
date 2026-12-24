import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from './App.jsx';
import { CEDAR, MAPLE } from './test/sampleRooms.js';

beforeEach(() => {
  vi.stubGlobal('fetch', async (url) =>
    url.includes('/availability')
      ? Response.json({
          room: url.includes('/rooms/2/') ? CEDAR : MAPLE,
          date: '2026-12-28',
          firstBookableTime: '08:00',
          slots: [
            {
              startTime: '08:00',
              endTime: '20:00',
              status: 'FREE',
              title: null,
            },
          ],
        })
      : Response.json([CEDAR, MAPLE]),
  );
});

afterEach(() => vi.unstubAllGlobals());

function renderAppAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

test('shows the app name as the main heading', async () => {
  renderAppAt('/');

  expect(
    screen.getByRole('heading', { level: 1, name: 'Meeting Room Booking' }),
  ).toBeInTheDocument();
  expect(await screen.findByText(/Showing 2 of 2 rooms/)).toBeVisible();
});

test('keeps the filters after looking at a room and going back', async () => {
  renderAppAt('/');
  await screen.findByText(/Showing 2 of 2 rooms/);
  await userEvent.type(screen.getByLabelText('Name or location'), 'maple');

  await userEvent.click(screen.getByRole('link', { name: 'Book Maple' }));
  await screen.findByRole('heading', { level: 2, name: 'Book Maple' });
  await userEvent.click(screen.getByRole('link', { name: 'Back to rooms' }));

  expect(await screen.findByText(/Showing 1 of 2 rooms/)).toBeVisible();
  expect(screen.getByLabelText('Name or location')).toHaveValue('maple');
});

test('offers a way back when the page does not exist', () => {
  renderAppAt('/nowhere');

  expect(screen.getByRole('link', { name: 'Back to rooms' })).toBeVisible();
});
