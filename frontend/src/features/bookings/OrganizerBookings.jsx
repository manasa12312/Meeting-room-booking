import { useCallback, useState } from 'react';
import LoadError from '../../shared/LoadError.jsx';
import { LOAD_STATUS, useLoader } from '../../shared/useLoader.js';
import BookingList from './BookingList.jsx';
import CancelResult from './CancelResult.jsx';
import { fetchOrganizerBookings } from './bookingsApi.js';

export default function OrganizerBookings({ organizerEmail }) {
  const loadBookings = useCallback(
    (signal) => fetchOrganizerBookings(organizerEmail, signal),
    [organizerEmail],
  );
  const { result: bookings, loadStatus, reload } = useLoader(loadBookings);
  const [cancelResult, setCancelResult] = useState(null);

  // Also after a failed cancel, because the booking may have changed in the meantime.
  function handleCancelFinished(finishedCancel) {
    setCancelResult(finishedCancel);
    reload();
  }

  return (
    <div className="band">
      {cancelResult && <CancelResult cancelResult={cancelResult} />}
      {renderBookings()}
    </div>
  );

  function renderBookings() {
    if (loadStatus === LOAD_STATUS.FAILED) {
      return (
        <LoadError message="We couldn’t load your bookings." onRetry={reload} />
      );
    }

    // While reloading after a cancel, the lists stay, so the page does not jump.
    if (!bookings) {
      return <p role="status">Loading your bookings...</p>;
    }

    return (
      <div className="organizer-bookings">
        <BookingList
          heading="Upcoming"
          emptyMessage="You have no upcoming bookings."
          bookings={bookings.upcoming}
          organizerEmail={organizerEmail}
          onCancelFinished={handleCancelFinished}
        />
        <BookingList
          heading="Past"
          emptyMessage="You have no past bookings."
          bookings={bookings.past}
          organizerEmail={organizerEmail}
          onCancelFinished={handleCancelFinished}
        />
      </div>
    );
  }
}
