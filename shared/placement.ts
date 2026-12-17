import type { RankId } from './types';

/** World-space Y range used for hanging ornaments on the 3D tree. */
export const ORNAMENT_Y_MIN = 1.44;
export const ORNAMENT_Y_MAX = 6.84;

/** Vertical band (0 = very bottom, 1 = crown) for each rank. */
export const RANK_BANDS: Record<RankId, readonly [number, number]> = {
  recruit: [0.0, 0.1],
  militia: [0.1, 0.2],
  guard: [0.24, 0.38],
  senior_guard: [0.4, 0.55],
  elite_guard: [0.6, 0.82],
  chieftain: [0.88, 0.88],
  tsar: [1.0, 1.0],
};

export type SpecialTier = 'crown' | 'below-star' | null;

/**
 * Default free placement for a wish without a manually chosen spot.
 * Spreads ornaments pseudo-randomly over the whole tree with no rank hierarchy.
 */
export function defaultSpotForSlot(slot: number): { t: number; angle: number } {
  const s = Math.max(0, Math.floor(slot)) + 1;
  const frac = (s * 0.6180339887498949) % 1;
  return {
    t: 0.22 + frac * 0.58,
    angle: (s * 2.399963229728653) % (Math.PI * 2),
  };
}

export interface RankPlacement {
  /** Normalized vertical position: 0 = lowest branches, 1 = crown right under the star. */
  t: number;
  /** Reserved top placement for the two highest roles. */
  special: SpecialTier;
  /** -1 / 1 for additional holders of a crown role, 0 for the single front spot. */
  side: number;
}

/**
 * Deterministic vertical placement by clan rank. rankIndex is the index of this wish among
 * wishes of the same rank (sorted by slot), so multiple holders spread inside their band.
 * `tsar` gets the crown spot at the very top (under the star); `chieftain` gets the spot below it.
 */
export function placementForRank(rank: RankId, slot: number, rankIndex = 0): RankPlacement {
  const idx = Math.max(0, Math.floor(rankIndex));
  if (rank === 'tsar') {
    if (idx === 0) return { t: 1, special: 'crown', side: 0 };
    const seed = ((Math.max(0, slot) + 1) * 0.6180339887498949) % 1;
    return {
      t: Math.max(0.93, 1 - idx * 0.03),
      special: 'crown',
      side: seed > 0.5 ? 1 : -1,
    };
  }
  if (rank === 'chieftain') {
    if (idx === 0) return { t: 0.88, special: 'below-star', side: 0 };
    const seed = ((Math.max(0, slot) + 2) * 0.6180339887498949) % 1;
    return {
      t: Math.max(0.8, 0.88 - idx * 0.03),
      special: 'below-star',
      side: seed > 0.5 ? 1 : -1,
    };
  }
  const [lo, hi] = RANK_BANDS[rank] ?? RANK_BANDS.recruit;
  const frac = idx <= 0 ? 0.5 : (idx * 0.6180339887498949) % 1;
  return { t: lo + frac * (hi - lo), special: null, side: 0 };
}
