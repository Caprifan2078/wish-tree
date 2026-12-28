import { defaultSpotForSlot, ORNAMENT_Y_MAX, ORNAMENT_Y_MIN } from '../../../../backend/shared/placement';
import { badgeInfo, type PublicWish, type WishSpot } from '../../../../backend/shared/types';
import { treeSurfaceRadius } from './treeProfile';

export interface OrnamentPlacement {
  x: number;
  y: number;
  z: number;
  angle: number;
}

/**
 * Pulls larger ornaments deeper into the crown so they sit on the branches
 * instead of dangling past the silhouette in front of the wall behind the tree.
 */
export function ornamentRadialInset(wish: Pick<PublicWish, 'badge' | 'shape'>): number {
  if (wish.badge !== 'none') {
    return badgeInfo(wish.badge).kind === 'figurine' ? 0.18 : 0.12;
  }
  if (wish.shape === 'crystal') return 0.08;
  return 0.03;
}

/**
 * Places an ornament at the manually chosen spot, or at a neutral deterministic
 * spot spread across the tree when the user did not pick one.
 */
export function ornamentPlacement(
  slot: number,
  spot: WishSpot | null = null,
  radialInset = 0,
): OrnamentPlacement {
  const chosen = spot ?? defaultSpotForSlot(slot);
  const t = Math.max(0, Math.min(1, chosen.t));
  const y = ORNAMENT_Y_MIN + t * (ORNAMENT_Y_MAX - ORNAMENT_Y_MIN);
  const angle = chosen.angle;
  // keep ornaments in front of the branch cards so needles never draw over them
  const r = Math.max(0.12, treeSurfaceRadius(y) + 0.24 + Math.max(0, radialInset) * 0.55);
  return {
    x: Math.cos(angle) * r,
    y,
    z: Math.sin(angle) * r,
    angle,
  };
}

export interface OrnamentSwing {
  velocity: number;
  delta: number;
}
