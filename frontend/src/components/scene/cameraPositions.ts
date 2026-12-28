export function homeCameraPosition(): [number, number, number] {
  const aspect =
    typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) : 1.6;
  let distance = 16.3;
  let height = 4.85;
  if (aspect < 0.8) {
    distance = 20.2;
    height = 5.3;
  } else if (aspect < 1.2) {
    distance = 18.2;
    height = 5.15;
  } else if (aspect > 1.95) {
    distance = 15.2;
    height = 4.7;
  }
  return [0, height, distance];
}

/** Camera framing for the hidden pub behind the «ГОБЛИНСКИЙ ПУНШ» sign. */
export const BAR_TARGET: [number, number, number] = [0, 2.75, -1.2];
export function barCameraPosition(): [number, number, number] {
  const aspect =
    typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) : 1.6;
  if (aspect < 0.8) return [0, 3.35, 15.8];
  if (aspect < 1.2) return [0, 3.15, 13.6];
  return [0, 2.9, 11.4];
}

/** Opening shot: start a bit further out and off to the side, then glide in to the tree. */
export function introCameraPosition(): [number, number, number] {
  const [hx, hy, hz] = homeCameraPosition();
  const angle = -0.34;
  const scale = 1.3;
  const x = (hx * Math.cos(angle) + hz * Math.sin(angle)) * scale;
  const z = (-hx * Math.sin(angle) + hz * Math.cos(angle)) * scale;
  return [x, hy + 1.35, z];
}

export const HOME_TARGET: [number, number, number] = [0, 4.1, 0];
export const ROOM_TREE_SCALE = 0.82;
