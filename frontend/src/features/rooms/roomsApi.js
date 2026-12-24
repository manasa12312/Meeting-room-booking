import { getJson } from '../../shared/apiClient.js';

const ROOMS_URL = '/api/v1/rooms';

/** Loads every room with its times for one day. The day comes per room from the backend. */
export async function fetchRoomDays(date, signal) {
  const rooms = await fetchRooms(signal);
  return Promise.all(
    rooms.map((room) => fetchRoomAvailability(room.id, date, signal)),
  );
}

function fetchRooms(signal) {
  return getJson(ROOMS_URL, signal);
}

/** Leaving out the date asks for today, because only the backend knows the office time. */
export function fetchRoomAvailability(roomId, date, signal) {
  const dateQuery = date ? `?date=${date}` : '';
  return getJson(`${ROOMS_URL}/${roomId}/availability${dateQuery}`, signal);
}
