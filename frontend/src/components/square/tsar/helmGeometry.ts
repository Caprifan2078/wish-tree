import * as THREE from 'three';

// The king's helm from the Chivalry 2 reference: a pointed hounskull bascinet with the visor
// raised. Profile (radius, height) digitised from the screenshots: narrow jaw, widest at the
// temples/brow, then a smooth convex ogive up to a sharp point at 2.152. Monotone cubic Hermite
// interpolation keeps the silhouette free of polygonal kinks.
export const HELM_ZC = -0.01;
const HELM_PROFILE: Array<[number, number]> = [
  [0.186, 1.5],
  [0.192, 1.56],
  [0.199, 1.63],
  [0.205, 1.7],
  [0.2085, 1.745],
  [0.209, 1.77],
  [0.2078, 1.8],
  [0.203, 1.845],
  [0.194, 1.9],
  [0.18, 1.955],
  [0.161, 2.008],
  [0.137, 2.055],
  [0.108, 2.095],
  [0.072, 2.126],
  [0.036, 2.144],
  [0.0, 2.152],
];
function hermiteSlopes(p: Array<[number, number]>): number[] {
  const n = p.length;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][0] - p[i][0]) / (p[i + 1][1] - p[i][1]));
  const m = new Array<number>(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const h0 = p[i][1] - p[i - 1][1];
      const h1 = p[i + 1][1] - p[i][1];
      const w1 = 2 * h1 + h0;
      const w2 = h1 + 2 * h0;
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return m;
}
const HELM_SLOPES = hermiteSlopes(HELM_PROFILE);
export function helmRadiusAt(y: number): number {
  const p = HELM_PROFILE;
  if (y <= p[0][1]) return p[0][0];
  if (y >= p[p.length - 1][1]) return 0;
  let i = 1;
  while (i < p.length - 1 && y > p[i][1]) i++;
  const y0 = p[i - 1][1];
  const y1 = p[i][1];
  const h = y1 - y0;
  const t = (y - y0) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * p[i - 1][0] +
    (t3 - 2 * t2 + t) * h * HELM_SLOPES[i - 1] +
    (-2 * t3 + 3 * t2) * p[i][0] +
    (t3 - t2) * h * HELM_SLOPES[i]
  );
}
// half-angle of the face opening cut out of the skull: widest at the brow, pinching in at the jaw
function faceOpenAt(y: number): number {
  const t = Math.min(1, Math.max(0, (y - 1.5) / 0.3));
  return 0.62 + 0.16 * t ** 0.85;
}

// Skull: one lathe-like shell around the head with a face cut-out below the brow and a pointed
// crown that runs just inside the raised visor.
export function buildSkull(): THREE.BufferGeometry {
  const N = 72;
  const rows: Array<{ y: number; r: number; open: number }> = [];
  for (let i = 0; i <= 16; i++) {
    const y = 1.5 + ((1.8 - 1.5) * i) / 16;
    rows.push({ y, r: helmRadiusAt(y), open: faceOpenAt(y) });
  }
  for (let i = 1; i <= 32; i++) {
    const y = 1.8 + ((2.15 - 1.8) * i) / 32;
    rows.push({ y, r: Math.max(0.0004, helmRadiusAt(y) - 0.007), open: 0 });
  }
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < rows.length; i++) {
    const { y, r, open } = rows[i];
    const a0 = open;
    const a1 = Math.PI * 2 - open;
    for (let j = 0; j <= N; j++) {
      const phi = a0 + ((a1 - a0) * j) / N;
      positions.push(Math.sin(phi) * r, y, Math.cos(phi) * r + HELM_ZC);
    }
  }
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < N; j++) {
      const a = i * (N + 1) + j;
      const b = a + 1;
      const c = a + N + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Raised visor: a pointed hood lying on the front of the skull. Its lower edge is a chevron whose
// point hangs over the nose bridge, the arms climb to the temple hinges; the shell then sweeps up
// the dome to a peak just below the skull point. A sharp keel and two raised ribs per side run
// rim → peak; the panels between them hold the breathing holes.
export const VISOR_HALF = 1.22;
const VISOR_APEX_Y = 2.1;
export function visorRimY(u: number): number {
  return 1.806 - 0.042 * Math.max(0, 1 - Math.abs(u)) ** 1.6;
}
function visorPoint(u: number, t: number): THREE.Vector3 {
  const au = Math.abs(u);
  const yRim = visorRimY(u);
  const y = yRim + (VISOR_APEX_Y - yRim) * t;
  const phi = u * VISOR_HALF * (1 - t) ** 0.85;
  const base = helmRadiusAt(y) + 0.008;
  const tent = (c: number, w: number) => Math.max(0, 1 - Math.abs(au - c) / w);
  const fade =
    Math.min(1, Math.max(0, (t - 0.02) / 0.12)) * Math.min(1, Math.max(0, (1 - t) / 0.2));
  const bump = 0.055 * tent(0, 0.05) + 0.036 * tent(0.46, 0.05) + 0.026 * tent(0.84, 0.045);
  // the brow point juts forward-down over the nose
  const beak = 0.018 * Math.max(0, 1 - Math.abs(phi) / 0.5) ** 1.6 * (1 - t) ** 2.5;
  const r = base * (1 + bump * fade) + beak;
  return new THREE.Vector3(Math.sin(phi) * r, y, Math.cos(phi) * r + HELM_ZC);
}
function visorLifted(u: number, t: number, lift: number): THREE.Vector3 {
  const p = visorPoint(u, t);
  const radial = 1 + lift / Math.max(0.02, Math.hypot(p.x, p.z - HELM_ZC));
  return new THREE.Vector3(p.x * radial, p.y, (p.z - HELM_ZC) * radial + HELM_ZC);
}
export function buildVisor() {
  const NU = 56;
  const NT = 26;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= NT; i++) {
    const t = i / NT;
    for (let j = 0; j <= NU; j++) {
      const u = -1 + (2 * j) / NU;
      const p = visorPoint(u, t);
      positions.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < NT; i++) {
    for (let j = 0; j < NU; j++) {
      const a = i * (NU + 1) + j;
      const b = a + 1;
      const c = a + NU + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const edge = (pts: THREE.Vector3[], r: number) =>
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, r, 6, false);
  // raised ribs running rim → peak along the ruled lines
  const ribs: THREE.BufferGeometry[] = [];
  for (const u0 of [-0.84, -0.46, 0, 0.46, 0.84]) {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 16; k++) {
      pts.push(visorLifted(u0, 0.02 + (0.95 * k) / 16, u0 === 0 ? 0.007 : 0.0056));
    }
    ribs.push(edge(pts, u0 === 0 ? 0.006 : Math.abs(u0) < 0.6 ? 0.0048 : 0.0044));
  }
  // rolled chevron rim from hinge to hinge and the two side edges up to the peak
  const rimPts: THREE.Vector3[] = [];
  for (let k = 0; k <= 32; k++) rimPts.push(visorLifted(-1 + (2 * k) / 32, 0, 0.005));
  ribs.push(edge(rimPts, 0.0088));
  for (const s of [1, -1]) {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 16; k++) pts.push(visorLifted(s, (0.96 * k) / 16, 0.002));
    ribs.push(edge(pts, 0.0058));
  }

  // rivets holding the brow rim
  const rivets: Array<[number, number, number]> = [-0.72, -0.36, 0, 0.36, 0.72].map((u) => {
    const p = visorLifted(u, 0.045, 0.0125);
    return [p.x, p.y, p.z] as [number, number, number];
  });

  // breathing holes: 4 rows x 5 columns per side, on both panels beside the keel
  const holes: Array<[number, number, number]> = [];
  for (const u of [0.14, 0.26, 0.38, 0.58, 0.7]) {
    for (const t of [0.26, 0.4, 0.54, 0.68]) {
      for (const s of [1, -1]) {
        const p = visorLifted(s * u, t, 0.0008);
        holes.push([p.x, p.y, p.z]);
      }
    }
  }
  return { geo, ribs, holes, rivets };
}

// Rolled steel rim framing the open face: up the left cheek, under the chin and back up the
// right cheek to the temples.
export function buildFaceFrame(): THREE.TubeGeometry {
  const rimPoint = (phi: number, y: number) => {
    const r = helmRadiusAt(y) + 0.003;
    return new THREE.Vector3(Math.sin(phi) * r, y, Math.cos(phi) * r + HELM_ZC);
  };
  const pts: THREE.Vector3[] = [];
  const sideYs = [1.83, 1.8, 1.74, 1.67, 1.6, 1.555, 1.52, 1.5];
  for (const y of sideYs) pts.push(rimPoint(-Math.min(0.8, faceOpenAt(y)), y));
  for (const phi of [-0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45]) pts.push(rimPoint(phi, 1.5));
  for (const y of [...sideYs].reverse()) pts.push(rimPoint(Math.min(0.8, faceOpenAt(y)), y));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.0072, 8, false);
}
