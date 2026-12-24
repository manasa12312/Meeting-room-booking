import { useState } from 'react';
import { cancelBooking } from './bookingsApi.js';

const CANCEL_FAILED_MESSAGE =
  'We couldn’t cancel your booking. Please try again.';

export default function CancelBooking({ booking, organizerEmail, onFinished }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  async function handleConfirm() {
    setIsCancelling(true);
    try {
      await cancelBooking(booking.id, organizerEmail);
      onFinished({ hasFailed: false, message: `Cancelled ${booking.title}.` });
    } catch (error) {
      console.error(error);
      setIsCancelling(false);
      setIsConfirming(false);
      onFinished({
        hasFailed: true,
        message: error.userMessage ?? CANCEL_FAILED_MESSAGE,
      });
    }
  }

  return (
    <div className="booking-cancel">
      {/* One button for both, so a double click never cancels and the focus stays. */}
      <button
        type="button"
        className="button-quiet"
        disabled={isCancelling}
        onClick={() => setIsConfirming(!isConfirming)}
        aria-label={
          isConfirming
            ? `Keep booking ${booking.title}`
            : `Cancel booking ${booking.title}`
        }
      >
        {isConfirming ? 'Keep booking' : 'Cancel booking'}
      </button>
      {isConfirming && (
        <button
          type="button"
          className="button-danger"
          disabled={isCancelling}
          onClick={handleConfirm}
        >
          {isCancelling ? 'Cancelling...' : 'Yes, cancel it'}
        </button>
      )}
    </div>
  );
}
