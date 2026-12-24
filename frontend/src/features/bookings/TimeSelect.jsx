import FormField from '../../shared/FormField.jsx';
import { getErrorProps } from '../../shared/fieldErrorProps.js';

export default function TimeSelect({
  name,
  label,
  times,
  selectedTime,
  describeTime,
  error,
  onChange,
}) {
  // A picked time that someone else just took stays, so the form never changes it silently.
  const isTaken = selectedTime !== '' && !times.includes(selectedTime);

  return (
    <FormField id={name} label={label} error={error}>
      <select
        id={name}
        name={name}
        value={selectedTime}
        onChange={(event) => onChange(event.target.value)}
        {...getErrorProps(name, error)}
      >
        <option value="">Choose</option>
        {isTaken && (
          <option value={selectedTime}>{selectedTime} (not free)</option>
        )}
        {times.map((time) => (
          <option key={time} value={time}>
            {describeTime ? `${time} (${describeTime(time)})` : time}
          </option>
        ))}
      </select>
    </FormField>
  );
}
