import * as THREE from 'three';
import { seededRandom } from '../scene/seededRandom';
import { treeSurfaceRadius } from './treeProfile';

export interface CardInstance {
  matrix: THREE.Matrix4;
  color: THREE.Color;
}

interface SnowClump {
  position: THREE.Vector3;
  scale: number;
}

interface TreeCardData {
  variants: CardInstance[][];
  needles: CardInstance[];
  clumps: SnowClump[];
}

export const TWIG_VARIANTS = 6;

/** Builds a realistic fir: spiralling branches carrying photographic fir-sprig cards. */
function buildBranchCards(): TreeCardData {
  const rnd = seededRandom(20261218);
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const variants: CardInstance[][] = Array.from({ length: TWIG_VARIANTS }, () => []);
  const needles: CardInstance[] = [];
  const clumps: SnowClump[] = [];
  const tints = ['#ffffff', '#e8f2e6', '#d9ebdb', '#f4f7e8', '#d2e8d8', '#f0efe0'].map(
    (c) => new THREE.Color(c),
  );
  const needleGreens = ['#0d3d29', '#125038', '#176043', '#1c6f4c', '#10462f', '#217a55'].map(
    (c) => new THREE.Color(c),
  );
  const needleFrost = new THREE.Color('#d5e7e0');
  const qAlign = new THREE.Quaternion();
  const qRoll = new THREE.Quaternion();

  const addCard = (
    point: THREE.Vector3,
    dir: THREE.Vector3,
    size: number,
    roll: number,
    brightness: number,
  ) => {
    qAlign.setFromUnitVectors(up, dir);
    qRoll.setFromAxisAngle(up, roll);
    dummy.position.copy(point);
    dummy.quaternion.copy(qAlign).multiply(qRoll);
    dummy.scale.set(size * (0.86 + rnd() * 0.2), size * (0.92 + rnd() * 0.22), 1);
    dummy.updateMatrix();
    const vi = Math.floor(rnd() * TWIG_VARIANTS);
    const tint = tints[Math.floor(rnd() * tints.length)].clone().multiplyScalar(brightness);
    variants[vi].push({ matrix: dummy.matrix.clone(), color: tint });
  };

  const addCardsAlong = (
    p0: THREE.Vector3,
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    density: number,
    sizeBase: number,
    isSub: boolean,
  ) => {
    const approxLen = p0.distanceTo(p1) + p1.distanceTo(p2);
    const steps = Math.max(2, Math.round(approxLen * density));
    const point = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const t1 = new THREE.Vector3();
    const t2 = new THREE.Vector3();
    for (let i = 0; i <= steps; i++) {
      const s = 0.08 + (i / steps) * 0.92;
      const om = 1 - s;
      point
        .copy(p0)
        .multiplyScalar(om * om)
        .addScaledVector(p1, 2 * om * s)
        .addScaledVector(p2, s * s);
      tangent
        .copy(t1.copy(p1).sub(p0))
        .multiplyScalar(2 * om)
        .addScaledVector(t2.copy(p2).sub(p1), 2 * s)
        .normalize();
      tangent.y -= 0.1;
      tangent.normalize();
      const cardsHere = isSub ? 1 : 2;
      for (let c = 0; c < cardsHere; c++) {
        const jitter = new THREE.Vector3(
          (rnd() - 0.5) * 0.08,
          (rnd() - 0.5) * 0.08,
          (rnd() - 0.5) * 0.08,
        );
        const size = sizeBase * (0.84 + rnd() * 0.34) * (0.86 + s * 0.28);
        addCard(
          point.clone().add(jitter),
          tangent,
          size,
          rnd() * Math.PI * 2,
          0.74 + rnd() * 0.28,
        );
      }
      const side = new THREE.Vector3().crossVectors(tangent, up);
      if (side.lengthSq() < 0.0004) side.set(1, 0, 0);
      side.normalize();
      const normal2 = new THREE.Vector3().crossVectors(side, tangent).normalize();
      const needleCount = isSub ? 11 : 18;
      for (let n = 0; n < needleCount; n++) {
        const a = rnd() * Math.PI * 2;
        const spread = 0.45 + rnd() * 0.55;
        const dir = new THREE.Vector3()
          .copy(tangent)
          .multiplyScalar(0.32)
          .addScaledVector(side, Math.cos(a) * spread)
          .addScaledVector(normal2, Math.sin(a) * spread)
          .addScaledVector(up, (rnd() - 0.2) * 0.55)
          .normalize();
        const len = 0.13 + rnd() * 0.15;
        dummy.position
          .copy(point)
          .addScaledVector(dir, len * 0.45)
          .addScaledVector(side, (rnd() - 0.5) * 0.045);
        dummy.quaternion.setFromUnitVectors(up, dir);
        const thickness = 0.8 + rnd() * 0.45;
        dummy.scale.set(thickness, len / 0.2, thickness);
        dummy.updateMatrix();
        const color =
          rnd() < 0.035
            ? needleFrost.clone()
            : needleGreens[Math.floor(rnd() * needleGreens.length)].clone().multiplyScalar(0.72 + rnd() * 0.28);
        needles.push({ matrix: dummy.matrix.clone(), color });
      }
      if (s > 0.35 && rnd() < 0.02) {
        clumps.push({
          position: point.clone().add(new THREE.Vector3(0, 0.17 + rnd() * 0.05, 0)),
          scale: 0.045 + rnd() * 0.045,
        });
      }
    }
    const tipDir = new THREE.Vector3().copy(p2).sub(p1).normalize();
    addCard(
      p2.clone(),
      tipDir,
      sizeBase * (1.02 + rnd() * 0.16),
      rnd() * Math.PI * 2,
      0.88 + rnd() * 0.14,
    );
  };

  const tiers = 10;
  for (let k = 0; k < tiers; k++) {
    const u = k / (tiers - 1);
    const tierY = 1.36 + Math.pow(u, 1.04) * 5.45;
    const branches = Math.round(9 - u * 2);
    const tierRadius = treeSurfaceRadius(tierY + 0.16) * (0.9 + 0.06 * rnd());
    for (let j = 0; j < branches; j++) {
      const angle = (j / branches) * Math.PI * 2 + k * 0.43 + (rnd() - 0.5) * 0.18;
      const outward = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
      const r0 = 0.16 * (1 - u * 0.5);
      const length = Math.max(0.52, tierRadius * (0.86 + rnd() * 0.16));
      const droop = (0.36 + rnd() * 0.18) * (1 - u * 0.55);
      const p0 = new THREE.Vector3(outward.x * r0, tierY + (rnd() - 0.5) * 0.1, outward.z * r0);
      const p1 = new THREE.Vector3(
        outward.x * (r0 + length * 0.54),
        tierY + 0.12 - droop * 0.12,
        outward.z * (r0 + length * 0.54),
      );
      const p2 = new THREE.Vector3(
        outward.x * (r0 + length),
        tierY - droop * 0.55,
        outward.z * (r0 + length),
      );
      const mainSize = 0.74 + (1 - u) * 0.14;
      addCardsAlong(p0, p1, p2, 1.7, mainSize, false);

      const starts = [0.32 + rnd() * 0.12, 0.58 + rnd() * 0.12];
      for (let si = 0; si < starts.length; si++) {
        const s = starts[si];
        const om = 1 - s;
        const base = new THREE.Vector3()
          .copy(p0)
          .multiplyScalar(om * om)
          .addScaledVector(p1, 2 * om * s)
          .addScaledVector(p2, s * s);
        const subAngle = angle + (si === 0 ? 1 : -1) * (0.5 + rnd() * 0.35);
        const subOut = new THREE.Vector3(Math.cos(subAngle), 0, Math.sin(subAngle));
        const subLen = length * (0.42 + rnd() * 0.15) * (1 - s * 0.3);
        const subP1 = base
          .clone()
          .addScaledVector(subOut, subLen * 0.5)
          .add(new THREE.Vector3(0, 0.04, 0));
        const subP2 = base
          .clone()
          .addScaledVector(subOut, subLen)
          .add(new THREE.Vector3(0, -0.14 - droop * 0.12, 0));
        addCardsAlong(base, subP1, subP2, 1.9, mainSize * 0.74, true);
      }
    }
  }

  // Crown tuft so the top stays full up to the star.
  for (let i = 0; i < 14; i++) {
    const angle = rnd() * Math.PI * 2;
    const y = 6.5 + rnd() * 0.6;
    const r = 0.06 + rnd() * 0.22;
    const point = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
    const dir = new THREE.Vector3(Math.cos(angle) * 0.25, 1, Math.sin(angle) * 0.25).normalize();
    addCard(point, dir, 0.62 + rnd() * 0.18, rnd() * Math.PI * 2, 0.88 + rnd() * 0.12);
  }

  return { variants, needles, clumps };
}

let cachedBranchData: TreeCardData | null = null;
export function getCachedBranchData(): TreeCardData {
  if (!cachedBranchData) cachedBranchData = buildBranchCards();
  return cachedBranchData;
}
