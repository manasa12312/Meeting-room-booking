import FormField from '../../shared/FormField.jsx';
import { getErrorProps } from '../../shared/fieldErrorProps.js';

export default function TimeSelect({
  name,
  label,
  times,
  selectedTime,
  error,
  onChange,
}) {
  return (
    <FormField id={name} label={label} error={error}>
      <select
        id={name}
        name={name}
        value={selectedTime}
        onChange={onChange}
        {...getErrorProps(name, error)}
      >
        <option value="">Choose</option>
        {times.map((time) => (
          <option key={time}>{time}</option>
        ))}
      </select>
    </FormField>
  );
}
