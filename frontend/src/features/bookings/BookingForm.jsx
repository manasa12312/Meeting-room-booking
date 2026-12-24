import { useState } from 'react';
import { Link } from 'react-router';
import FormField from '../../shared/FormField.jsx';
import { getErrorProps } from '../../shared/fieldErrorProps.js';
import { formatDate } from '../../shared/formatDate.js';
import TimeSelect from './TimeSelect.jsx';
import { END_TIMES, NO_TIMES, START_TIMES } from './bookingTimes.js';
import { BOOKING_ERROR, createBooking } from './bookingsApi.js';
import { validateBooking } from './validateBooking.js';
import './bookings.css';

// These match the limits the backend checks.
const MAX_TITLE_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;

const SAVE_FAILED_MESSAGE =
  'We couldn’t save your booking. Please check the times and try again.';

export default function BookingForm({
  room,
  date,
  firstBookableTime = START_TIMES[0],
  pickedTimes,
  onPickedTimesChange,
  initialEmail,
  onBooked,
  onTimesChanged,
  titleInputRef,
}) {
  const [fields, setFields] = useState({
    title: '',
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

  function handleTimeChange(event) {
    const { name } = event.target;
    onPickedTimesChange({ ...pickedTimes, [name]: event.target.value });
    setFieldErrors({ ...fieldErrors, [name]: undefined });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setFormError(null);
    setCreatedBooking(null);

    const foundErrors = validateBooking({ ...pickedTimes, ...fields });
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
        ...pickedTimes,
        title: fields.title,
        organizerEmail,
        roomId: room.id,
        date,
      });
      setCreatedBooking(booking);
      // The email stays, because the next booking is likely from the same person.
      setFields({ ...fields, title: '' });
      onPickedTimesChange(NO_TIMES);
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

  // A time the user already picked stays in the list, so the form never changes it silently.
  const startTimes = START_TIMES.filter(
    (time) => time >= firstBookableTime || time === pickedTimes.startTime,
  );

  if (startTimes.length === 0) {
    return (
      <section className="booking-form">
        <h3>Book {room.name}</h3>
        <p>It’s too late to book this day. Please pick a later date.</p>
      </section>
    );
  }

  return (
    <form
      className="booking-form"
      aria-labelledby="booking-heading"
      noValidate
      onSubmit={handleSubmit}
    >
      <h3 id="booking-heading">Book {room.name}</h3>
      <p className="booking-date">{formatDate(date)}</p>

      <div className="booking-times">
        <TimeSelect
          name="startTime"
          label="Start time"
          times={startTimes}
          selectedTime={pickedTimes.startTime}
          error={fieldErrors.startTime}
          onChange={handleTimeChange}
        />
        <TimeSelect
          name="endTime"
          label="End time"
          times={END_TIMES}
          selectedTime={pickedTimes.endTime}
          error={fieldErrors.endTime}
          onChange={handleTimeChange}
        />
      </div>

      <FormField id="title" label="Title" error={fieldErrors.title}>
        <input
          ref={titleInputRef}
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
