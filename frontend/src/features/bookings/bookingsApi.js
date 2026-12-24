import { postJson } from '../../shared/apiClient.js';

const BOOKINGS_URL = '/api/v1/bookings';

export const BOOKING_ERROR = {
  CONFLICT: 'BOOKING_CONFLICT',
  IN_PAST: 'BOOKING_IN_PAST',
};

export function createBooking(booking) {
  return postJson(BOOKINGS_URL, booking);
}
