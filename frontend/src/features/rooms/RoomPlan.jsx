import { useState } from 'react';
import { PLAN_HEIGHT, getPlanParts, getPlanWidth } from './roomPlanParts.js';

// Makes thin parts easier to point at, and leaves no gaps between the chairs.
const POINTING_MARGIN = 3;

/**
 * A small floor plan drawn from the room's details. Pointing at a part says what it is.
 * The page also says the same in words, for people who cannot see or point at it.
 */
export default function RoomPlan({ room }) {
  const [pointedPart, setPointedPart] = useState(null);
  const planWidth = getPlanWidth(room);

  return (
    <div className="room-plan">
      <svg
        viewBox={`0 0 ${planWidth} ${PLAN_HEIGHT}`}
        role="img"
        aria-label={`Floor plan of ${room.name}`}
      >
        {getPlanParts(room).map((part) => (
          <g
            key={part.id}
            aria-label={part.label}
            onMouseEnter={() => setPointedPart(part)}
            onMouseLeave={() => setPointedPart(null)}
          >
            <rect
              className="room-plan-pointing-area"
              x={part.x - POINTING_MARGIN}
              y={part.y - POINTING_MARGIN}
              width={part.width + 2 * POINTING_MARGIN}
              height={part.height + 2 * POINTING_MARGIN}
            />
            <rect
              className={`room-plan-${part.kind}`}
              x={part.x}
              y={part.y}
              width={part.width}
              height={part.height}
              rx={part.cornerRadius}
            />
          </g>
        ))}
      </svg>
      {pointedPart && <PartLabel part={pointedPart} planWidth={planWidth} />}
    </div>
  );
}

function PartLabel({ part, planWidth }) {
  const left = ((part.x + part.width / 2) / planWidth) * 100;
  const top = ((part.y - POINTING_MARGIN) / PLAN_HEIGHT) * 100;

  return (
    <span
      role="tooltip"
      className="room-plan-label"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        // Shifting it by the same share keeps it inside the plan, even at a wall.
        translate: `-${left}% -100%`,
      }}
    >
      {part.label}
    </span>
  );
}
