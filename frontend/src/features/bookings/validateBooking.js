const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/;

/** Returns one message per wrong field, or an empty object when all is well. */
export function validateBooking({ startTime, endTime, title, organizerEmail }) {
  const fieldErrors = {};

  if (!startTime) {
    fieldErrors.startTime = 'Choose a start time.';
  }

  if (!endTime) {
    fieldErrors.endTime = 'Choose an end time.';
  } else if (startTime && endTime <= startTime) {
    fieldErrors.endTime = 'The end time must be after the start time.';
  }

  if (!title.trim()) {
    fieldErrors.title = 'Enter a title.';
  }

  if (!organizerEmail.trim()) {
    fieldErrors.organizerEmail = 'Enter your email.';
  } else if (!EMAIL_PATTERN.test(organizerEmail.trim())) {
    fieldErrors.organizerEmail = 'Enter a full email, like asha@example.com.';
  }

  return fieldErrors;
}
