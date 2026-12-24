const PLAN_HEIGHT = 112;
const MIN_PLAN_WIDTH = 256;
const SEAT_WIDTH = 17;
const TABLE_HEIGHT = 34;
const TABLE_MARGIN = 16;
const CHAIR_DISTANCE = 11;
const WALL_GAP = 8;

/**
 * A small floor plan drawn from the room's details: one chair per person, a display on
 * the left wall, a camera next to it and a whiteboard on the top wall.
 * It is hidden from screen readers, because the page says the same in words.
 */
export default function RoomPlan({ room }) {
  const seatsAbove = Math.ceil(room.capacity / 2);
  const seatsBelow = room.capacity - seatsAbove;
  const tableWidth = seatsAbove * SEAT_WIDTH + TABLE_MARGIN;
  const planWidth = Math.max(MIN_PLAN_WIDTH, tableWidth + 4 * TABLE_MARGIN);
  const centerX = planWidth / 2;
  const centerY = PLAN_HEIGHT / 2;
  const chairOffset = TABLE_HEIGHT / 2 + CHAIR_DISTANCE;

  return (
    <svg
      className="room-plan"
      viewBox={`0 0 ${planWidth} ${PLAN_HEIGHT}`}
      aria-hidden="true"
    >
      <rect
        className="room-plan-table"
        x={centerX - tableWidth / 2}
        y={centerY - TABLE_HEIGHT / 2}
        width={tableWidth}
        height={TABLE_HEIGHT}
        rx="7"
      />
      <ChairRow
        seats={seatsAbove}
        centerX={centerX}
        y={centerY - chairOffset}
      />
      <ChairRow
        seats={seatsBelow}
        centerX={centerX}
        y={centerY + chairOffset}
      />
      {room.hasDisplay && (
        <rect
          className="room-plan-display"
          x={WALL_GAP}
          y={centerY - 22}
          width="5"
          height="44"
          rx="2"
        />
      )}
      {room.hasVideoCall && (
        <circle className="room-plan-camera" cx="22" cy={centerY} r="4" />
      )}
      {room.hasWhiteboard && (
        <rect
          className="room-plan-whiteboard"
          x={centerX - 35}
          y={WALL_GAP}
          width="70"
          height="6"
          rx="2"
        />
      )}
    </svg>
  );
}

/** Draws the chairs as one dotted line, where every dot is a chair. */
function ChairRow({ seats, centerX, y }) {
  if (seats === 0) return null;
  const distanceToEnds = ((seats - 1) * SEAT_WIDTH) / 2;

  return (
    <path
      className="room-plan-chairs"
      d={`M ${centerX - distanceToEnds} ${y} H ${centerX + distanceToEnds + 0.1}`}
      strokeDasharray={`0 ${SEAT_WIDTH}`}
    />
  );
}
