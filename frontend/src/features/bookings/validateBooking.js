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

  const emailError = findEmailError(organizerEmail);
  if (emailError) {
    fieldErrors.organizerEmail = emailError;
  }

  return fieldErrors;
}

/** Returns a message, or undefined when the email is fine. */
export function findEmailError(email) {
  if (!email.trim()) return 'Enter your email.';
  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'Enter a full email, like asha@example.com.';
  }
  return undefined;
}
