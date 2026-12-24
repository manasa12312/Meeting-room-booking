import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { MAPLE } from '../../test/sampleRooms.js';
import BookingForm from './BookingForm.jsx';

const MONDAY = '2026-12-28';
const CREATED_BOOKING = {
  id: 7,
  room: MAPLE,
  date: MONDAY,
  startTime: '10:00',
  endTime: '11:00',
  title: 'Sprint planning',
};

const fetchMock = vi.fn();
const onTimesChanged = vi.fn();
const onBooked = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  onTimesChanged.mockReset();
  onBooked.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

function renderForm({ firstBookableTime, slots } = {}) {
  render(
    <MemoryRouter>
      <BookingForm
        room={MAPLE}
        date={MONDAY}
        slots={slots}
        firstBookableTime={firstBookableTime}
        initialEmail=""
        onBooked={onBooked}
        onTimesChanged={onTimesChanged}
      />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function fillInForm({ start = '10:00', end = '11:00' } = {}) {
  await userEvent.selectOptions(screen.getByLabelText('Start time'), start);
  await userEvent.selectOptions(screen.getByLabelText('End time'), end);
  await userEvent.type(screen.getByLabelText('Title'), 'Sprint planning');
  await userEvent.type(screen.getByLabelText('Your email'), 'asha@example.com');
}

function submitForm() {
  return userEvent.click(screen.getByRole('button', { name: 'Book room' }));
}

function expectFormToKeepWhatWasTyped() {
  expect(screen.getByLabelText('Start time')).toHaveValue('10:00');
  expect(screen.getByLabelText('End time')).toHaveValue('11:00');
  expect(screen.getByLabelText('Title')).toHaveValue('Sprint planning');
  expect(screen.getByLabelText('Your email')).toHaveValue('asha@example.com');
}

test('shows an error next to every empty field and sends nothing', async () => {
  renderForm();
  await submitForm();

  expect(screen.getByLabelText('Start time')).toHaveAccessibleDescription(
    'Choose a start time.',
  );
  expect(screen.getByLabelText('End time')).toHaveAccessibleDescription(
    'Choose an end time.',
  );
  expect(screen.getByLabelText('Title')).toHaveAccessibleDescription(
    'Enter a title.',
  );
  expect(screen.getByLabelText('Your email')).toHaveAccessibleDescription(
    'Enter your email.',
  );
  expect(screen.getByLabelText('Start time')).toHaveFocus();
  expect(fetchMock).not.toHaveBeenCalled();
});

test('fills in an end time one hour after the start time', async () => {
  renderForm();
  await userEvent.selectOptions(screen.getByLabelText('Start time'), '10:00');

  expect(screen.getByLabelText('End time')).toHaveValue('11:00');
  expect(screen.getByLabelText('End time')).toHaveDisplayValue('11:00 (1 h)');
});

test('keeps the picked end time when it still fits the new start time', async () => {
  renderForm();
  await userEvent.selectOptions(screen.getByLabelText('Start time'), '10:00');
  await userEvent.selectOptions(screen.getByLabelText('End time'), '12:00');
  await userEvent.selectOptions(screen.getByLabelText('Start time'), '10:30');

  expect(screen.getByLabelText('End time')).toHaveValue('12:00');
});

test('shows an error when the email is not complete', async () => {
  renderForm();
  await fillInForm();
  await userEvent.clear(screen.getByLabelText('Your email'));
  await userEvent.type(screen.getByLabelText('Your email'), 'asha');
  await submitForm();

  expect(screen.getByLabelText('Your email')).toHaveAccessibleDescription(
    'Enter a full email, like asha@example.com.',
  );
  expect(fetchMock).not.toHaveBeenCalled();
});

test('sends the booking, says it worked and asks for new times', async () => {
  renderForm();
  fetchMock.mockResolvedValue(Response.json(CREATED_BOOKING, { status: 201 }));

  await fillInForm();
  await submitForm();

  expect(await screen.findByRole('status')).toHaveTextContent(
    /Booked Maple on Monday,? 28 December 2026, 10:00 to 11:00\./,
  );
  const [url, options] = fetchMock.mock.calls[0];
  expect(url).toBe('/api/v1/bookings');
  expect(JSON.parse(options.body)).toEqual({
    roomId: MAPLE.id,
    date: MONDAY,
    startTime: '10:00',
    endTime: '11:00',
    title: 'Sprint planning',
    organizerEmail: 'asha@example.com',
  });
  expect(onTimesChanged).toHaveBeenCalledOnce();
  expect(onBooked).toHaveBeenCalledWith('asha@example.com');
  expect(screen.getByLabelText('Title')).toHaveValue('');
});

test('explains a clash, keeps what was typed and asks for new times', async () => {
  renderForm();
  fetchMock.mockResolvedValue(
    Response.json(
      { code: 'BOOKING_CONFLICT', message: 'This room is already booked.' },
      { status: 409 },
    ),
  );

  await fillInForm();
  await submitForm();

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'This room is already booked.',
  );
  expectFormToKeepWhatWasTyped();
  expect(onTimesChanged).toHaveBeenCalledOnce();
});

test('shows a time that has passed as an error next to the start time', async () => {
  renderForm();
  fetchMock.mockResolvedValue(
    Response.json(
      { code: 'BOOKING_IN_PAST', message: 'That time has already passed.' },
      { status: 400 },
    ),
  );

  await fillInForm();
  await submitForm();

  expect(
    await screen.findByText('That time has already passed.'),
  ).toBeVisible();
  expect(screen.getByLabelText('Start time')).toHaveAccessibleDescription(
    'That time has already passed.',
  );
  expectFormToKeepWhatWasTyped();
});

test('keeps what was typed when the backend does not answer', async () => {
  renderForm();
  fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

  await fillInForm();
  await submitForm();

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'We couldn’t save your booking.',
  );
  expectFormToKeepWhatWasTyped();
});

test('makes one booking when the button is clicked twice', async () => {
  renderForm();
  let finishSaving;
  fetchMock.mockReturnValue(
    new Promise((resolve) => {
      finishSaving = resolve;
    }),
  );

  await fillInForm();
  await submitForm();
  const savingButton = screen.getByRole('button', { name: 'Booking...' });
  expect(savingButton).toBeDisabled();
  await userEvent.click(savingButton);
  finishSaving(Response.json(CREATED_BOOKING, { status: 201 }));

  expect(await screen.findByRole('status')).toBeVisible();
  expect(fetchMock).toHaveBeenCalledOnce();
});

test('offers only start times that have not passed', () => {
  renderForm({ firstBookableTime: '19:30' });

  const offeredTimes = within(screen.getByLabelText('Start time'))
    .getAllByRole('option')
    .map((option) => option.textContent);
  expect(offeredTimes).toEqual(['Choose', '19:30', '19:45']);
});

test('asks for a later date when the day is over', () => {
  renderForm({ firstBookableTime: '20:00' });

  expect(
    screen.getByText(
      'It’s too late to book this day. Please pick a later date.',
    ),
  ).toBeVisible();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('asks for another date when nothing is free', () => {
  renderForm({
    slots: [{ startTime: '08:00', endTime: '20:00', status: 'BOOKED' }],
  });

  expect(screen.getByText(/no free times on this day/)).toBeVisible();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
