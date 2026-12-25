export const PLAN_HEIGHT = 112;
const MIN_PLAN_WIDTH = 256;
const SEAT_WIDTH = 17;
const CHAIR_SIZE = 11;
const CHAIR_DISTANCE = 11;
const TABLE_HEIGHT = 34;
const TABLE_MARGIN = 16;
const WALL_GAP = 8;

export function getPlanWidth(room) {
  return Math.max(MIN_PLAN_WIDTH, getTableWidth(room) + 4 * TABLE_MARGIN);
}

/** Every part of the floor plan, with its place and the words that say what it is. */
export function getPlanParts(room) {
  const centerX = getPlanWidth(room) / 2;
  const centerY = PLAN_HEIGHT / 2;
  const tableWidth = getTableWidth(room);

  const table = {
    id: 'table',
    kind: 'table',
    label: `Table for ${room.capacity} people`,
    x: centerX - tableWidth / 2,
    y: centerY - TABLE_HEIGHT / 2,
    width: tableWidth,
    height: TABLE_HEIGHT,
    cornerRadius: 7,
  };
  const display = {
    id: 'display',
    kind: 'display',
    label: 'Display',
    x: WALL_GAP,
    y: centerY - 22,
    width: 5,
    height: 44,
    cornerRadius: 2,
  };
  const camera = {
    id: 'camera',
    kind: 'camera',
    label: 'Video call camera',
    x: 18,
    y: centerY - 4,
    width: 8,
    height: 8,
    cornerRadius: 4,
  };
  const whiteboard = {
    id: 'whiteboard',
    kind: 'whiteboard',
    label: 'Whiteboard',
    x: centerX - 35,
    y: WALL_GAP,
    width: 70,
    height: 6,
    cornerRadius: 2,
  };

  return [
    table,
    ...getChairs(room, centerX, centerY),
    room.hasDisplay && display,
    room.hasVideoCall && camera,
    room.hasWhiteboard && whiteboard,
  ].filter(Boolean);
}

function getTableWidth(room) {
  return countSeatsAbove(room) * SEAT_WIDTH + TABLE_MARGIN;
}

function countSeatsAbove(room) {
  return Math.ceil(room.capacity / 2);
}

/** One chair per person, half of them on each side of the table. */
function getChairs(room, centerX, centerY) {
  const seatsAbove = countSeatsAbove(room);
  const rowOffset = TABLE_HEIGHT / 2 + CHAIR_DISTANCE;

  return Array.from({ length: room.capacity }, (_, seat) => {
    const isAbove = seat < seatsAbove;
    const seatsInRow = isAbove ? seatsAbove : room.capacity - seatsAbove;
    const seatInRow = isAbove ? seat : seat - seatsAbove;
    const chairX = centerX + (seatInRow - (seatsInRow - 1) / 2) * SEAT_WIDTH;
    const chairY = isAbove ? centerY - rowOffset : centerY + rowOffset;

    return {
      id: `chair-${seat + 1}`,
      kind: 'chair',
      label: `${room.capacity} chairs`,
      x: chairX - CHAIR_SIZE / 2,
      y: chairY - CHAIR_SIZE / 2,
      width: CHAIR_SIZE,
      height: CHAIR_SIZE,
      cornerRadius: CHAIR_SIZE / 2,
    };
  });
}
