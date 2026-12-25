import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { BIRCH, MAPLE } from '../../test/sampleRooms.js';
import RoomPlan from './RoomPlan.jsx';

const OAK = { ...MAPLE, name: 'Oak', capacity: 12, hasVideoCall: true };

test.each([
  'Display',
  'Video call camera',
  'Whiteboard',
  'Table for 12 people',
])('says what a part is while pointing at it: %s', async (label) => {
  render(<RoomPlan room={OAK} />);

  await userEvent.hover(screen.getByLabelText(label));
  expect(screen.getByRole('tooltip')).toHaveTextContent(label);

  await userEvent.unhover(screen.getByLabelText(label));
  expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
});

test('draws one chair per person and says how many there are', async () => {
  render(<RoomPlan room={OAK} />);

  const chairs = screen.getAllByLabelText('12 chairs');
  await userEvent.hover(chairs.at(-1));

  expect(chairs).toHaveLength(12);
  expect(screen.getByRole('tooltip')).toHaveTextContent('12 chairs');
});

test('leaves out the equipment that the room does not have', () => {
  render(<RoomPlan room={BIRCH} />);

  expect(screen.getAllByLabelText('2 chairs')).toHaveLength(2);
  expect(screen.queryByLabelText('Display')).not.toBeInTheDocument();
  expect(screen.queryByLabelText('Video call camera')).not.toBeInTheDocument();
  expect(screen.queryByLabelText('Whiteboard')).not.toBeInTheDocument();
});
