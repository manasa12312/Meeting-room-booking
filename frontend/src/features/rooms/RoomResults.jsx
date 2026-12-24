import LoadError from '../../shared/LoadError.jsx';
import { LOAD_STATUS } from '../../shared/useLoader.js';
import HourMarks from './HourMarks.jsx';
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

  // While another day loads, the board stays, so the page does not jump.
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
    <div className="room-board" aria-busy={loadStatus === LOAD_STATUS.LOADING}>
      <div className="room-board-top">
        <p role="status">
          Showing {matchingDays.length} of {roomDays.length} rooms
        </p>
        <HourMarks slots={matchingDays[0].slots} />
      </div>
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
