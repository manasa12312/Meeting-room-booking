import { useState } from 'react';
import EmailForm from './EmailForm.jsx';
import OrganizerBookings from './OrganizerBookings.jsx';
import './bookings.css';

export default function MyBookingsPage({
  organizerEmail,
  onOrganizerEmailChange,
}) {
  const [searchCount, setSearchCount] = useState(0);

  function handleEmailSubmit(email) {
    onOrganizerEmailChange(email);
    setSearchCount(searchCount + 1);
  }

  return (
    <>
      <div className="band band-top">
        <div className="page-top">
          <h2>My bookings</h2>
          <EmailForm
            initialEmail={organizerEmail}
            onSubmit={handleEmailSubmit}
          />
        </div>
      </div>
      {organizerEmail && (
        // A new key starts afresh, so one person's bookings never show for another.
        <OrganizerBookings key={searchCount} organizerEmail={organizerEmail} />
      )}
    </>
  );
}
