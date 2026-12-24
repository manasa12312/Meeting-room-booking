import { useState } from 'react';
import RoomFilters from './RoomFilters.jsx';
import RoomResults from './RoomResults.jsx';
import { NO_FILTERS } from './filterRooms.js';
import { useRooms } from './useRooms.js';
import './rooms.css';

export default function RoomsPage() {
  const { rooms, loadStatus, reloadRooms } = useRooms();
  const [filters, setFilters] = useState(NO_FILTERS);

  return (
    <>
      <h2>Rooms</h2>
      <div className="rooms-layout">
        <RoomFilters filters={filters} onChange={setFilters} />
        <section className="room-results" aria-label="Room results">
          <RoomResults
            rooms={rooms}
            loadStatus={loadStatus}
            filters={filters}
            onRetry={reloadRooms}
            onClearFilters={() => setFilters(NO_FILTERS)}
          />
        </section>
      </div>
    </>
  );
}
