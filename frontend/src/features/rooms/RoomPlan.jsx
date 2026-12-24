const PLAN_HEIGHT = 96;
/** Wide enough for the largest room, so a bigger room is also drawn bigger. */
const DRAWING_WIDTH = 208;
const SEAT_WIDTH = 13;
const CHAIR_WIDTH = 8;
const TABLE_HEIGHT = 22;
const CHAIR_DISTANCE = 8;
const SPACE_AROUND_TABLE = 26;
const DOOR_WIDTH = 16;

/**
 * A sketch drawn from the room's details: one chair per person, a display on the left
 * wall, a camera next to it and a whiteboard on the top wall. The door is only there to
 * make it read as a room. It is hidden from screen readers, as the page says it in words.
 */
export default function RoomPlan({ room }) {
  const seatsAbove = Math.ceil(room.capacity / 2);
  const seatsBelow = room.capacity - seatsAbove;
  const tableWidth = seatsAbove * SEAT_WIDTH + SEAT_WIDTH / 2;
  const roomWidth = tableWidth + 2 * SPACE_AROUND_TABLE;
  const drawingWidth = Math.max(DRAWING_WIDTH, roomWidth + 4);
  const left = (drawingWidth - roomWidth) / 2;
  const right = left + roomWidth;
  const top = 3;
  const bottom = PLAN_HEIGHT - 3;
  const centerX = drawingWidth / 2;
  const centerY = PLAN_HEIGHT / 2;
  const chairOffset = TABLE_HEIGHT / 2 + CHAIR_DISTANCE;
  const doorEnd = right - 5;
  const doorStart = doorEnd - DOOR_WIDTH;

  return (
    <svg
      className="room-plan"
      viewBox={`0 0 ${drawingWidth} ${PLAN_HEIGHT}`}
      preserveAspectRatio="xMinYMid"
      aria-hidden="true"
    >
      <path
        className="room-plan-walls"
        d={`M ${doorStart} ${bottom} H ${left} V ${top} H ${right} V ${bottom} H ${doorEnd}`}
      />
      <path
        className="room-plan-door"
        d={`M ${doorEnd} ${bottom} V ${bottom - DOOR_WIDTH} A ${DOOR_WIDTH} ${DOOR_WIDTH} 0 0 0 ${doorStart} ${bottom}`}
      />
      <rect
        className="room-plan-table"
        x={centerX - tableWidth / 2}
        y={centerY - TABLE_HEIGHT / 2}
        width={tableWidth}
        height={TABLE_HEIGHT}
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
        <path
          className="room-plan-display"
          d={`M ${left + 5} ${centerY - 15} V ${centerY + 15}`}
        />
      )}
      {room.hasVideoCall && (
        <circle
          className="room-plan-camera"
          cx={left + 11}
          cy={centerY}
          r="2.5"
        />
      )}
      {room.hasWhiteboard && (
        <path
          className="room-plan-whiteboard"
          d={`M ${centerX - 20} ${top + 5} H ${centerX + 20}`}
        />
      )}
    </svg>
  );
}

/** Draws the chairs as one dashed line, where every dash is a chair. */
function ChairRow({ seats, centerX, y }) {
  if (seats === 0) return null;
  const gap = SEAT_WIDTH - CHAIR_WIDTH;
  const rowWidth = seats * SEAT_WIDTH - gap;

  return (
    <path
      className="room-plan-chairs"
      d={`M ${centerX - rowWidth / 2} ${y} h ${rowWidth}`}
      strokeDasharray={`${CHAIR_WIDTH} ${gap}`}
    />
  );
}
