export const TREE_BASE_Y = 1.15;
export const TREE_TOP_Y = 7.55;
const TREE_BOTTOM_RADIUS = 2.55;

/** Approximate outer silhouette of the tree, used to hang ornaments and lights. */
export function treeSurfaceRadius(y: number): number {
  const t = Math.max(0, Math.min(1, (y - TREE_BASE_Y) / (TREE_TOP_Y - TREE_BASE_Y)));
  return 0.18 + TREE_BOTTOM_RADIUS * Math.pow(1 - t, 0.9);
}
