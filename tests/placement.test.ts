import { describe, expect, it } from 'vitest';
import { defaultSpotForSlot, placementForRank, RANK_BANDS } from '../shared/placement';
import { RANKS, RANK_IDS, rankInfo, rankLevel } from '../shared/types';

describe('clan ranks', () => {
  it('keeps all seven ranks in bottom-to-top order', () => {
    expect([...RANK_IDS]).toEqual([
      'recruit',
      'militia',
      'guard',
      'senior_guard',
      'elite_guard',
      'chieftain',
      'tsar',
    ]);
    for (let i = 1; i < RANKS.length; i++) {
      expect(rankLevel(RANKS[i].id)).toBeGreaterThan(rankLevel(RANKS[i - 1].id));
    }
    expect(rankInfo('unknown').id).toBe('recruit');
  });

  it('places regular ranks from bottom to almost the top', () => {
    const order = ['recruit', 'militia', 'guard', 'senior_guard', 'elite_guard'] as const;
    const positions = order.map((rank) => placementForRank(rank, 0, 0).t);
    for (let i = 1; i < positions.length; i++) {
      expect(positions[i]).toBeGreaterThan(positions[i - 1]);
    }
    expect(positions[0]).toBeLessThan(0.2);
    expect(positions[positions.length - 1]).toBeGreaterThan(0.6);
    expect(positions[positions.length - 1]).toBeLessThanOrEqual(RANK_BANDS.elite_guard[1]);
  });

  it('gives tsar the crown spot and chieftain the reserved spot below the star', () => {
    const tsar = placementForRank('tsar', 0, 0);
    const chieftain = placementForRank('chieftain', 0, 0);
    expect(tsar).toMatchObject({ t: 1, special: 'crown', side: 0 });
    expect(chieftain).toMatchObject({ t: 0.88, special: 'below-star', side: 0 });
    expect(tsar.t).toBeGreaterThan(chieftain.t);
  });

  it('spreads multiple holders of a rank without overlapping their slots', () => {
    const holders = [0, 1, 2, 3].map((idx) => placementForRank('guard', idx, idx).t);
    expect(new Set(holders).size).toBe(holders.length);
    const extraTsars = [1, 2].map((idx) => placementForRank('tsar', idx, idx));
    expect(extraTsars.every((p) => p.special === 'crown' && p.side !== 0)).toBe(true);
    expect(extraTsars.every((p) => p.t < 1 && p.t > 0.9)).toBe(true);
  });

  it('spreads default spots across the tree without any rank hierarchy', () => {
    const spots = Array.from({ length: 12 }, (_, slot) => defaultSpotForSlot(slot));
    expect(new Set(spots.map((s) => s.t.toFixed(3))).size).toBe(spots.length);
    expect(spots.every((s) => s.t >= 0.2 && s.t <= 0.82)).toBe(true);
    expect(spots.every((s) => s.angle >= 0 && s.angle < Math.PI * 2)).toBe(true);
    expect(defaultSpotForSlot(7)).toEqual(defaultSpotForSlot(7));
  });
});
