import { getJson, postJson, sendDelete } from '../../shared/apiClient.js';

const BOOKINGS_URL = '/api/v1/bookings';

export const BOOKING_ERROR = {
  CONFLICT: 'BOOKING_CONFLICT',
  IN_PAST: 'BOOKING_IN_PAST',
};

export function createBooking(booking) {
  return postJson(BOOKINGS_URL, booking);
}

export function fetchOrganizerBookings(organizerEmail, signal) {
  return getJson(`${BOOKINGS_URL}?${toQuery(organizerEmail)}`, signal);
}

export function cancelBooking(bookingId, organizerEmail) {
  return sendDelete(`${BOOKINGS_URL}/${bookingId}?${toQuery(organizerEmail)}`);
}

function toQuery(organizerEmail) {
  return new URLSearchParams({ organizerEmail });
}
