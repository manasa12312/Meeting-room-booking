import { useState } from 'react';
import { Link } from 'react-router';
import FormField from '../../shared/FormField.jsx';
import { getErrorProps } from '../../shared/fieldErrorProps.js';
import { formatDate } from '../../shared/formatDate.js';
import { SLOT_STATUS } from '../rooms/slotStatus.js';
import BookingTimes from './BookingTimes.jsx';
import { CLOSING_TIME, OPENING_TIME } from './bookingTimes.js';
import { BOOKING_ERROR, createBooking } from './bookingsApi.js';
import { validateBooking } from './validateBooking.js';
import './bookings.css';

// These match the limits the backend checks.
const MAX_TITLE_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;

const SAVE_FAILED_MESSAGE =
  'We couldn’t save your booking. Please check the times and try again.';

const EMPTY_BOOKING = { startTime: '', endTime: '', title: '' };

/** Used while the times load. The backend still refuses a time that is not free. */
const FREE_DAY = [
  {
    startTime: OPENING_TIME,
    endTime: CLOSING_TIME,
    status: SLOT_STATUS.FREE,
  },
];

export default function BookingForm({
  room,
  date,
  slots = FREE_DAY,
  firstBookableTime = OPENING_TIME,
  initialEmail,
  onBooked,
  onTimesChanged,
}) {
  const [fields, setFields] = useState({
    ...EMPTY_BOOKING,
    organizerEmail: initialEmail,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [createdBooking, setCreatedBooking] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  function handleFieldChange(event) {
    const { name } = event.target;
    setFields({ ...fields, [name]: event.target.value });
    setFieldErrors({ ...fieldErrors, [name]: undefined });
  }

  function handleTimesChange(newTimes) {
    setFields({ ...fields, ...newTimes });
    setFieldErrors({
      ...fieldErrors,
      startTime: undefined,
      endTime: undefined,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setFormError(null);
    setCreatedBooking(null);

    const foundErrors = validateBooking(fields);
    setFieldErrors(foundErrors);
    const [firstWrongField] = Object.keys(foundErrors);
    if (firstWrongField) {
      form.elements[firstWrongField].focus();
      return;
    }

    const organizerEmail = fields.organizerEmail.trim();
    setIsSaving(true);
    try {
      const booking = await createBooking({
        ...fields,
        organizerEmail,
        roomId: room.id,
        date,
      });
      setCreatedBooking(booking);
      // The email stays, because the next booking is likely from the same person.
      setFields({ ...fields, ...EMPTY_BOOKING });
      onBooked(organizerEmail);
      onTimesChanged();
    } catch (error) {
      showSaveError(error);
    } finally {
      setIsSaving(false);
    }
  }

  /** What the user typed stays in the form, so they can fix it and try again. */
  function showSaveError(error) {
    console.error(error);
    if (error.code === BOOKING_ERROR.IN_PAST) {
      setFieldErrors({ startTime: error.userMessage });
      onTimesChanged();
      return;
    }
    setFormError({ date, text: error.userMessage ?? SAVE_FAILED_MESSAGE });
    if (error.code === BOOKING_ERROR.CONFLICT) {
      onTimesChanged();
    }
  }

  const freeSlots = slots.filter(({ status }) => status === SLOT_STATUS.FREE);
  // The form also stays while it still shows what was picked or just booked.
  const isInUse = fields.startTime !== '' || createdBooking?.date === date;

  if (!isInUse && firstBookableTime >= CLOSING_TIME) {
    return <p>It’s too late to book this day. Please pick a later date.</p>;
  }

  if (!isInUse && freeSlots.length === 0) {
    return (
      <p>This room has no free times on this day. Please pick another date.</p>
    );
  }

  return (
    <form
      className="booking-form"
      aria-label={`Book ${room.name}`}
      noValidate
      onSubmit={handleSubmit}
    >
      <BookingTimes
        freeSlots={freeSlots}
        firstBookableTime={firstBookableTime}
        startTime={fields.startTime}
        endTime={fields.endTime}
        fieldErrors={fieldErrors}
        onChange={handleTimesChange}
      />

      <FormField id="title" label="Title" error={fieldErrors.title}>
        <input
          id="title"
          name="title"
          maxLength={MAX_TITLE_LENGTH}
          value={fields.title}
          onChange={handleFieldChange}
          {...getErrorProps('title', fieldErrors.title)}
        />
      </FormField>

      <FormField
        id="organizerEmail"
        label="Your email"
        error={fieldErrors.organizerEmail}
      >
        <input
          id="organizerEmail"
          name="organizerEmail"
          type="email"
          autoComplete="email"
          maxLength={MAX_EMAIL_LENGTH}
          value={fields.organizerEmail}
          onChange={handleFieldChange}
          {...getErrorProps('organizerEmail', fieldErrors.organizerEmail)}
        />
      </FormField>

      {/* An error about one date says nothing about another date picked after it. */}
      {formError?.date === date && (
        <p role="alert" className="form-error">
          {formError.text}
        </p>
      )}
      {createdBooking && (
        <p role="status" className="form-success">
          Booked {createdBooking.room.name} on {formatDate(createdBooking.date)}
          , {createdBooking.startTime} to {createdBooking.endTime}.{' '}
          <Link to="/my-bookings">See my bookings</Link>
        </p>
      )}

      <button type="submit" disabled={isSaving}>
        {isSaving ? 'Booking...' : 'Book room'}
      </button>
    </form>
  );
}
