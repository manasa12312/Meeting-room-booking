import LoadError from '../../shared/LoadError.jsx';
import { formatDate } from '../../shared/formatDate.js';
import { LOAD_STATUS } from '../../shared/useLoader.js';
import DayStrip from './DayStrip.jsx';
import HourMarks from './HourMarks.jsx';

export default function DaySchedule({
  availability,
  loadStatus,
  pickedTimes,
  onPickTimes,
  onRetry,
}) {
  if (loadStatus === LOAD_STATUS.LOADING) {
    return <p role="status">Loading times...</p>;
  }

  if (loadStatus === LOAD_STATUS.FAILED) {
    return (
      <LoadError message="We couldn’t load the times." onRetry={onRetry} />
    );
  }

  const { date, slots } = availability;

  return (
    <section aria-labelledby="schedule-heading">
      <div className="schedule-top">
        <h3 id="schedule-heading">{formatDate(date)}</h3>
        <p className="quiet">Pick a free time to book it. Black is booked.</p>
      </div>
      <HourMarks slots={slots} />
      <DayStrip
        label="Times"
        slots={slots}
        pickedTimes={pickedTimes}
        onPickTimes={onPickTimes}
      />
    </section>
  );
}
