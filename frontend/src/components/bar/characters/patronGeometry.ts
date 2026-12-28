import * as THREE from 'three';

/* ----------------------------- people ----------------------------- */
type PatronHelm = 'great' | 'bascinet' | 'kettle';

export interface PatronSkin {
  helm: PatronHelm;
  plate: string;
  trim: string;
  cloth: string;
  skin: string;
  beard?: string;
  plume?: boolean;
}

export const PATRON_SKINS = {
  crimson: { helm: 'great', plate: '#53565f', trim: '#d3a762', cloth: '#a93242', skin: '#bd8a68', plume: true },
  cobalt: { helm: 'bascinet', plate: '#93a8c1', trim: '#d2deeb', cloth: '#3c75bc', skin: '#d6a57d', plume: true },
  ivory: { helm: 'great', plate: '#9e9a98', trim: '#e5cda2', cloth: '#e1d4b8', skin: '#b67c5c' },
  forest: { helm: 'kettle', plate: '#838e7f', trim: '#c4ae66', cloth: '#4d8a56', skin: '#b78460', beard: '#533525' },
  copper: { helm: 'great', plate: '#a66f4c', trim: '#ebbf7a', cloth: '#317d75', skin: '#9b6248', plume: true },
  violet: { helm: 'bascinet', plate: '#6f717f', trim: '#d5b6c8', cloth: '#8956a2', skin: '#9f684d', beard: '#262222' },
  teal: { helm: 'kettle', plate: '#597b8a', trim: '#c4d7cf', cloth: '#42a2a3', skin: '#d9ac8e', beard: '#a56a45' },
} satisfies Record<string, PatronSkin>;

// The bascinet comes down behind the ears but stops at the brow in front.
function buildPatronBascinet() {
  const segments = 32;
  const rings = 12;
  const positions = [0, 0.204, -0.009];
  const indices: number[] = [];
  for (let ring = 1; ring <= rings; ring++) {
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const fromFront = Math.min(angle, Math.PI * 2 - angle);
      const side = THREE.MathUtils.smoothstep(fromFront, 0.68, 1.65);
      const theta = THREE.MathUtils.lerp(1.33, 2.45, side) * (ring / rings);
      const radius = 0.143 * Math.sin(theta) * (1 - 0.16 * Math.max(0, Math.cos(theta)));
      positions.push(
        Math.sin(angle) * radius,
        0.023 + 0.181 * Math.cos(theta),
        Math.cos(angle) * radius - 0.009,
      );
      const index = 1 + (ring - 1) * segments + i;
      const next = 1 + (ring - 1) * segments + (i + 1) % segments;
      if (ring === 1) {
        indices.push(0, index, next);
      } else {
        indices.push(index - segments, index, next, index - segments, next, next - segments);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const CUIRASS_PROFILE = [
  // Height from the shoulders, half-width, half-depth and center depth.
  { y: -0.46, width: 0.166, depth: 0.126, center: 0.01 },
  { y: -0.38, width: 0.172, depth: 0.132, center: 0.013 },
  { y: -0.29, width: 0.187, depth: 0.151, center: 0.022 },
  { y: -0.20, width: 0.205, depth: 0.178, center: 0.024 },
  { y: -0.125, width: 0.205, depth: 0.173, center: 0.025 },
  { y: -0.06, width: 0.191, depth: 0.15, center: 0.012 },
  { y: -0.005, width: 0.155, depth: 0.114, center: 0 },
  { y: 0.039, width: 0.086, depth: 0.069, center: 0 },
];

function buildPatronCuirass() {
  const geometry = new THREE.LatheGeometry(
    CUIRASS_PROFILE.map(({ width, y }) => new THREE.Vector2(width, y)),
    28,
    Math.PI,
  );
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const section = CUIRASS_PROFILE[i % CUIRASS_PROFILE.length];
    position.setZ(i, (position.getZ(i) * section.depth) / section.width + section.center);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function buildPatronBadge(scale: number, lift: number) {
  const outline = new THREE.Shape();
  outline.moveTo(0, 0.076);
  outline.lineTo(-0.063, 0.057);
  outline.quadraticCurveTo(-0.059, -0.029, 0, -0.075);
  outline.quadraticCurveTo(0.059, -0.029, 0.063, 0.057);
  outline.closePath();

  const points = outline.getPoints(8).slice(0, -1);
  const positions = [0, -0.167, 0.202 + lift];
  const indices: number[] = [];
  // Subdivide the badge so it follows the curvature of the chest.
  for (let ring = 1; ring <= 4; ring++) {
    for (let i = 0; i < points.length; i++) {
      const x = (points[i].x * scale * ring) / 4;
      const y = (points[i].y * scale * ring) / 4 - 0.167;
      const upperIndex = CUIRASS_PROFILE.findIndex((section) => section.y >= y);
      const lower = CUIRASS_PROFILE[upperIndex - 1];
      const upper = CUIRASS_PROFILE[upperIndex];
      const t = (y - lower.y) / (upper.y - lower.y);
      const width = THREE.MathUtils.lerp(lower.width, upper.width, t);
      const depth = THREE.MathUtils.lerp(lower.depth, upper.depth, t);
      const center = THREE.MathUtils.lerp(lower.center, upper.center, t);
      positions.push(x, y, center + depth * Math.sqrt(1 - (x / width) ** 2) + lift);
      const index = 1 + (ring - 1) * points.length + i;
      const next = 1 + (ring - 1) * points.length + (i + 1) % points.length;
      if (ring === 1) {
        indices.push(0, index, next);
      } else {
        indices.push(index - points.length, index, next, index - points.length, next, next - points.length);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createPatronGeometry() {
  const revolved = (profile: [number, number][]) => new THREE.LatheGeometry(
    profile.map(([radius, y]) => new THREE.Vector2(radius, y)),
    20,
  );
  const plume = new THREE.LatheGeometry(
    [new THREE.Vector2(0, 0), new THREE.Vector2(0.024, 0.036),
      new THREE.Vector2(0.041, 0.075), new THREE.Vector2(0.033, 0.118), new THREE.Vector2(0, 0.168)],
    12,
  );
  const position = plume.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    position.setXYZ(i, 0.82 * position.getX(i), y - 2 * y * y, position.getZ(i) - 5.3 * y * y);
  }
  plume.computeVertexNormals();

  return {
    round: new THREE.SphereGeometry(1, 16, 12),
    box: new THREE.BoxGeometry(1, 1, 1),
    cuirass: buildPatronCuirass(),
    pauldron: revolved([[1, -0.10], [1, 0.03], [0.96, 0.28], [0.81, 0.56], [0.59, 0.79], [0.31, 0.94], [0, 1]]),
    pauldronRim: revolved([[0.98, -0.25], [1.025, -0.18], [1, -0.10]]),
    pauldronLining: revolved([[0.88, -0.65], [0.98, -0.52], [0.99, -0.37], [0.98, -0.25]]),
    bascinet: buildPatronBascinet(),
    kettleDome: new THREE.SphereGeometry(0.14, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    kettleBrim: new THREE.LatheGeometry(
      [[0.134, 0.009], [0.147, 0.015], [0.216, -0.016], [0.215, -0.025], [0.139, -0.004]]
        .map(([radius, y]) => new THREE.Vector2(radius, y)),
      28,
    ),
    greatBrow: new THREE.CylinderGeometry(0.132, 0.151, 0.096, 12),
    greatCrown: new THREE.CylinderGeometry(0.103, 0.132, 0.033, 12),
    greatChin: new THREE.CylinderGeometry(0.151, 0.142, 0.137, 12),
    greatSlitSides: new THREE.CylinderGeometry(0.151, 0.151, 0.026, 8, 1, true, Math.PI / 3, Math.PI * 4 / 3),
    greatLining: new THREE.CylinderGeometry(0.128, 0.128, 0.08, 12),
    neck: new THREE.CylinderGeometry(0.074, 0.097, 0.064, 14),
    badgeRim: buildPatronBadge(1, 0.005),
    badgeField: buildPatronBadge(0.81, 0.01),
    plume,
  };
}

export type PatronGeometry = ReturnType<typeof createPatronGeometry>;
