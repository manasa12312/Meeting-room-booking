import { Link } from 'react-router';
import RoomPlan from './RoomPlan.jsx';
import { EQUIPMENT } from './equipment.js';

export default function RoomCard({ room }) {
  const roomEquipment = EQUIPMENT.filter(({ key }) => room[key]);

  return (
    <article className="room-card">
      <RoomPlan room={room} />
      <div className="room-card-details">
        <h3>{room.name}</h3>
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
        <Link to={`/rooms/${room.id}`}>See times for {room.name}</Link>
      </div>
    </article>
  );
}
