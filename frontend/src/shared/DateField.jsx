export default function DateField({ date, onDateChange }) {
  return (
    <div className="field">
      <label htmlFor="date">Date</label>
      <input
        id="date"
        type="date"
        required
        value={date}
        onChange={(event) => onDateChange(event.target.value)}
      />
    </div>
  );
}
