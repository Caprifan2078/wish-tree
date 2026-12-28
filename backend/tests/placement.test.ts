import { expect, it } from 'vitest';
import { defaultSpotForSlot } from '../shared/placement';

it('spreads default spots across the tree', () => {
  const spots = Array.from({ length: 12 }, (_, slot) => defaultSpotForSlot(slot));
  expect(new Set(spots.map((s) => s.t.toFixed(3))).size).toBe(spots.length);
  expect(spots.every((s) => s.t >= 0.2 && s.t <= 0.82)).toBe(true);
  expect(spots.every((s) => s.angle >= 0 && s.angle < Math.PI * 2)).toBe(true);
  expect(defaultSpotForSlot(7)).toEqual(defaultSpotForSlot(7));
});
