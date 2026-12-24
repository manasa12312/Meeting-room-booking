import { useCallback, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { HTTP_NOT_FOUND } from '../../shared/apiClient.js';
import DayPicker from '../../shared/DayPicker.jsx';
import { useLoader } from '../../shared/useLoader.js';
import BookingForm from '../bookings/BookingForm.jsx';
import { NO_TIMES } from '../bookings/bookingTimes.js';
import DaySchedule from './DaySchedule.jsx';
import RoomFacts from './RoomFacts.jsx';
import { fetchRoomAvailability } from './roomsApi.js';
import './rooms.css';

export default function RoomPage({
  pickedDate,
  onDateChange,
  organizerEmail,
  onOrganizerEmailChange,
}) {
  const { roomId } = useParams();
  // The room list passes on the time that was picked there.
  const { state: timesFromList } = useLocation();
  const [pickedTimes, setPickedTimes] = useState(timesFromList ?? NO_TIMES);
  const titleInputRef = useRef(null);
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

  function handlePickTimes(newTimes) {
    setPickedTimes(newTimes);
    // The title is what is left to fill in. This also brings the form into view on a phone.
    titleInputRef.current?.focus();
  }

  const shownDate = pickedDate || availability?.date || '';
  const room = availability?.room;

  return (
    <>
      <div className="band band-top">
        <p className="back-link">
          <Link to="/">Back to rooms</Link>
        </p>
        <div className="page-top">
          {room && (
            <div>
              <h2>{room.name}</h2>
              <p>
                {room.location}, up to {room.capacity} people
              </p>
            </div>
          )}
          <DayPicker date={shownDate} onDateChange={onDateChange} />
        </div>
        <div className="room-schedule">
          <DaySchedule
            availability={availability}
            loadStatus={loadStatus}
            pickedTimes={pickedTimes}
            onPickTimes={handlePickTimes}
            onRetry={reload}
          />
        </div>
      </div>
      {room && (
        <div className="band room-booking">
          <BookingForm
            room={room}
            date={shownDate}
            // While another date loads, the old date's times say nothing about it.
            firstBookableTime={
              availability.date === shownDate
                ? availability.firstBookableTime
                : undefined
            }
            pickedTimes={pickedTimes}
            onPickedTimesChange={setPickedTimes}
            initialEmail={organizerEmail}
            onBooked={onOrganizerEmailChange}
            onTimesChanged={reload}
            titleInputRef={titleInputRef}
          />
          <RoomFacts room={room} />
        </div>
      )}
    </>
  );
}
