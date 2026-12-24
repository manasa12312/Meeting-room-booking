import { Link, useNavigate } from 'react-router';
import DayStrip from './DayStrip.jsx';
import RoomPlan from './RoomPlan.jsx';
import { EQUIPMENT } from './equipment.js';
import { describeFreeTime } from './timeline.js';

export default function RoomRow({ roomDay }) {
  const { room, slots } = roomDay;
  const navigate = useNavigate();
  const roomEquipment = EQUIPMENT.filter(({ key }) => room[key]);
  const roomUrl = `/rooms/${room.id}`;

  return (
    <article className="room-row">
      <div className="room-row-plan">
        <RoomPlan room={room} />
      </div>
      <div className="room-row-details">
        <h3>
          <Link to={roomUrl}>{room.name}</Link>
        </h3>
        <p>
          {room.location}, up to {room.capacity} people
        </p>
        {roomEquipment.length === 0 ? (
          <p className="equipment-list">No equipment</p>
        ) : (
          <ul className="equipment-list" aria-label="Equipment">
            {roomEquipment.map(({ key, label }) => (
              <li key={key}>{label}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="room-row-day">
        <DayStrip
          label={`Times for ${room.name}`}
          slots={slots}
          onPickTimes={(pickedTimes) =>
            navigate(roomUrl, { state: pickedTimes })
          }
        />
        <p className="free-time">{describeFreeTime(slots)}</p>
      </div>
    </article>
  );
}
