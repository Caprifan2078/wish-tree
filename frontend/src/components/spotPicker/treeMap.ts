import type { WishSpot } from '../../../../backend/shared/types';
import { normalizeAngle } from '../../../../backend/shared/wish';

export const MAP_WIDTH = 360;
export const MAP_HEIGHT = 240;
export const TREE_CENTER = MAP_WIDTH / 2;
const TREE_TOP = 18;
const TREE_BOTTOM = 208;
const TREE_HEIGHT = TREE_BOTTOM - TREE_TOP;
const QUARTER_TURN = Math.PI / 2;

export const TREE_SIDES = [
  { label: 'Спереди', angle: QUARTER_TURN },
  { label: 'Справа', angle: 0 },
  { label: 'Сзади', angle: 3 * QUARTER_TURN },
  { label: 'Слева', angle: 2 * QUARTER_TURN },
] as const;

export const TREE_TIERS = [
  { top: 146, bottom: 208, half: 84, fill: '#14513a' },
  { top: 108, bottom: 168, half: 68, fill: '#196246' },
  { top: 74, bottom: 130, half: 52, fill: '#1f7453' },
  { top: 44, bottom: 94, half: 36, fill: '#268560' },
  { top: 18, bottom: 60, half: 22, fill: '#2f966e' },
];

export interface MapPoint {
  x: number;
  y: number;
}

function treeHalfWidth(y: number): number {
  let width = 3;
  for (const tier of TREE_TIERS) {
    if (y >= tier.top && y <= tier.bottom) {
      width = Math.max(width, tier.half * ((y - tier.top) / (tier.bottom - tier.top)));
    }
  }
  return width;
}

export function sideForAngle(angle: number) {
  const index = Math.floor(normalizeAngle(TREE_SIDES[0].angle + QUARTER_TURN / 2 - angle) / QUARTER_TURN);
  return TREE_SIDES[index]!;
}

export function projectSpot(spot: WishSpot, viewAngle: number): MapPoint | null {
  const offset = viewAngle - spot.angle;
  // Allow for rounding at the left and right edges of the visible hemisphere.
  if (Math.cos(offset) < -1e-10) return null;
  const y = TREE_BOTTOM - spot.t * TREE_HEIGHT;
  return { x: TREE_CENTER + Math.sin(offset) * treeHalfWidth(y) * 0.86, y };
}

export function spotAtPoint(point: MapPoint, viewAngle: number): WishSpot {
  const y = Math.max(TREE_TOP, Math.min(TREE_BOTTOM, point.y));
  const horizontal = (point.x - TREE_CENTER) / (treeHalfWidth(y) * 0.86);
  const offset = Math.asin(Math.max(-1, Math.min(1, horizontal)));
  return { t: (TREE_BOTTOM - y) / TREE_HEIGHT, angle: normalizeAngle(viewAngle - offset) };
}

export function isOnTree(point: MapPoint): boolean {
  return point.y >= TREE_TOP && point.y <= TREE_BOTTOM && Math.abs(point.x - TREE_CENTER) <= treeHalfWidth(point.y);
}
