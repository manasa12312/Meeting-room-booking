import DateField from '../../shared/DateField.jsx';
import { EQUIPMENT } from './equipment.js';

export default function RoomFilters({ date, onDateChange, filters, onChange }) {
  function handleEquipmentToggle(equipmentKey) {
    const isPicked = filters.requiredEquipment.includes(equipmentKey);
    const requiredEquipment = isPicked
      ? filters.requiredEquipment.filter((key) => key !== equipmentKey)
      : [...filters.requiredEquipment, equipmentKey];
    onChange({ ...filters, requiredEquipment });
  }

  return (
    <search className="room-filters">
      <DateField date={date} onDateChange={onDateChange} />

      <div className="field">
        <label htmlFor="room-capacity">Number of people</label>
        <input
          id="room-capacity"
          type="number"
          min="1"
          value={filters.minCapacity}
          onChange={(event) =>
            onChange({ ...filters, minCapacity: event.target.value })
          }
        />
      </div>

      <div className="field room-search">
        <label htmlFor="room-search">Name or location</label>
        <input
          id="room-search"
          type="search"
          value={filters.searchText}
          onChange={(event) =>
            onChange({ ...filters, searchText: event.target.value })
          }
        />
      </div>

      <fieldset>
        <legend>Equipment needed</legend>
        <div className="equipment-choices">
          {EQUIPMENT.map(({ key, label }) => (
            <label key={key} className="equipment-choice">
              <input
                type="checkbox"
                checked={filters.requiredEquipment.includes(key)}
                onChange={() => handleEquipmentToggle(key)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </search>
  );
}
