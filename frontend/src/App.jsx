import { useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import RoomPage from './features/rooms/RoomPage.jsx';
import RoomsPage from './features/rooms/RoomsPage.jsx';
import { NO_FILTERS } from './features/rooms/filterRooms.js';

export default function App() {
  // Kept here so they survive moving between the room list and a room.
  const [roomFilters, setRoomFilters] = useState(NO_FILTERS);
  const [pickedDate, setPickedDate] = useState('');

  return (
    <>
      <header className="app-header">
        <h1>Meeting Room Booking</h1>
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
