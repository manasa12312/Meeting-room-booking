import { render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import App from './App.jsx';

afterEach(() => vi.unstubAllGlobals());

test('shows the app name as the main heading', async () => {
  vi.stubGlobal('fetch', async () => Response.json([]));

  render(<App />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'Meeting Room Booking' }),
  ).toBeInTheDocument();
  expect(await screen.findByText('There are no rooms yet.')).toBeVisible();
});
