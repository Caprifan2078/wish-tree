/** World-space Y range used for hanging ornaments on the 3D tree. */
export const ORNAMENT_Y_MIN = 1.44;
export const ORNAMENT_Y_MAX = 6.84;

/** Spreads wishes without a manually chosen spot across the tree. */
export function defaultSpotForSlot(slot: number): { t: number; angle: number } {
  const s = Math.max(0, Math.floor(slot)) + 1;
  const frac = (s * 0.6180339887498949) % 1;
  return {
    t: 0.22 + frac * 0.58,
    angle: (s * 2.399963229728653) % (Math.PI * 2),
  };
}
