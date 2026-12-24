import LoadError from '../../shared/LoadError.jsx';
import { formatDate } from '../../shared/formatDate.js';
import { LOAD_STATUS } from '../../shared/useLoader.js';
import RoomRow from './RoomRow.jsx';
import { matchesFilters } from './matchesFilters.js';

export default function RoomResults({
  roomDays,
  loadStatus,
  filters,
  onRetry,
  onClearFilters,
}) {
  if (loadStatus === LOAD_STATUS.FAILED) {
    return (
      <LoadError message="We couldn’t load the rooms." onRetry={onRetry} />
    );
  }

  // While another day loads, the list stays, so the page does not jump.
  if (!roomDays) {
    return <p role="status">Loading rooms...</p>;
  }

  if (roomDays.length === 0) {
    return <p role="status">There are no rooms yet.</p>;
  }

  const matchingDays = roomDays.filter(({ room }) =>
    matchesFilters(room, filters),
  );

  if (matchingDays.length === 0) {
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
    <div
      className="room-results"
      aria-busy={loadStatus === LOAD_STATUS.LOADING}
    >
      <p role="status">
        Showing {matchingDays.length} of {roomDays.length} rooms on{' '}
        {formatDate(matchingDays[0].date)}
      </p>
      <ul className="room-list">
        {matchingDays.map((roomDay) => (
          <li key={roomDay.room.id}>
            <RoomRow roomDay={roomDay} />
          </li>
        ))}
      </ul>
    </div>
  );
}
