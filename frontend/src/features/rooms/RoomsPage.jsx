import { useLoader } from '../../shared/useLoader.js';
import RoomFilters from './RoomFilters.jsx';
import RoomResults from './RoomResults.jsx';
import { NO_FILTERS } from './filterRooms.js';
import { fetchRooms } from './roomsApi.js';
import './rooms.css';

export default function RoomsPage({ filters, onFiltersChange }) {
  const { result: rooms, loadStatus, reload } = useLoader(fetchRooms);

  return (
    <>
      <h2>Rooms</h2>
      <div className="rooms-layout">
        <RoomFilters filters={filters} onChange={onFiltersChange} />
        <section className="room-results" aria-label="Room results">
          <RoomResults
            rooms={rooms}
            loadStatus={loadStatus}
            filters={filters}
            onRetry={reload}
            onClearFilters={() => onFiltersChange(NO_FILTERS)}
          />
        </section>
      </div>
    </>
  );
}
