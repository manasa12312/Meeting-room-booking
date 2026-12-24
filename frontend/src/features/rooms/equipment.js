/** The equipment a room can have. Each key matches a field the backend sends. */
export const EQUIPMENT = [
  { key: 'hasDisplay', label: 'Display' },
  { key: 'hasWhiteboard', label: 'Whiteboard' },
  { key: 'hasVideoCall', label: 'Video call setup' },
];

export function describeEquipment(room) {
  const labels = EQUIPMENT.filter(({ key }) => room[key]).map(
    ({ label }) => label,
  );
  return labels.join(', ') || 'No equipment';
}
