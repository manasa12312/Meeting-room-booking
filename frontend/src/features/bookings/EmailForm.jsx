import { useState } from 'react';
import FormField from '../../shared/FormField.jsx';
import { getErrorProps } from '../../shared/fieldErrorProps.js';
import { findEmailError } from './validateBooking.js';

const EMAIL_ID = 'my-email';

export default function EmailForm({ initialEmail, onSubmit }) {
  const [email, setEmail] = useState(initialEmail);
  const [emailError, setEmailError] = useState();

  function handleSubmit(event) {
    event.preventDefault();
    const foundError = findEmailError(email);
    setEmailError(foundError);
    if (foundError) {
      event.currentTarget.elements[EMAIL_ID].focus();
      return;
    }
    onSubmit(email.trim());
  }

  return (
    <form className="email-form" noValidate onSubmit={handleSubmit}>
      <FormField id={EMAIL_ID} label="Your email" error={emailError}>
        <input
          id={EMAIL_ID}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          {...getErrorProps(EMAIL_ID, emailError)}
        />
      </FormField>
      <button type="submit">Show bookings</button>
    </form>
  );
}
