import { useId } from 'react';
import BookingCard from './BookingCard.jsx';

export default function BookingList({
  heading,
  emptyMessage,
  bookings,
  organizerEmail,
  onCancelFinished,
}) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId}>{heading}</h3>
      {bookings.length === 0 ? (
        <p className="quiet">{emptyMessage}</p>
      ) : (
        <ul className="booking-list">
          {bookings.map((booking) => (
            <li key={booking.id}>
              <BookingCard
                booking={booking}
                organizerEmail={organizerEmail}
                onCancelFinished={onCancelFinished}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
