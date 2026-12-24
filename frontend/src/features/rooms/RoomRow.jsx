import { Link } from 'react-router';
import FreeTimes from './FreeTimes.jsx';
import { describeEquipment } from './equipment.js';
import { SLOT_STATUS } from './slotStatus.js';

export default function RoomRow({ roomDay }) {
  const { room, slots } = roomDay;
  const hasFreeTime = slots.some(({ status }) => status === SLOT_STATUS.FREE);

  return (
    <article className="room-row">
      <div>
        <h3>{room.name}</h3>
        <p>
          {room.location}, up to {room.capacity} people
        </p>
        <p className="quiet">{describeEquipment(room)}</p>
      </div>
      <FreeTimes slots={slots} />
      <Link
        className={hasFreeTime ? 'button-link' : 'button-link button-quiet'}
        to={`/rooms/${room.id}`}
      >
        {hasFreeTime ? `Book ${room.name}` : `See ${room.name}`}
      </Link>
    </article>
  );
}
