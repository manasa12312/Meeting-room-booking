export const NO_FILTERS = {
  searchText: '',
  minCapacity: '',
  requiredEquipment: [],
};

export function filterRooms(rooms, filters) {
  return rooms.filter(
    (room) =>
      matchesSearch(room, filters.searchText) &&
      room.capacity >= Number(filters.minCapacity) &&
      filters.requiredEquipment.every((equipmentKey) => room[equipmentKey]),
  );
}

function matchesSearch(room, searchText) {
  const searchedText = searchText.trim().toLowerCase();
  return (
    room.name.toLowerCase().includes(searchedText) ||
    room.location.toLowerCase().includes(searchedText)
  );
}
