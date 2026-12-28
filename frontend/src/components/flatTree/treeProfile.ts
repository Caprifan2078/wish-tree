import type { WishSpot } from '../../../../backend/shared/types';

export const TIERS = [
  { apexY: 520, baseY: 918, half: 372, lobes: 9 },
  { apexY: 420, baseY: 810, half: 328, lobes: 8 },
  { apexY: 322, baseY: 698, half: 278, lobes: 7 },
  { apexY: 228, baseY: 584, half: 222, lobes: 6 },
  { apexY: 145, baseY: 468, half: 164, lobes: 5 },
  { apexY: 78, baseY: 352, half: 104, lobes: 4 },
];

function flatHalfWidth(y: number): number {
  let w = 0;
  for (const t of TIERS) {
    if (y >= t.apexY && y <= t.baseY) {
      w = Math.max(w, t.half * ((y - t.apexY) / (t.baseY - t.apexY)));
    }
  }
  return w;
}

const FLAT_ORNAMENT_TOP_Y = 160;
const FLAT_ORNAMENT_BOTTOM_Y = 845;

export function flatOrnamentPlacement(spot: WishSpot): { left: number; top: number } {
  const t = Math.max(0, Math.min(1, spot.t));
  const y = FLAT_ORNAMENT_BOTTOM_Y - t * (FLAT_ORNAMENT_BOTTOM_Y - FLAT_ORNAMENT_TOP_Y);
  const x = 500 + Math.cos(spot.angle) * flatHalfWidth(y) * 0.86;
  return { left: (x / 1000) * 100, top: (y / 1100) * 100 };
}
