import { useCallback } from 'react';
import { Link, useParams } from 'react-router';
import { HTTP_NOT_FOUND } from '../../shared/apiClient.js';
import DateField from '../../shared/DateField.jsx';
import { useLoader } from '../../shared/useLoader.js';
import BookingForm from '../bookings/BookingForm.jsx';
import DaySchedule from './DaySchedule.jsx';
import RoomPlan from './RoomPlan.jsx';
import { describeEquipment } from './equipment.js';
import { fetchRoomAvailability } from './roomsApi.js';
import './rooms.css';

export default function RoomPage({
  pickedDate,
  onDateChange,
  organizerEmail,
  onOrganizerEmailChange,
}) {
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
      <div className="band">
        <p role="alert">We couldn’t find that room.</p>
        <Link to="/">Back to rooms</Link>
      </div>
    );
  }

  const shownDate = pickedDate || availability?.date || '';
  const room = availability?.room;
  // While another date loads, the old date's times say nothing about it.
  const shownDay = availability?.date === shownDate ? availability : undefined;

  return (
    <div className="band">
      <p className="back-link">
        <Link to="/">Back to rooms</Link>
      </p>
      {room && (
        <>
          <h2>Book {room.name}</h2>
          <p>
            {room.location}, up to {room.capacity} people
          </p>
          <p className="quiet">{describeEquipment(room)}</p>
        </>
      )}
      <div className="room-layout">
        {room && <RoomPlan room={room} />}
        <div className="room-booking">
          <DateField date={shownDate} onDateChange={onDateChange} />
          {room && (
            <BookingForm
              room={room}
              date={shownDate}
              slots={shownDay?.slots}
              firstBookableTime={shownDay?.firstBookableTime}
              initialEmail={organizerEmail}
              onBooked={onOrganizerEmailChange}
              onTimesChanged={reload}
            />
          )}
        </div>
        <DaySchedule
          availability={availability}
          loadStatus={loadStatus}
          onRetry={reload}
        />
      </div>
    </div>
  );
}
