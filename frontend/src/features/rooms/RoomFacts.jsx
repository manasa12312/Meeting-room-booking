import RoomPlan from './RoomPlan.jsx';
import { EQUIPMENT } from './equipment.js';

export default function RoomFacts({ room }) {
  return (
    <section className="room-facts" aria-labelledby="facts-heading">
      <h3 id="facts-heading">In the room</h3>
      <RoomPlan room={room} />
      <dl>
        <div>
          <dt>Seats</dt>
          <dd>{room.capacity}</dd>
        </div>
        {EQUIPMENT.map(({ key, label }) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>{room[key] ? 'Yes' : 'No'}</dd>
          </div>
        ))}
      </dl>
      <p className="quiet">The drawing is a sketch, not the exact layout.</p>
    </section>
  );
}
