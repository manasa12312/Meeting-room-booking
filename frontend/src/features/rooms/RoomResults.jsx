import RoomCard from './RoomCard.jsx';
import { filterRooms } from './filterRooms.js';
import { LOAD_STATUS } from './useRooms.js';

export default function RoomResults({
  rooms,
  loadStatus,
  filters,
  onRetry,
  onClearFilters,
}) {
  if (loadStatus === LOAD_STATUS.LOADING) {
    return <p role="status">Loading rooms...</p>;
  }

  if (loadStatus === LOAD_STATUS.FAILED) {
    return (
      <div role="alert" className="message">
        <p>We couldn’t load the rooms. Please try again.</p>
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (rooms.length === 0) {
    return <p role="status">There are no rooms yet.</p>;
  }

  const matchingRooms = filterRooms(rooms, filters);

  if (matchingRooms.length === 0) {
    return (
      <div role="status" className="message">
        <p>No rooms match your filters.</p>
        <button type="button" onClick={onClearFilters}>
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <>
      <p role="status">
        Showing {matchingRooms.length} of {rooms.length} rooms
      </p>
      <ul className="room-list">
        {matchingRooms.map((room) => (
          <li key={room.id}>
            <RoomCard room={room} />
          </li>
        ))}
      </ul>
    </>
  );
}
