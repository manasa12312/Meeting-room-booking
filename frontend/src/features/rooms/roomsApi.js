import { getJson } from '../../shared/apiClient.js';

const ROOMS_URL = '/api/v1/rooms';

export function fetchRooms(signal) {
  return getJson(ROOMS_URL, signal);
}

/** Leaving out the date asks for today, because only the backend knows the office time. */
export function fetchRoomAvailability(roomId, date, signal) {
  const dateQuery = date ? `?date=${date}` : '';
  return getJson(`${ROOMS_URL}/${roomId}/availability${dateQuery}`, signal);
}
