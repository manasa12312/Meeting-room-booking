const ROOMS_URL = '/api/v1/rooms';

export async function fetchRooms(signal) {
  const response = await fetch(ROOMS_URL, { signal });
  if (!response.ok) {
    throw new Error(`Loading rooms failed with status ${response.status}`);
  }
  return response.json();
}
