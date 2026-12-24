import { useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router';
import MyBookingsPage from './features/bookings/MyBookingsPage.jsx';
import RoomPage from './features/rooms/RoomPage.jsx';
import RoomsPage from './features/rooms/RoomsPage.jsx';
import { NO_FILTERS } from './features/rooms/filterRooms.js';

export default function App() {
  // Kept here so they survive moving between the pages.
  const [roomFilters, setRoomFilters] = useState(NO_FILTERS);
  const [pickedDate, setPickedDate] = useState('');
  const [organizerEmail, setOrganizerEmail] = useState('');

  return (
    <>
      <header className="app-header">
        <div className="app-header-content">
          <h1>Meeting Room Booking</h1>
          <nav aria-label="Main">
            <NavLink to="/" end>
              Rooms
            </NavLink>
            <NavLink to="/my-bookings">My bookings</NavLink>
          </nav>
        </div>
      </header>
      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <RoomsPage
                filters={roomFilters}
                onFiltersChange={setRoomFilters}
              />
            }
          />
          <Route
            path="/rooms/:roomId"
            element={
              <RoomPage pickedDate={pickedDate} onDateChange={setPickedDate} />
            }
          />
          <Route
            path="/my-bookings"
            element={
              <MyBookingsPage
                organizerEmail={organizerEmail}
                onOrganizerEmailChange={setOrganizerEmail}
              />
            }
          />
          <Route
            path="*"
            element={
              <p>
                We couldn’t find that page. <Link to="/">Back to rooms</Link>
              </p>
            }
          />
        </Routes>
      </main>
    </>
  );
}
