import { expect, it } from 'vitest';
import { projectSpot, spotAtPoint } from '../src/components/spotPicker/treeMap';

it('projects occupied spots on the visible half as the tree turns', () => {
  const front = { t: 0.4, angle: Math.PI / 2 };
  const back = { t: front.t, angle: 3 * Math.PI / 2 };
  const firstView = projectSpot(front, Math.PI / 2);
  expect(firstView).toMatchObject({ x: 180 });
  expect(projectSpot(back, Math.PI / 2)).toBeNull();
  expect(projectSpot(front, Math.PI / 2 + 0.4)?.x).toBeGreaterThan(180);
  expect(projectSpot(front, 3 * Math.PI / 2)).toBeNull();
  expect(projectSpot(back, 3 * Math.PI / 2)).toEqual(firstView);
});

it('places a toy at the point selected on a rotated tree, including across angle zero', () => {
  const viewAngle = 0.15;
  for (const angle of [0, Math.PI * 2 - 0.2, 0.85]) {
    const spot = { t: 0.25, angle };
    const point = projectSpot(spot, viewAngle);
    expect(point).not.toBeNull();
    const picked = spotAtPoint(point!, viewAngle);
    expect(picked.t).toBeCloseTo(spot.t);
    expect(Math.cos(picked.angle - spot.angle)).toBeCloseTo(1);
    expect(Math.sin(picked.angle - spot.angle)).toBeCloseTo(0);
  }
});
