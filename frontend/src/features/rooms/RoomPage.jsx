import { useCallback } from 'react';
import { Link, useParams } from 'react-router';
import { HTTP_NOT_FOUND } from '../../shared/apiClient.js';
import { useLoader } from '../../shared/useLoader.js';
import BookingForm from '../bookings/BookingForm.jsx';
import { BOOKING_FORM_ID } from '../bookings/bookingFormId.js';
import { isDayOver } from '../bookings/bookingTimes.js';
import DaySchedule from './DaySchedule.jsx';
import RoomPlan from './RoomPlan.jsx';
import { fetchRoomAvailability } from './roomsApi.js';
import './rooms.css';

export default function RoomPage({ pickedDate, onDateChange }) {
  const { roomId } = useParams();
  const loadAvailability = useCallback(
    (signal) => fetchRoomAvailability(roomId, pickedDate, signal),
    [roomId, pickedDate],
  );
  const {
    result: availability,
    loadStatus,
    error,
    reload,
  } = useLoader(loadAvailability);

  if (error?.status === HTTP_NOT_FOUND) {
    return (
      <>
        <p role="alert">We couldn’t find that room.</p>
        <Link to="/">Back to rooms</Link>
      </>
    );
  }

  const shownDate = pickedDate || availability?.date || '';

  return (
    <>
      <Link to="/">Back to rooms</Link>
      <div className="room-layout">
        <div className="room-heading">
          {availability && (
            <>
              <h2>{availability.room.name}</h2>
              <p>
                {availability.room.location}, up to {availability.room.capacity}{' '}
                people
              </p>
            </>
          )}
          <div className="field room-date">
            <label htmlFor="room-date">Date</label>
            <input
              id="room-date"
              type="date"
              required
              value={shownDate}
              onChange={(event) => onDateChange(event.target.value)}
            />
          </div>
          {availability && !isDayOver(availability.firstBookableTime) && (
            <a className="book-link" href={`#${BOOKING_FORM_ID}`}>
              Book this room
            </a>
          )}
        </div>
        {availability && <RoomPlan room={availability.room} />}
        <div className="room-schedule">
          <DaySchedule
            availability={availability}
            loadStatus={loadStatus}
            onRetry={reload}
          />
        </div>
        {availability && (
          <BookingForm
            room={availability.room}
            date={shownDate}
            // While another date loads, the old date's times say nothing about it.
            firstBookableTime={
              availability.date === shownDate
                ? availability.firstBookableTime
                : undefined
            }
            onTimesChanged={reload}
          />
        )}
      </div>
    </>
  );
}
