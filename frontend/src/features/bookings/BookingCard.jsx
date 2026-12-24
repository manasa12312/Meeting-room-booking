import { Link } from 'react-router';
import { formatDate } from '../../shared/formatDate.js';
import { EQUIPMENT } from '../rooms/equipment.js';
import CancelBooking from './CancelBooking.jsx';

export default function BookingCard({
  booking,
  organizerEmail,
  onCancelFinished,
}) {
  const { room } = booking;
  const equipmentLabels = EQUIPMENT.filter(({ key }) => room[key]).map(
    ({ label }) => label,
  );

  return (
    <article
      className={
        booking.isCancelled ? 'booking-card is-cancelled' : 'booking-card'
      }
    >
      <div className="booking-when">
        <p className="booking-time">
          {booking.startTime} to {booking.endTime}
        </p>
        <p className="quiet">{formatDate(booking.date)}</p>
      </div>
      <div className="booking-what">
        <h4>{booking.title}</h4>
        <p>
          {room.name}, {room.location}
        </p>
        {booking.isCancelled && <p className="booking-label">Cancelled</p>}
        <details>
          <summary>Room details</summary>
          <dl>
            <dt>Capacity</dt>
            <dd>Up to {room.capacity} people</dd>
            <dt>Equipment</dt>
            <dd>{equipmentLabels.join(', ') || 'No equipment'}</dd>
          </dl>
          <Link to={`/rooms/${room.id}`}>See times for {room.name}</Link>
        </details>
      </div>
      {booking.canCancel && (
        <CancelBooking
          booking={booking}
          organizerEmail={organizerEmail}
          onFinished={onCancelFinished}
        />
      )}
    </article>
  );
}
