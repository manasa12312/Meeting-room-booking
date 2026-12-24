import { useCallback } from 'react';
import { useLoader } from '../../shared/useLoader.js';
import RoomFilters from './RoomFilters.jsx';
import RoomResults from './RoomResults.jsx';
import { NO_FILTERS } from './matchesFilters.js';
import { fetchRoomDays } from './roomsApi.js';
import './rooms.css';

export default function RoomsPage({
  filters,
  onFiltersChange,
  pickedDate,
  onDateChange,
}) {
  const loadRoomDays = useCallback(
    (signal) => fetchRoomDays(pickedDate, signal),
    [pickedDate],
  );
  const { result: roomDays, loadStatus, reload } = useLoader(loadRoomDays);
  const shownDate = pickedDate || roomDays?.[0]?.date || '';

  return (
    <>
      <div className="band band-top">
        <h2>Find a room</h2>
        <RoomFilters
          date={shownDate}
          onDateChange={onDateChange}
          filters={filters}
          onChange={onFiltersChange}
        />
      </div>
      <section className="band" aria-label="Room results">
        <RoomResults
          roomDays={roomDays}
          loadStatus={loadStatus}
          filters={filters}
          onRetry={reload}
          onClearFilters={() => onFiltersChange(NO_FILTERS)}
        />
      </section>
    </>
  );
}
