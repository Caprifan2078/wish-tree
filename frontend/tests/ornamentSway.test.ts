import { expect, it } from 'vitest';
import { advanceOrnamentSway } from '../src/components/tree/ornamentSway';

it('keeps drag-induced sway bounded through slow frames and settles after a pause', () => {
  const sway = { angle: 0, velocity: 0 };
  for (let frame = 0; frame < 10; frame++) advanceOrnamentSway(sway, 0.34, 1 / 60);
  expect(sway.angle).toBeGreaterThan(0.1);

  for (let frame = 0; frame < 8; frame++) {
    advanceOrnamentSway(sway, 0, 0.3);
    expect(Math.abs(sway.angle)).toBeLessThan(0.34);
  }

  advanceOrnamentSway(sway, 0, 10);
  expect(sway.angle).toBeCloseTo(0, 6);
  expect(sway.velocity).toBeCloseTo(0, 6);
});
