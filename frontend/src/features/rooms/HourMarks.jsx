import { createHourMarks } from './timeline.js';

/** Hidden from screen readers, because every slot already says its own times. */
export default function HourMarks({ slots }) {
  return (
    <div className="hour-marks" aria-hidden="true">
      {createHourMarks(slots).map(({ hour, gridColumn }) => (
        <span key={hour} style={{ gridColumn }}>
          {hour}
        </span>
      ))}
    </div>
  );
}
