import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, useTexture } from '@react-three/drei';
import { Suspense, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { badgeInfo, type BadgeId, type PublicWish, type WishSpot } from '../../shared/types';
import {
  ORNAMENT_Y_MAX,
  ORNAMENT_Y_MIN,
  defaultSpotForSlot,
} from '../../shared/placement';
import MedievalSquare from './MedievalSquare';
import CozyRoom from './Room';
import { ShadowFlags } from './StaticMerge';
import { GarlicBarMemo } from './GarlicBar';
import clanShapesJson from '../data/clanShapes.json';
import { useMobileUi } from '../lib/device';

/* ------------------------------------------------------------------ */
/* Geometry & shared helpers                                           */
/* ------------------------------------------------------------------ */

const TREE_BASE_Y = 1.15;
const TREE_TOP_Y = 7.55;
const TREE_BOTTOM_RADIUS = 2.55;

/** Approximate outer silhouette of the tree, used to hang ornaments and lights. */
export function treeSurfaceRadius(y: number): number {
  const t = Math.max(0, Math.min(1, (y - TREE_BASE_Y) / (TREE_TOP_Y - TREE_BASE_Y)));
  return 0.18 + TREE_BOTTOM_RADIUS * Math.pow(1 - t, 0.9);
}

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

const _billboardParentQ = new THREE.Quaternion();

/** Faces an object to the camera even when it sits inside the rotating tree group. */
function billboardToCamera(obj: THREE.Object3D, camera: THREE.Camera) {
  const parent = obj.parent;
  if (parent) {
    parent.getWorldQuaternion(_billboardParentQ).invert();
    obj.quaternion.copy(_billboardParentQ).multiply(camera.quaternion);
  } else {
    obj.quaternion.copy(camera.quaternion);
  }
}

let cachedGlow: THREE.Texture | null = null;
export function glowTexture(): THREE.Texture {
  if (cachedGlow) return cachedGlow;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.22, 'rgba(255,255,255,0.7)');
  gradient.addColorStop(0.55, 'rgba(255,255,255,0.18)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  cachedGlow = new THREE.CanvasTexture(canvas);
  cachedGlow.colorSpace = THREE.SRGBColorSpace;
  cachedGlow.userData.shared = true;
  return cachedGlow;
}

let cachedDot: THREE.Texture | null = null;
function dotTexture(): THREE.Texture {
  if (cachedDot) return cachedDot;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.5, 'rgba(255,255,255,0.85)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  cachedDot = new THREE.CanvasTexture(canvas);
  cachedDot.colorSpace = THREE.SRGBColorSpace;
  cachedDot.userData.shared = true;
  return cachedDot;
}

export function makeStarGeometry(outer: number, inner: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.35,
    bevelSize: outer * 0.08,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geometry.center();
  return geometry;
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function homeCameraPosition(): [number, number, number] {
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
const BAR_TARGET: [number, number, number] = [0, 2.75, -1.2];
function barCameraPosition(): [number, number, number] {
  const aspect =
    typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) : 1.6;
  if (aspect < 0.8) return [0, 3.35, 15.8];
  if (aspect < 1.2) return [0, 3.15, 13.6];
  return [0, 2.9, 11.4];
}

/** Opening shot: start a bit further out and off to the side, then glide in to the tree. */
function introCameraPosition(): [number, number, number] {
  const [hx, hy, hz] = homeCameraPosition();
  const angle = -0.34;
  const scale = 1.3;
  const x = (hx * Math.cos(angle) + hz * Math.sin(angle)) * scale;
  const z = (-hx * Math.sin(angle) + hz * Math.cos(angle)) * scale;
  return [x, hy + 1.35, z];
}

/* ------------------------------------------------------------------ */
/* Static scenery                                                      */
/* ------------------------------------------------------------------ */

function SnowGround() {
  const mounds = useMemo(
    () => [
      { pos: [-3.4, 0.05, 1.2], scale: [2.6, 0.5, 2.2] },
      { pos: [3.7, 0.02, 0.8], scale: [2.8, 0.45, 2.4] },
      { pos: [0.4, 0.05, 3.3], scale: [3.2, 0.42, 1.8] },
      { pos: [-1.6, 0.05, -2.8], scale: [3.0, 0.5, 2.2] },
      { pos: [2.9, 0.04, -2.4], scale: [2.4, 0.42, 1.9] },
    ],
    [],
  );
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <circleGeometry args={[85, 64]} />
        <meshStandardMaterial color="#5c79a8" roughness={0.92} metalness={0.02} />
      </mesh>
      {mounds.map((m, i) => (
        <mesh key={i} position={m.pos as [number, number, number]} scale={m.scale as [number, number, number]}>
          <sphereGeometry args={[1, 32, 20]} />
          <meshStandardMaterial color="#93add6" roughness={0.95} metalness={0.02} />
        </mesh>
      ))}
    </group>
  );
}

function DistantPines() {
  const pines = useMemo(() => {
    const rnd = seededRandom(9871);
    const list: Array<{ pos: [number, number, number]; scale: number; tint: string }> = [];
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2 + rnd() * 0.3;
      const radius = 34 + rnd() * 15;
      const scale = 1.8 + rnd() * 1.5;
      list.push({
        pos: [Math.cos(angle) * radius, 0, Math.sin(angle) * radius],
        scale,
        tint: i % 2 === 0 ? '#0a2a27' : '#0c3130',
      });
    }
    return list;
  }, []);
  return (
    <group>
      {pines.map((p, i) => (
        <group key={i} position={p.pos} scale={p.scale}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.14, 0.2, 0.9, 8]} />
            <meshStandardMaterial color="#2a1c12" roughness={0.95} />
          </mesh>
          <mesh position={[0, 1.7, 0]}>
            <coneGeometry args={[1.25, 2.4, 12]} />
            <meshStandardMaterial color={p.tint} roughness={0.9} emissive="#020c0d" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 2.9, 0]}>
            <coneGeometry args={[0.98, 2.1, 12]} />
            <meshStandardMaterial color={p.tint} roughness={0.9} emissive="#020c0d" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 3.9, 0]}>
            <coneGeometry args={[0.68, 1.8, 12]} />
            <meshStandardMaterial color={p.tint} roughness={0.9} emissive="#020c0d" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 4.4, 0]}>
            <coneGeometry args={[0.3, 0.6, 8]} />
            <meshBasicMaterial color="#cfe3ff" transparent opacity={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface CardInstance {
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

const TWIG_VARIANTS = 6;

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
function getCachedBranchData(): TreeCardData {
  if (!cachedBranchData) cachedBranchData = buildBranchCards();
  return cachedBranchData;
}

function CardVariantMesh({ texture, items }: { texture: THREE.Texture; items: CardInstance[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((item, i) => {
      mesh.setMatrixAt(i, item.matrix);
      mesh.setColorAt(i, item.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial
        map={texture}
        alphaTest={0.32}
        side={THREE.DoubleSide}
        roughness={0.82}
        metalness={0.02}
        emissive="#031810"
        emissiveIntensity={0.34}
      />
    </instancedMesh>
  );
}

function TreeCore() {
  return (
    <group>
      <mesh position={[0, 3.0, 0]}>
        <coneGeometry args={[1.72, 3.5, 24]} />
        <meshStandardMaterial color="#071f16" roughness={0.95} />
      </mesh>
      <mesh position={[0, 4.75, 0]}>
        <coneGeometry args={[1.15, 2.9, 24]} />
        <meshStandardMaterial color="#071f16" roughness={0.95} />
      </mesh>
      <mesh position={[0, 6.25, 0]}>
        <coneGeometry args={[0.62, 2.3, 18]} />
        <meshStandardMaterial color="#08241a" roughness={0.95} />
      </mesh>
    </group>
  );
}

export function DetailedTree({ withNeedles = true }: { withNeedles?: boolean }) {
  const data = useMemo(getCachedBranchData, []);
  const urls = useMemo(
    () => Array.from({ length: TWIG_VARIANTS }, (_, i) => `/tree/twig-${i + 1}.webp`),
    [],
  );
  const textures = useTexture(urls);
  useEffect(() => {
    for (const texture of textures) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
    }
  }, [textures]);

  const clumpsRef = useRef<THREE.InstancedMesh>(null);
  const needlesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    const mesh = needlesRef.current;
    if (!mesh) return;
    data.needles.forEach((needle, i) => {
      mesh.setMatrixAt(i, needle.matrix);
      mesh.setColorAt(i, needle.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);
  useEffect(() => {
    const mesh = clumpsRef.current;
    if (!mesh) return;
    data.clumps.forEach((clump, i) => {
      dummy.position.copy(clump.position);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(clump.scale * 1.7, clump.scale * 0.55, clump.scale * 1.4);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [data, dummy]);

  return (
    <group>
      <TreeCore />
      {textures.map((texture, i) => (
        <CardVariantMesh key={i} texture={texture} items={data.variants[i]} />
      ))}
      {withNeedles && (
        <instancedMesh
          ref={needlesRef}
          args={[undefined, undefined, data.needles.length]}
          frustumCulled={false}
        >
          <coneGeometry args={[0.016, 0.2, 4, 1]} />
          <meshStandardMaterial
            color="#ffffff"
            roughness={0.78}
            metalness={0.02}
            emissive="#031810"
            emissiveIntensity={0.26}
          />
        </instancedMesh>
      )}
      <instancedMesh
        ref={clumpsRef}
        args={[undefined, undefined, data.clumps.length]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color="#d6e4f7"
          roughness={0.9}
          metalness={0.02}
          emissive="#4f6c9f"
          emissiveIntensity={0.12}
        />
      </instancedMesh>
    </group>
  );
}

export function TreeTrunk() {
  const [diff, normal, arm] = useTexture([
    '/tree/bark-diff.webp',
    '/tree/bark-nor.webp',
    '/tree/bark-arm.webp',
  ]);
  useEffect(() => {
    diff.colorSpace = THREE.SRGBColorSpace;
    for (const texture of [diff, normal, arm]) {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.anisotropy = 4;
    }
    diff.repeat.set(2, 4);
    normal.repeat.set(2, 4);
    arm.repeat.set(2, 4);
  }, [diff, normal, arm]);

  return (
    <group>
      <mesh position={[0, 3.46, 0]}>
        <cylinderGeometry args={[0.09, 0.4, 6.8, 28, 16, false]} />
        <meshStandardMaterial
          map={diff}
          normalMap={normal}
          roughnessMap={arm}
          roughness={1}
          metalness={0}
          color="#e4e0d8"
        />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.4, 0.72, 0.62, 28, 4, false]} />
        <meshStandardMaterial
          map={diff}
          normalMap={normal}
          roughnessMap={arm}
          roughness={1}
          metalness={0}
          color="#d7d2c8"
        />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[2.2, 3.1, 48]} />
        <meshBasicMaterial color="#dfeaff" transparent opacity={0.24} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function TreeStar() {
  const geometry = useMemo(() => makeStarGeometry(0.62, 0.26, 0.2), []);
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock, camera }) => {
    if (!ref.current) return;
    // Billboards the star toward the camera so it never turns edge-on while the tree spins.
    billboardToCamera(ref.current, camera);
    ref.current.rotateZ(Math.sin(clock.elapsedTime * 0.9) * 0.14);
  });
  return (
    <group position={[0, 7.68, 0]}>
      <pointLight color="#ffd27a" intensity={24} distance={13} decay={2} />
      <sprite scale={[7.4, 7.4, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffb65c"
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <sprite scale={[4.8, 4.8, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffe08a"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <group ref={ref}>
        <mesh geometry={geometry}>
          <meshStandardMaterial
            color="#ffe7a6"
            emissive="#ffb347"
            emissiveIntensity={1.15}
            metalness={0.5}
            roughness={0.2}
            toneMapped={false}
          />
        </mesh>
        {/* warm core highlight */}
        <mesh position={[0, 0, 0.04]} scale={[0.56, 0.56, 0.3]}>
          <sphereGeometry args={[0.32, 16, 12]} />
          <meshBasicMaterial color="#fff5cc" transparent opacity={0.18} toneMapped={false} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

function Gift({
  position,
  size,
  color,
  ribbon,
  rotationY,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  ribbon: string;
  rotationY: number;
}) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.52} metalness={0.12} />
      </mesh>
      <mesh>
        <boxGeometry args={[w * 0.17, h + 0.016, d + 0.016]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.75} />
      </mesh>
      <mesh>
        <boxGeometry args={[w + 0.016, h + 0.016, d * 0.17]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.75} />
      </mesh>
      <mesh position={[0.11, h / 2 + 0.08, 0]} rotation={[Math.PI / 2, 0, 0.35]}>
        <torusGeometry args={[0.11, 0.035, 8, 16]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.75} />
      </mesh>
      <mesh position={[-0.11, h / 2 + 0.08, 0]} rotation={[Math.PI / 2, 0, -0.35]}>
        <torusGeometry args={[0.11, 0.035, 8, 16]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.75} />
      </mesh>
    </group>
  );
}

function Gifts() {
  const gifts = useMemo(
    () => [
      { position: [-2.25, 0.36, 1.75] as [number, number, number], size: [0.95, 0.72, 0.9] as [number, number, number], color: '#b9313f', ribbon: '#f6c453', rotationY: 0.35 },
      { position: [2.35, 0.3, 1.45] as [number, number, number], size: [0.8, 0.6, 0.82] as [number, number, number], color: '#1f7a5a', ribbon: '#f3d9a4', rotationY: -0.45 },
      { position: [-1.0, 0.26, 2.75] as [number, number, number], size: [0.7, 0.5, 0.7] as [number, number, number], color: '#d7a13a', ribbon: '#a52d3b', rotationY: 0.75 },
      { position: [1.2, 0.25, 2.85] as [number, number, number], size: [0.62, 0.48, 0.62] as [number, number, number], color: '#5b4aa8', ribbon: '#f6c453', rotationY: -0.2 },
      { position: [2.95, 0.24, -0.3] as [number, number, number], size: [0.7, 0.46, 0.66] as [number, number, number], color: '#2f6fa8', ribbon: '#f0e2c0', rotationY: 0.5 },
    ],
    [],
  );
  return (
    <group>
      {gifts.map((g, i) => (
        <Gift key={i} {...g} />
      ))}
    </group>
  );
}

function UnderTreeToys() {
  return (
    <group>
      {/* tin soldier */}
      <group position={[-2.85, 0, 2.25]} rotation-y={0.55}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.15, 0.18, 0.16, 16]} />
          <meshStandardMaterial color="#c9a23a" roughness={0.4} metalness={0.35} />
        </mesh>
        {[-0.08, 0.08].map((x) => (
          <mesh key={x} position={[x, 0.2, 0]}>
            <cylinderGeometry args={[0.055, 0.06, 0.28, 10]} />
            <meshStandardMaterial color="#1a2440" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.085, 0.105, 0.28, 14]} />
          <meshStandardMaterial color="#26559c" roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.39, 0]}>
          <cylinderGeometry args={[0.1, 0.105, 0.055, 14]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.67, 0]}>
          <sphereGeometry args={[0.082, 14, 12]} />
          <meshStandardMaterial color="#f0c7a5" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.072, 0.088, 0.17, 14]} />
          <meshStandardMaterial color="#b32634" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <sphereGeometry args={[0.03, 10, 8]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.12, 0.47, 0.04]} rotation-z={-0.55}>
          <cylinderGeometry args={[0.04, 0.045, 0.26, 10]} />
          <meshStandardMaterial color="#b32634" roughness={0.55} />
        </mesh>
        <mesh position={[-0.12, 0.47, 0.04]} rotation-z={0.55}>
          <cylinderGeometry args={[0.04, 0.045, 0.26, 10]} />
          <meshStandardMaterial color="#b32634" roughness={0.55} />
        </mesh>
        <mesh position={[-0.17, 0.62, 0.09]} rotation-z={0.12}>
          <cylinderGeometry args={[0.018, 0.022, 0.62, 8]} />
          <meshStandardMaterial color="#6b4526" roughness={0.65} />
        </mesh>
      </group>
      {/* toy ball */}
      <mesh position={[1.85, 0.22, 2.0]}>
        <sphereGeometry args={[0.22, 24, 18]} />
        <meshPhysicalMaterial color="#c8303e" roughness={0.28} clearcoat={0.7} clearcoatRoughness={0.2} />
      </mesh>
      <mesh position={[1.85, 0.22, 2.0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.205, 0.035, 10, 28]} />
        <meshStandardMaterial color="#f0c453" metalness={0.75} roughness={0.28} />
      </mesh>
      {/* toy drum */}
      <group position={[0.15, 0.18, 2.15]} rotation-y={-0.25}>
        <mesh>
          <cylinderGeometry args={[0.2, 0.2, 0.26, 24]} />
          <meshStandardMaterial color="#b52b38" roughness={0.5} />
        </mesh>
        {[-0.125, 0.125].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.212, 0.212, 0.04, 24]} />
            <meshStandardMaterial color="#e2b04a" metalness={0.75} roughness={0.28} />
          </mesh>
        ))}
        {[-0.148, 0.148].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.185, 0.185, 0.02, 24]} />
            <meshStandardMaterial color="#f2e4c4" roughness={0.7} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.08, 0.22, 0]} rotation-z={side * 0.75}>
            <cylinderGeometry args={[0.014, 0.018, 0.42, 8]} />
            <meshStandardMaterial color="#6b4526" roughness={0.65} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function StarField() {
  const positions = useMemo(() => {
    const rnd = seededRandom(1337);
    const arr = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) {
      const theta = rnd() * Math.PI * 2;
      const phi = Math.acos(1 - rnd() * 0.92);
      const r = 34 + rnd() * 20;
      arr[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      arr[i * 3 + 1] = Math.cos(phi) * r + 3;
      arr[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    return arr;
  }, []);
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={glowTexture()}
        size={1.1}
        color="#dbe8ff"
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        toneMapped={false}
        fog={false}
      />
    </points>
  );
}

function AuroraGlow() {
  return (
    <group>
      <sprite position={[-16, 15, -38]} scale={[44, 13, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#3fe0a2"
          transparent
          opacity={0.11}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </sprite>
      <sprite position={[15, 18, -42]} scale={[38, 11, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#7a6bff"
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </sprite>
      <sprite position={[2, 19, -45]} scale={[26, 9, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#45b6ff"
          transparent
          opacity={0.08}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </sprite>
    </group>
  );
}

function MoonGlow() {
  const dir = useMemo(() => new THREE.Vector3(14, 14, -28), []);
  return (
    <group position={dir}>
      <sprite scale={[10, 10, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#9cc0ff"
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </sprite>
      <mesh>
        <circleGeometry args={[1.05, 48]} />
        <meshBasicMaterial color="#e8f1ff" toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}

function FrostDust({ count = 520 }: { count?: number }) {
  const positions = useMemo(() => {
    const rnd = seededRandom(4242);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const y = 1.3 + rnd() * 5.35;
      const angle = rnd() * Math.PI * 2;
      const r = treeSurfaceRadius(y) + 0.02 + rnd() * 0.07;
      arr[i * 3] = Math.cos(angle) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(angle) * r;
    }
    return arr;
  }, [count]);
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={glowTexture()}
        size={0.16}
        color="#eaf4ff"
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        toneMapped={false}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Fairy lights                                                        */
/* ------------------------------------------------------------------ */

const LIGHT_COUNT = 175;
const LIGHT_COLORS = ['#ffd27a', '#ff7a7a', '#7fe7ff', '#a8ff9e', '#ff9ee0', '#fff2c4'];

function useLightData() {
  return useMemo(() => {
    const dummy = new THREE.Object3D();
    const items: Array<{ matrix: THREE.Matrix4; color: THREE.Color; phase: number; pos: [number, number, number] }> = [];
    for (let i = 0; i < LIGHT_COUNT; i++) {
      const t = i / (LIGHT_COUNT - 1);
      const y = 1.4 + Math.pow(t, 0.9) * 5.2;
      const angle = t * Math.PI * 2 * 10 + 0.35;
      const r = treeSurfaceRadius(y) + 0.09;
      const pos: [number, number, number] = [Math.cos(angle) * r, y, Math.sin(angle) * r];
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      items.push({
        matrix: dummy.matrix.clone(),
        color: new THREE.Color(LIGHT_COLORS[i % LIGHT_COLORS.length]),
        phase: i * 1.37,
        pos,
      });
    }
    return items;
  }, []);
}

export function FairyLights() {
  const data = useLightData();
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const scratch = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    data.forEach((d, i) => {
      mesh.setMatrixAt(i, d.matrix);
      mesh.setColorAt(i, d.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < data.length; i++) {
      const d = data[i];
      const k = 0.68 + 0.32 * Math.sin(t * 2.1 + d.phase);
      scratch.copy(d.color).multiplyScalar(k);
      mesh.setColorAt(i, scratch);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, LIGHT_COUNT]}>
      <sphereGeometry args={[0.048, 8, 8]} />
      <meshBasicMaterial toneMapped={false} color="#ffffff" />
    </instancedMesh>
  );
}

export function LightHalos({ step = 4 }: { step?: number }) {
  const data = useLightData();
  const halos = useMemo(() => data.filter((_, i) => i % step === 0), [data, step]);
  return (
    <group>
      {halos.map((h, i) => (
        <sprite key={i} position={h.pos} scale={[0.62, 0.62, 1]}>
          <spriteMaterial
            map={glowTexture()}
            color={h.color}
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Snowfall                                                            */
/* ------------------------------------------------------------------ */

const SNOW_COUNT = 850;
const SNOW_COUNT_MOBILE = 400;

function Snowfall({ enabled, count = SNOW_COUNT }: { enabled: boolean; count?: number }) {
  const geometryRef = useRef<THREE.BufferGeometry>(null);
  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const pha = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = Math.random() * 16 - 0.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
      spd[i] = 0.55 + Math.random() * 1.35;
      pha[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, phases: pha };
  }, [count]);

  useFrame(({ clock }, delta) => {
    if (!enabled) return;
    const attr = geometryRef.current?.attributes.position;
    if (!attr) return;
    const arr = attr.array as Float32Array;
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      arr[ix] += Math.sin(t * 0.7 + phases[i]) * 0.22 * dt + 0.06 * dt;
      arr[ix + 1] -= speeds[i] * dt;
      if (arr[ix + 1] < -0.3) {
        arr[ix + 1] = 15.5;
        arr[ix] = (Math.random() - 0.5) * 28;
        arr[ix + 2] = (Math.random() - 0.5) * 16;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points visible={enabled} frustumCulled={false}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={dotTexture()}
        size={0.13}
        transparent
        opacity={0.82}
        depthWrite={false}
        color="#eef6ff"
        sizeAttenuation
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Ornaments                                                           */
/* ------------------------------------------------------------------ */

const DECOR_ORNAMENTS = [
  { y: 1.3, angle: 0.45, color: '#e7575d', size: 0.11 },
  { y: 1.45, angle: 2.3, color: '#f6c453', size: 0.1 },
  { y: 1.8, angle: 4.4, color: '#8fd8ff', size: 0.1 },
  { y: 2.05, angle: 5.6, color: '#e7575d', size: 0.105 },
  { y: 2.35, angle: 1.5, color: '#f6c453', size: 0.095 },
  { y: 2.7, angle: 3.5, color: '#dfe9ff', size: 0.09 },
  { y: 2.9, angle: 0.2, color: '#e7575d', size: 0.095 },
  { y: 3.35, angle: 2.75, color: '#f6c453', size: 0.085 },
  { y: 3.55, angle: 5.1, color: '#8fd8ff', size: 0.085 },
  { y: 3.95, angle: 1.1, color: '#e7575d', size: 0.085 },
  { y: 4.4, angle: 3.9, color: '#f6c453', size: 0.075 },
  { y: 4.85, angle: 0.8, color: '#dfe9ff', size: 0.075 },
  { y: 5.25, angle: 2.9, color: '#e7575d', size: 0.07 },
  { y: 5.8, angle: 5.3, color: '#f6c453', size: 0.065 },
  { y: 6.15, angle: 1.7, color: '#8fd8ff', size: 0.06 },
];

function SpiralGarland() {
  const { tubeGeo, beads } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const samples = 200;
    const turns = 4.6;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const y = 1.48 + Math.pow(t, 0.94) * 5.35;
      const angle = 0.9 + t * Math.PI * 2 * turns;
      const r = treeSurfaceRadius(y) + 0.2;
      pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.024, 6, false);
    const dummy = new THREE.Object3D();
    const beadData: Array<{ matrix: THREE.Matrix4; color: THREE.Color }> = [];
    for (let i = 6; i < samples - 3; i += 4) {
      dummy.position.copy(pts[i]);
      const s = 0.62 + (i % 3) * 0.14;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      beadData.push({
        matrix: dummy.matrix.clone(),
        color: new THREE.Color(i % 8 === 0 ? '#e9b949' : i % 8 === 4 ? '#c62b3d' : '#fff0c2'),
      });
    }
    return { tubeGeo: tube, beads: beadData };
  }, []);
  const beadsRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = beadsRef.current;
    if (!mesh) return;
    beads.forEach((b, i) => {
      mesh.setMatrixAt(i, b.matrix);
      mesh.setColorAt(i, b.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [beads]);
  useEffect(() => () => tubeGeo.dispose(), [tubeGeo]);
  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshPhysicalMaterial
          color="#e6b64d"
          metalness={0.82}
          roughness={0.28}
          emissive="#6b3f07"
          emissiveIntensity={0.28}
          clearcoat={0.4}
        />
      </mesh>
      <instancedMesh ref={beadsRef} args={[undefined, undefined, beads.length]} frustumCulled={false}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.22}
          metalness={0.4}
          clearcoat={0.7}
          emissive="#2a1404"
          emissiveIntensity={0.3}
        />
      </instancedMesh>
    </group>
  );
}

function StaticDecorations() {
  return (
    <group>
      {DECOR_ORNAMENTS.map((d, i) => {
        const r = treeSurfaceRadius(Math.max(1.35, d.y)) + 0.2;
        return (
          <group key={i} position={[Math.cos(d.angle) * r, d.y, Math.sin(d.angle) * r]}>
            <mesh>
              <sphereGeometry args={[d.size, 16, 16]} />
              <meshStandardMaterial
                color={d.color}
                roughness={0.2}
                metalness={0.45}
                emissive={d.color}
                emissiveIntensity={0.22}
              />
            </mesh>
            <mesh position={[0, d.size + 0.03, 0]}>
              <cylinderGeometry args={[d.size * 0.35, d.size * 0.42, 0.04, 8]} />
              <meshStandardMaterial color="#f6c453" metalness={0.85} roughness={0.3} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/** 3D glossy Christmas orb for the two clan crests: high-poly textured sphere + gold cap and bow. */
function ClanOrb({ badge }: { badge: BadgeId }) {
  const info = badgeInfo(badge);
  const texture = useTexture(info.orb!);
  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
  }, [texture]);
  return (
    <group>
      <mesh rotation-y={-Math.PI / 2}>
        <sphereGeometry args={[0.255, 72, 56]} />
        <meshPhysicalMaterial
          map={texture}
          roughness={0.16}
          metalness={0.22}
          clearcoat={1}
          clearcoatRoughness={0.08}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={0.07}
        />
      </mesh>
      <sprite position={[-0.095, 0.11, 0.21]} scale={[0.26, 0.26, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffffff"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <mesh position={[0, 0.27, 0]}>
        <torusGeometry args={[0.082, 0.014, 10, 40]} />
        <meshStandardMaterial
          color="#f6c453"
          metalness={0.92}
          roughness={0.2}
          emissive="#7a4a10"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[0, 0.312, 0]}>
        <cylinderGeometry args={[0.052, 0.068, 0.075, 24]} />
        <meshStandardMaterial
          color="#f6c453"
          metalness={0.92}
          roughness={0.2}
          emissive="#7a4a10"
          emissiveIntensity={0.42}
        />
      </mesh>
      <mesh position={[0, 0.365, 0]}>
        <torusGeometry args={[0.033, 0.012, 10, 28]} />
        <meshStandardMaterial color="#f6c453" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0.06, 0.335, 0.025]} rotation-z={-0.55} scale={[1, 0.6, 0.4]}>
        <sphereGeometry args={[0.058, 14, 10]} />
        <meshStandardMaterial color="#c92635" roughness={0.45} />
      </mesh>
      <mesh position={[-0.06, 0.335, 0.025]} rotation-z={0.55} scale={[1, 0.6, 0.4]}>
        <sphereGeometry args={[0.058, 14, 10]} />
        <meshStandardMaterial color="#c92635" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.335, 0.035]}>
        <sphereGeometry args={[0.03, 12, 10]} />
        <meshStandardMaterial color="#e53545" roughness={0.4} />
      </mesh>
    </group>
  );
}

/** 3D shaped Christmas figurine (elephant, horse, boar): extruded golden body + textured front/back planes. */
interface CookieShapeData {
  width: number;
  height: number;
  polygons: number[][][];
}
const COOKIE_SHAPES = clanShapesJson as Record<string, CookieShapeData>;

/** 3D gingerbread cookie ornaments for the mascot symbols (puffed baked cookie + icing artwork + hanging ribbon). */
function ClanCookie({ badge }: { badge: BadgeId }) {
  const info = badgeInfo(badge);
  const mapUrl = info.image!;
  const [texture, rough] = useTexture([mapUrl, mapUrl.replace('.webp', '-rough.webp')]);
  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    rough.colorSpace = THREE.NoColorSpace;
  }, [texture, rough]);
  const data = COOKIE_SHAPES[badge] ?? COOKIE_SHAPES.elephant;
  const scale = 0.64 / Math.max(data.width, data.height);
  const bodyGeometry = useMemo(() => {
    const shapes = data.polygons.map((poly) => {
      const pts = poly.map(
        ([px, py]) =>
          new THREE.Vector2((px - data.width / 2) * scale, (data.height / 2 - py) * scale),
      );
      return new THREE.Shape(pts);
    });
    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 1,
    });
    geo.translate(0, 0, -0.0375);
    return geo;
  }, [data, scale]);
  useEffect(() => () => bodyGeometry.dispose(), [bodyGeometry]);

  const planeW = data.width * scale;
  const planeH = data.height * scale;
  let minPy = data.height;
  for (const poly of data.polygons) for (const pt of poly) if (pt[1] < minPy) minPy = pt[1];
  const topY = (data.height / 2 - minPy) * scale;

  return (
    <group>
      <mesh geometry={bodyGeometry}>
        <meshStandardMaterial color="#9a5f2c" roughness={0.82} metalness={0} />
      </mesh>
      <mesh position={[0, 0, 0.0605]}>
        <planeGeometry args={[planeW, planeH]} />
        <meshStandardMaterial
          map={texture}
          roughnessMap={rough}
          roughness={1}
          metalness={0}
          alphaTest={0.5}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={0}
        />
      </mesh>
      <mesh position={[0, 0, -0.0605]} rotation-y={Math.PI}>
        <planeGeometry args={[planeW, planeH]} />
        <meshStandardMaterial
          map={texture}
          roughnessMap={rough}
          roughness={1}
          metalness={0}
          alphaTest={0.5}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={0}
        />
      </mesh>
      {/* ribbon loop + small bow at the top of the cookie */}
      <mesh position={[0, topY + 0.035, 0]}>
        <torusGeometry args={[0.034, 0.011, 10, 26]} />
        <meshStandardMaterial color="#d92d3f" roughness={0.4} metalness={0.15} />
      </mesh>
      <mesh position={[0, topY + 0.002, 0]}>
        <cylinderGeometry args={[0.028, 0.034, 0.035, 14]} />
        <meshStandardMaterial color="#d92d3f" roughness={0.4} metalness={0.15} />
      </mesh>
      <mesh position={[0.055, topY + 0.002, 0.01]} rotation-z={-0.5} scale={[1, 0.62, 0.35]}>
        <sphereGeometry args={[0.052, 14, 10]} />
        <meshStandardMaterial color="#d92d3f" roughness={0.4} />
      </mesh>
      <mesh position={[-0.055, topY + 0.002, 0.01]} rotation-z={0.5} scale={[1, 0.62, 0.35]}>
        <sphereGeometry args={[0.052, 14, 10]} />
        <meshStandardMaterial color="#d92d3f" roughness={0.4} />
      </mesh>
    </group>
  );
}

const PLAIN_ORNAMENT_SCALE = 1.24;
const PLAIN_ORNAMENT_TOP = { ball: 0.27, star: 0.195, crystal: 0.25 };
const PLAIN_ORNAMENT_GEOMETRY = {
  ball: new THREE.SphereGeometry(0.2, 32, 32),
  star: makeStarGeometry(0.18, 0.082, 0.065),
  crystal: new THREE.OctahedronGeometry(0.245),
};
const CRYSTAL_EDGES = new THREE.EdgesGeometry(PLAIN_ORNAMENT_GEOMETRY.crystal);
const GOLD_ORNAMENT_TRIM_OPTIONS = {
  color: '#f6c453',
  metalness: 0.7,
  roughness: 0.28,
  emissive: '#865517',
  emissiveIntensity: 0.4,
};
const GOLD_ORNAMENT_TRIM = new THREE.MeshStandardMaterial(GOLD_ORNAMENT_TRIM_OPTIONS);
const ORNAMENT_OUTLINE = new THREE.MeshBasicMaterial({
  color: '#442a26',
  side: THREE.BackSide,
  toneMapped: false,
});

interface OrnamentProps {
  wish: PublicWish;
  hovered: boolean;
  selected: boolean;
  swingRef: { current: OrnamentSwing };
  onHoverStart: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverMove: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverEnd: (wish: PublicWish) => void;
  onSelect: (wish: PublicWish) => void;
}

function WishOrnament({
  wish,
  hovered,
  selected,
  swingRef,
  onHoverStart,
  onHoverMove,
  onHoverEnd,
  onSelect,
}: OrnamentProps) {
  const placement = useMemo(
    () => ornamentPlacement(wish.slot, wish.spot, ornamentRadialInset(wish)),
    [wish.slot, wish.spot, wish.badge, wish.shape],
  );
  const groupRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.SpriteMaterial>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const plainBodyRef = useRef<THREE.Mesh>(null);
  const faceRef = useRef<THREE.Group>(null);
  const bornAt = useRef<number>(performance.now() + Math.min(18, Math.max(0, wish.slot)) * 45);
  const currentScale = useRef(0.05);
  const swayRef = useRef({ angle: 0, vel: 0 });
  const active = hovered || selected;
  const hasBadge = wish.badge !== 'none';
  const badgeKind = hasBadge ? badgeInfo(wish.badge).kind : 'none';
  const isFigurine = badgeKind === 'figurine';
  const isStar = wish.shape === 'star';
  const isCrystal = wish.shape === 'crystal';
  const plainGeometry = PLAIN_ORNAMENT_GEOMETRY[wish.shape];
  const plainTop = PLAIN_ORNAMENT_TOP[wish.shape];
  const ornamentTop = hasBadge
    ? (isFigurine ? 0.36 : 0.38)
    : plainTop * PLAIN_ORNAMENT_SCALE;

  const hanger = useMemo(() => {
    const anchorY = Math.min(7.46, placement.y + 0.52);
    const anchorR = treeSurfaceRadius(anchorY) + 0.06;
    const ax = Math.cos(placement.angle) * anchorR - placement.x;
    const ay = anchorY - placement.y;
    const az = Math.sin(placement.angle) * anchorR - placement.z;
    const from = new THREE.Vector3(0, ornamentTop, 0);
    const to = new THREE.Vector3(ax, ay, az);
    const dir = to.clone().sub(from);
    const len = dir.length();
    const mid = from.clone().add(to).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    return { mid, quat, len, anchor: to };
  }, [placement.x, placement.y, placement.z, placement.angle, ornamentTop]);

  useFrame(({ camera }, delta) => {
    const now = performance.now();
    const p = Math.max(0, Math.min(1, (now - bornAt.current) / 850));
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const ease = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    const appear = p < 1 ? Math.max(0.001, ease) : 1;
    const target = active ? 1.42 : 1;
    currentScale.current = THREE.MathUtils.lerp(
      currentScale.current,
      target,
      Math.min(1, delta * 11),
    );
    // At rest the ornament hangs still; dragging the tree adds an inertia impulse.
    const sway = swayRef.current;
    const swingTarget = THREE.MathUtils.clamp(-swingRef.current.velocity * 0.032, -0.34, 0.34);
    sway.vel += ((swingTarget - sway.angle) * 32 - sway.vel * 4.1) * delta;
    sway.angle += sway.vel * delta;
    if (groupRef.current) {
      groupRef.current.scale.setScalar(appear * currentScale.current);
      const drop = p < 1 ? (1 - p) * 0.65 : 0;
      groupRef.current.position.y = drop;
      groupRef.current.rotation.z = sway.angle;
      groupRef.current.rotation.x = sway.angle * 0.55;
    }
    if (glowRef.current) {
      glowRef.current.opacity = THREE.MathUtils.lerp(
        glowRef.current.opacity,
        active ? 0.8 : hasBadge ? (isFigurine ? 0.13 : 0.2) : 0.36,
        Math.min(1, delta * 8),
      );
    }
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        materialRef.current.emissiveIntensity,
        active ? 0.78 : 0.2,
        Math.min(1, delta * 8),
      );
    }
    if (plainBodyRef.current && isStar) {
      billboardToCamera(plainBodyRef.current, camera);
    }
    if (faceRef.current && hasBadge) {
      // Badges stay still at rest; only the inertia swing from tree dragging moves them.
      billboardToCamera(faceRef.current, camera);
    }
  });

  const orientY = hasBadge || isStar ? 0 : Math.PI / 2 - placement.angle;

  return (
    <group position={[placement.x, placement.y, placement.z]}>
      {/* golden twine from the toy loop up to a real branch anchor */}
      <mesh position={hanger.mid} quaternion={hanger.quat}>
        <cylinderGeometry args={[0.0075, 0.0075, hanger.len, 6]} />
        <meshStandardMaterial color="#e3bd72" roughness={0.42} metalness={0.4} />
      </mesh>
      {/* fir sprig and small bow where the twine meets the branch */}
      <group position={hanger.anchor}>
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={i}
            position={[Math.cos(i * 1.7) * 0.05, -0.03 - (i % 2) * 0.04, Math.sin(i * 1.7) * 0.05]}
            rotation-z={Math.cos(i * 1.7) * 0.8}
            rotation-x={Math.sin(i * 1.7) * 0.6}
          >
            <coneGeometry args={[0.035, 0.22, 5]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#1a5a3f' : '#236f50'} roughness={0.8} />
          </mesh>
        ))}
        <group position={[0, 0.02, 0.05]}>
          <mesh position={[-0.035, 0.02, 0]} rotation-z={0.55} scale={[1, 0.5, 0.35]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#cf2939" roughness={0.5} />
          </mesh>
          <mesh position={[0.035, 0.02, 0]} rotation-z={-0.55} scale={[1, 0.5, 0.35]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#cf2939" roughness={0.5} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#e02f43" roughness={0.45} />
          </mesh>
        </group>
      </group>
      <group ref={groupRef} rotation-y={orientY}>
        <sprite scale={hasBadge ? (isFigurine ? [0.78, 0.78, 1] : [1.02, 1.02, 1]) : [0.9, 0.9, 1]}>
          <spriteMaterial
            ref={glowRef}
            map={glowTexture()}
            color={wish.color}
            transparent
            opacity={hasBadge ? 0.2 : 0.38}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>

        {!hasBadge && (
          <group scale={PLAIN_ORNAMENT_SCALE}>
            <mesh key={wish.shape} ref={plainBodyRef} geometry={plainGeometry} castShadow receiveShadow>
              <meshPhysicalMaterial
                attach={isStar ? 'material-0' : 'material'}
                ref={materialRef}
                color={wish.color}
                roughness={0.22}
                metalness={0.3}
                clearcoat={0.85}
                clearcoatRoughness={0.12}
                emissive={wish.color}
                emissiveIntensity={0.2}
                flatShading={isCrystal}
              />
              {isStar && <meshStandardMaterial attach="material-1" {...GOLD_ORNAMENT_TRIM_OPTIONS} />}
              {/* Only the back faces of the larger shell show around the silhouette. */}
              <mesh geometry={plainGeometry} material={ORNAMENT_OUTLINE} scale={1.065} />
              {isCrystal && (
                <lineSegments geometry={CRYSTAL_EDGES} scale={1.005}>
                  <lineBasicMaterial color="#ffe0a6" toneMapped={false} />
                </lineSegments>
              )}
            </mesh>
            {wish.shape === 'ball' && (
              <>
                <mesh rotation-x={Math.PI / 2} material={GOLD_ORNAMENT_TRIM}>
                  <torusGeometry args={[0.2, 0.011, 8, 36]} />
                </mesh>
                <mesh position={[0, 0.2, 0]} material={GOLD_ORNAMENT_TRIM}>
                  <cylinderGeometry args={[0.055, 0.072, 0.07, 12]} />
                </mesh>
              </>
            )}
            <mesh position={[0, plainTop - 0.005, 0]} material={GOLD_ORNAMENT_TRIM}>
              <torusGeometry args={[0.03, 0.01, 8, 20]} />
            </mesh>
          </group>
        )}

        {hasBadge && (
          <group ref={faceRef}>
            {badgeKind === 'orb' ? (
              <ClanOrb badge={wish.badge} />
            ) : (
              <group scale={1.12}>
                <ClanCookie badge={wish.badge} />
              </group>
            )}
          </group>
        )}

        <mesh
          position={[0, 0, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            onHoverStart(wish, e);
          }}
          onPointerMove={(e) => {
            e.stopPropagation();
            onHoverMove(wish, e);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            onHoverEnd(wish);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(wish);
          }}
        >
          <sphereGeometry args={[isFigurine ? 0.6 : 0.55, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

function WishOrnaments({
  wishes,
  hoveredWishId,
  selectedId,
  swingRef,
  onHoverStart,
  onHoverMove,
  onHoverEnd,
  onSelect,
}: {
  wishes: PublicWish[];
  hoveredWishId: number | null;
  selectedId: number | null;
  swingRef: { current: OrnamentSwing };
  onHoverStart: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverMove: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverEnd: (wish: PublicWish) => void;
  onSelect: (wish: PublicWish) => void;
}) {
  return (
    <group>
      {wishes.map((wish) => (
        <WishOrnamentMemo
          key={wish.id}
          wish={wish}
          hovered={hoveredWishId === wish.id}
          selected={selectedId === wish.id}
          swingRef={swingRef}
          onHoverStart={onHoverStart}
          onHoverMove={onHoverMove}
          onHoverEnd={onHoverEnd}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene root                                                          */
/* ------------------------------------------------------------------ */

export interface HoverInfo {
  wish: PublicWish;
  x: number;
  y: number;
}

export type SceneKind = 'square' | 'room' | 'bar';

interface TreeSceneProps {
  wishes: PublicWish[];
  scene: SceneKind;
  snow: boolean;
  autoRotate: boolean;
  selectedId: number | null;
  onHoverChange: (info: HoverInfo | null) => void;
  onSelect: (wish: PublicWish) => void;
  onClearSelection: () => void;
  onReady?: () => void;
  onEnterRoom?: () => void;
  onOpenMeetupPhoto?: () => void;
  onEnterBar?: () => void;
  onKaban?: () => void;
  onManualRotate?: () => void;
}

export interface OrnamentSwing {
  velocity: number;
  delta: number;
}

const HOME_TARGET: [number, number, number] = [0, 4.1, 0];
const ROOM_TREE_SCALE = 0.82;

interface CameraFlight {
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  p1: THREE.Vector3;
  p2: THREE.Vector3;
  start: number;
  dur: number;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function CameraDirector({
  selectedPlacement,
  interactRef,
  cameraOverrideRef,
  scene,
  mobile,
}: {
  selectedPlacement: OrnamentPlacement | null;
  interactRef: { current: number };
  cameraOverrideRef: { current: boolean };
  scene: SceneKind;
  mobile: boolean;
}) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as {
    target: THREE.Vector3;
    update?: () => void;
  } | null;
  const wasFocused = useRef(false);
  const needsRestore = useRef(false);
  const savedPos = useRef(new THREE.Vector3());
  const savedTarget = useRef(new THREE.Vector3(0, 4.1, 0));
  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);
  const homePos = useMemo(
    () => new THREE.Vector3(...(scene === 'bar' ? barCameraPosition() : homeCameraPosition())),
    [scene],
  );
  const reduceMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );
  const flight = useRef<CameraFlight | null>(null);
  const goTo = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; duration: number } | null>(null);
  const c1 = useMemo(() => new THREE.Vector3(), []);
  const c2 = useMemo(() => new THREE.Vector3(), []);
  const bez = useMemo(() => new THREE.Vector3(), []);
  const persp = camera as THREE.PerspectiveCamera;

  const resetFov = () => {
    if ('fov' in persp && persp.fov !== 38) {
      persp.fov = 38;
      persp.updateProjectionMatrix();
    }
  };

  useEffect(() => {
    wasFocused.current = false;
    needsRestore.current = false;
    flight.current = null;
    resetFov();
    goTo.current = {
      pos: homePos.clone(),
      target: new THREE.Vector3(...(scene === 'bar' ? BAR_TARGET : HOME_TARGET)),
      duration: reduceMotion ? 0 : scene === 'square' ? 2.05 : 1.75,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homePos, reduceMotion, scene]);

  useFrame((_, delta) => {
    if (!controls) return;
    const now = performance.now();
    const activeNow = now - interactRef.current < 120;
    const focused = selectedPlacement !== null;

    if (focused && selectedPlacement) {
      if (!wasFocused.current) {
        savedPos.current.copy(camera.position);
        savedTarget.current.copy(controls.target);
        wasFocused.current = true;
        needsRestore.current = false;
        flight.current = null;
        goTo.current = null;
        resetFov();
      }
      // Let the user inspect the toy from another angle once they drag the camera.
      if (cameraOverrideRef.current) return;
      const k = 1 - Math.exp(-delta * 4.2);
      const scale = scene === 'room' ? ROOM_TREE_SCALE : 1;
      // The tree turns to bring the chosen toy to the front (+z), so its world
      // position after the turn is fixed and does not depend on the current angle.
      const radius = Math.hypot(selectedPlacement.x, selectedPlacement.z) * scale;
      const wy = selectedPlacement.y * scale;
      // Narrow portrait screens need a wider shot; the bottom sheet hides the lower part.
      targetVec.set(0, wy - (mobile ? 0.6 : 0), radius * 0.62);
      posVec.set(0, wy + (mobile ? 1.6 : 1.25), radius + (mobile ? 13.5 : 9.3));
      controls.target.lerp(targetVec, k);
      camera.position.lerp(posVec, k);
      camera.lookAt(controls.target);
      controls.update?.();
      return;
    }

    if (wasFocused.current) {
      wasFocused.current = false;
      needsRestore.current = true;
    }

    if (activeNow) {
      // The user grabbed the camera or tree: cancel any automatic flight immediately.
      needsRestore.current = false;
      flight.current = null;
      goTo.current = null;
      savedPos.current.copy(camera.position);
      savedTarget.current.copy(controls.target);
      resetFov();
      return;
    }

    // Smoothly return to the saved camera after closing a focused wish.
    if (needsRestore.current) {
      const k = 1 - Math.exp(-delta * 4.6);
      controls.target.lerp(savedTarget.current, k);
      camera.position.lerp(savedPos.current, k);
      camera.lookAt(controls.target);
      controls.update?.();
      if (
        camera.position.distanceTo(savedPos.current) < 0.05 &&
        controls.target.distanceTo(savedTarget.current) < 0.03
      ) {
        camera.position.copy(savedPos.current);
        controls.target.copy(savedTarget.current);
        camera.lookAt(controls.target);
        controls.update?.();
        needsRestore.current = false;
      }
      return;
    }

    // Build a cinematic flight for the queued destination (tree, character or intro).
    if (!flight.current && goTo.current) {
      const g = goTo.current;
      goTo.current = null;
      const dist = camera.position.distanceTo(g.pos);
      if (dist < 0.02 && controls.target.distanceTo(g.target) < 0.02) {
        camera.position.copy(g.pos);
        controls.target.copy(g.target);
        camera.lookAt(controls.target);
        controls.update?.();
        return;
      }
      const fromPos = camera.position.clone();
      const toPos = g.pos.clone();
      const lift = Math.min(2.4, dist * 0.11) + 0.25;
      const dx = toPos.x - fromPos.x;
      const dz = toPos.z - fromPos.z;
      const horiz = Math.hypot(dx, dz) || 1;
      const side = Math.min(1.8, dist * 0.075);
      const perpX = -dz / horiz;
      const perpZ = dx / horiz;
      const dotOut = (fromPos.x + toPos.x) * perpX + (fromPos.z + toPos.z) * perpZ;
      const sign = dotOut >= 0 ? 1 : -1;
      c1.copy(fromPos).lerp(toPos, 0.32);
      c1.x += perpX * sign * side;
      c1.y += lift * 0.85;
      c1.z += perpZ * sign * side;
      c2.copy(fromPos).lerp(toPos, 0.68);
      c2.x += perpX * sign * side * 0.6;
      c2.y += lift * 0.95;
      c2.z += perpZ * sign * side * 0.6;
      flight.current = {
        fromPos,
        toPos,
        fromTarget: controls.target.clone(),
        toTarget: g.target.clone(),
        p1: c1.clone(),
        p2: c2.clone(),
        start: now,
        dur: g.duration <= 0 ? 0.001 : g.duration,
      };
    }

    if (flight.current) {
      const f = flight.current;
      const raw = Math.min(1, Math.max(0, (now - f.start) / (f.dur * 1000)));
      const e = easeInOutCubic(raw);
      const u = 1 - e;
      const b0 = u * u * u;
      const b1 = 3 * u * u * e;
      const b2 = 3 * u * e * e;
      const b3 = e * e * e;
      bez
        .set(0, 0, 0)
        .addScaledVector(f.fromPos, b0)
        .addScaledVector(f.p1, b1)
        .addScaledVector(f.p2, b2)
        .addScaledVector(f.toPos, b3);
      camera.position.copy(bez);
      controls.target.lerpVectors(f.fromTarget, f.toTarget, e);
      camera.lookAt(controls.target);
      if ('fov' in persp) {
        // A subtle breath of zoom mid-flight makes the arrival feel more alive.
        persp.fov = 38 + Math.sin(e * Math.PI) * 1.6;
        persp.updateProjectionMatrix();
      }
      controls.update?.();
      if (raw >= 1) {
        camera.position.copy(f.toPos);
        controls.target.copy(f.toTarget);
        resetFov();
        camera.lookAt(controls.target);
        controls.update?.();
        flight.current = null;
      }
    }
  });
  return null;
}

const CozyRoomMemo = memo(CozyRoom);
const MedievalSquareMemo = memo(MedievalSquare);
const TreeTrunkMemo = memo(TreeTrunk);
const DetailedTreeMemo = memo(DetailedTree);
const FrostDustMemo = memo(FrostDust);
const FairyLightsMemo = memo(FairyLights);
const LightHalosMemo = memo(LightHalos);
const SpiralGarlandMemo = memo(SpiralGarland);
const TreeStarMemo = memo(TreeStar);
const GiftsMemo = memo(Gifts);
const UnderTreeToysMemo = memo(UnderTreeToys);
const StaticDecorationsMemo = memo(StaticDecorations);
const SnowfallMemo = memo(Snowfall);
const WishOrnamentsMemo = memo(WishOrnaments);
const WishOrnamentMemo = memo(WishOrnament);

interface SceneResourceBucket {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
}

function collectSceneResources(root: THREE.Object3D, bucket: SceneResourceBucket) {
  root.traverse((o) => {
    const obj = o as unknown as {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (obj.geometry) bucket.geometries.add(obj.geometry);
    const material = obj.material;
    if (!material) return;
    const mats = Array.isArray(material) ? material : [material];
    for (const m of mats) {
      if (!m || bucket.materials.has(m)) continue;
      bucket.materials.add(m);
      for (const key in m) {
        const value = (m as unknown as Record<string, unknown>)[key];
        if (value && (value as THREE.Texture).isTexture) bucket.textures.add(value as THREE.Texture);
      }
    }
  });
}

/**
 * Releases geometries, materials and textures created outside the JSX graph (props / useMemo / canvas helpers)
 * when the scene branch unmounts. R3F only disposes objects it instantiated itself, so without this the scene
 * switch leaks GPU memory. Textures marked `userData.shared` are cached module-wide and stay alive.
 */
function SceneResources({ children }: { children?: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const bucketRef = useRef<SceneResourceBucket | null>(null);
  bucketRef.current ??= { geometries: new Set(), materials: new Set(), textures: new Set() };
  useLayoutEffect(() => {
    if (ref.current) collectSceneResources(ref.current, bucketRef.current!);
  });
  useEffect(
    () => () => {
      const bucket = bucketRef.current;
      if (!bucket) return;
      if (ref.current) collectSceneResources(ref.current, bucket);
      bucket.textures.forEach((t) => {
        if (!t.userData?.shared) t.dispose();
      });
      bucket.materials.forEach((m) => m.dispose());
      bucket.geometries.forEach((g) => g.dispose());
      bucket.geometries.clear();
      bucket.materials.clear();
      bucket.textures.clear();
    },
    [],
  );
  return <group ref={ref}>{children}</group>;
}

function SceneContent({
  wishes,
  scene,
  snow,
  autoRotate,
  selectedId,
  onHoverChange,
  onSelect,
  onClearSelection,
  onReady,
  onEnterRoom,
  onOpenMeetupPhoto,
  onEnterBar,
  onKaban,
  onManualRotate,
  mobile,
}: TreeSceneProps & { mobile: boolean }) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const interactRef = useRef(0);
  const treeInteractRef = useRef(0);
  const cameraOverrideRef = useRef(false);
  const treeRef = useRef<THREE.Group>(null);
  const swingRef = useRef<OrnamentSwing>({ velocity: 0, delta: 0 });
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const homeDistance = useMemo(() => {
    const [x, y, z] = homeCameraPosition();
    return Math.hypot(x, y - HOME_TARGET[1], z);
  }, []);
  const barHomeDistance = useMemo(() => {
    const [x, y, z] = barCameraPosition();
    return Math.hypot(x, y - BAR_TARGET[1], z);
  }, []);
  const dragRef = useRef({
    mode: 'none' as 'none' | 'tree' | 'camera' | 'pan',
    pointerId: -1,
    lastX: 0,
    lastY: 0,
    moved: 0,
    notified: false,
  });
  // Active touches (pointerId → position) and two-finger pinch zoom state.
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ dist: number } | null>(null);
  const gl = useThree((state) => state.gl);
  useLayoutEffect(() => {
    // Unmounting a scene's objects does not fire their pointer-out handlers.
    gl.domElement.style.cursor = '';
  }, [gl, scene]);
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as {
    target: THREE.Vector3;
    update?: () => void;
  } | null;
  const treeHitMesh = useMemo(() => {
    const geo = new THREE.ConeGeometry(2.95, 6.8, 18, 1, true);
    geo.translate(0, 4.55, 0);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial());
    mesh.updateMatrixWorld(true);
    return mesh;
  }, []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const orbitNdc = useMemo(() => new THREE.Vector2(), []);
  const orbitVec = useMemo(() => new THREE.Vector3(), []);
  const orbitSph = useMemo(() => new THREE.Spherical(), []);
  const panRight = useMemo(() => new THREE.Vector3(), []);
  const panUp = useMemo(() => new THREE.Vector3(), []);
  const panMove = useMemo(() => new THREE.Vector3(), []);
  const panTarget = useMemo(() => new THREE.Vector3(), []);
  useEffect(
    () => () => {
      treeHitMesh.geometry.dispose();
      (treeHitMesh.material as THREE.Material).dispose();
    },
    [treeHitMesh],
  );

  const selectedPlacement = useMemo(() => {
    if (selectedId == null) return null;
    const wish = wishes.find((w) => w.id === selectedId);
    return wish ? ornamentPlacement(wish.slot, wish.spot, ornamentRadialInset(wish)) : null;
  }, [wishes, selectedId]);

  useEffect(() => {
    cameraOverrideRef.current = false;
  }, [selectedId]);

  useFrame((_, delta) => {
    const g = treeRef.current;
    if (!g) return;
    if (selectedPlacement) {
      // Turn the tree like a turntable so the selected toy faces the camera (+z).
      const target = selectedPlacement.angle - Math.PI / 2;
      let diff = target - g.rotation.y;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      g.rotation.y += diff * Math.min(1, delta * 4.2);
    } else if (
      autoRotate &&
      hoveredId === null &&
      dragRef.current.mode !== 'tree' &&
      performance.now() - treeInteractRef.current > 1400
    ) {
      g.rotation.y += delta * 0.14;
    }
    // Manual drag impulse → ornaments sway gently and settle back to rest.
    const sw = swingRef.current;
    const instant = sw.delta / Math.max(delta, 0.001);
    sw.delta = 0;
    sw.velocity += (instant - sw.velocity) * Math.min(1, delta * 9);
    if (Math.abs(sw.velocity) < 0.0005) sw.velocity = 0;
  });

  const callbacksRef = useRef({ onHoverChange, onSelect, onClearSelection, onReady, onManualRotate });
  callbacksRef.current = { onHoverChange, onSelect, onClearSelection, onReady, onManualRotate };

  // Grab the tree to spin it 360°; drag the background to orbit the camera;
  // right-drag pans, wheel zooms. Both the tree and the camera stay fully controllable.
  useEffect(() => {
    const el = gl.domElement;
    const onContextMenu = (e: Event) => e.preventDefault();
    const pinchDistance = () => {
      const pts = [...pointersRef.current.values()];
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };
    const onDown = (e: PointerEvent) => {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (e.pointerType !== 'mouse' && pointersRef.current.size >= 2) {
        // Two fingers on a touch screen pinch-zoom instead of rotating.
        dragRef.current.mode = 'none';
        dragRef.current.moved = 99;
        pinchRef.current = { dist: Math.max(1, pinchDistance()) };
        interactRef.current = performance.now();
        treeInteractRef.current = interactRef.current;
        return;
      }
      if (!e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
      if (e.pointerType !== 'mouse' && e.button !== 0) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      let mode: 'tree' | 'camera' | 'pan' = 'camera';
      if (e.pointerType === 'mouse' && e.button === 2) {
        mode = 'pan';
      } else {
        orbitNdc.set(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1,
        );
        raycaster.setFromCamera(orbitNdc, camera);
        mode =
          sceneRef.current !== 'bar' && raycaster.intersectObject(treeHitMesh, false).length > 0
            ? 'tree'
            : 'camera';
      }
      dragRef.current = {
        mode,
        pointerId: e.pointerId,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: 0,
        notified: false,
      };
      interactRef.current = performance.now();
      if (mode === 'tree') treeInteractRef.current = interactRef.current;
    };
    const onMove = (e: PointerEvent) => {
      const tracked = pointersRef.current.get(e.pointerId);
      if (tracked) {
        tracked.x = e.clientX;
        tracked.y = e.clientY;
      }
      const pinch = pinchRef.current;
      if (pinch && pointersRef.current.size >= 2) {
        const dist = Math.max(1, pinchDistance());
        if (dist !== pinch.dist && controls) {
          orbitVec.copy(camera.position).sub(controls.target);
          const minD = sceneRef.current === 'bar' ? 2.2 : 4.6;
          const maxD =
            sceneRef.current === 'room'
              ? homeDistance + 0.2
              : sceneRef.current === 'bar'
                ? barHomeDistance + 3.5
                : 30;
          orbitVec.setLength(
            THREE.MathUtils.clamp(orbitVec.length() * (pinch.dist / dist), minD, maxD),
          );
          camera.position.copy(controls.target).add(orbitVec);
          camera.lookAt(controls.target);
          controls.update?.();
          interactRef.current = performance.now();
          treeInteractRef.current = interactRef.current;
          if (!dragRef.current.notified) {
            dragRef.current.notified = true;
            callbacksRef.current.onManualRotate?.();
          }
        }
        pinch.dist = dist;
        return;
      }
      const d = dragRef.current;
      if (d.mode === 'none' || e.pointerId !== d.pointerId) return;
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      if (dx === 0 && dy === 0) return;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.moved += Math.abs(dx) + Math.abs(dy);
      if (d.mode === 'tree') {
        const g = treeRef.current;
        const dRot = dx * 0.0085;
        if (g) g.rotation.y += dRot;
        swingRef.current.delta += dRot;
        if (!d.notified && d.moved > 5) {
          d.notified = true;
          callbacksRef.current.onManualRotate?.();
        }
      } else if (controls) {
        if (d.mode === 'camera') {
          if (d.moved > 4) cameraOverrideRef.current = true;
          orbitVec.copy(camera.position).sub(controls.target);
          orbitSph.setFromVector3(orbitVec);
          const maxTheta = 1.0;
          const barMode = sceneRef.current === 'bar';
          orbitSph.theta = THREE.MathUtils.clamp(
            orbitSph.theta - dx * 0.0055,
            barMode ? -0.68 : -maxTheta,
            barMode ? 0.68 : maxTheta,
          );
          if (sceneRef.current === 'room') {
            orbitSph.theta = THREE.MathUtils.clamp(orbitSph.theta, -0.38, 0.38);
          }
          orbitSph.phi = THREE.MathUtils.clamp(
            orbitSph.phi - dy * 0.0045,
            barMode ? Math.PI * 0.3 : Math.PI * 0.24,
            Math.PI * 0.56,
          );
          orbitVec.setFromSpherical(orbitSph);
          camera.position.copy(controls.target).add(orbitVec);
          camera.lookAt(controls.target);
          controls.update?.();
        } else {
          const dist = camera.position.distanceTo(controls.target);
          const scale = dist * 0.0014;
          panRight.setFromMatrixColumn(camera.matrixWorld, 0);
          panUp.setFromMatrixColumn(camera.matrixWorld, 1);
          panMove
            .set(0, 0, 0)
            .addScaledVector(panRight, -dx * scale)
            .addScaledVector(panUp, dy * scale);
          // Keep the view anchored near the square so panning can never get lost
          // and zooming out always returns to a full overview.
          panTarget.copy(controls.target).add(panMove);
          const barMode = sceneRef.current === 'bar';
          const limit = sceneRef.current === 'room' ? 2.4 : barMode ? 3.6 : 4.8;
          panTarget.x = THREE.MathUtils.clamp(panTarget.x, -limit, limit);
          panTarget.z = THREE.MathUtils.clamp(panTarget.z, -limit, limit);
          panTarget.y = THREE.MathUtils.clamp(
            panTarget.y,
            barMode ? 1.4 : 2.2,
            sceneRef.current === 'room' ? 6.0 : barMode ? 4.6 : 6.8,
          );
          panMove.copy(panTarget).sub(controls.target);
          controls.target.copy(panTarget);
          camera.position.add(panMove);
          camera.lookAt(controls.target);
          controls.update?.();
        }
      }
      interactRef.current = performance.now();
      if (d.mode === 'tree') treeInteractRef.current = interactRef.current;
    };
    const onUp = (e: PointerEvent) => {
      pointersRef.current.delete(e.pointerId);
      if (pinchRef.current) {
        if (pointersRef.current.size < 2) pinchRef.current = null;
        if (dragRef.current.mode === 'none') {
          interactRef.current = performance.now();
          return;
        }
      }
      if (dragRef.current.mode === 'none') return;
      if (e.pointerId !== dragRef.current.pointerId) return;
      const endedMode = dragRef.current.mode;
      dragRef.current.mode = 'none';
      interactRef.current = performance.now();
      if (endedMode === 'tree') treeInteractRef.current = interactRef.current;
    };
    el.addEventListener('contextmenu', onContextMenu);
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      el.removeEventListener('contextmenu', onContextMenu);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      pointersRef.current.clear();
      pinchRef.current = null;
    };
  }, [
    gl,
    camera,
    controls,
    treeHitMesh,
    raycaster,
    orbitNdc,
    orbitVec,
    orbitSph,
    panRight,
    panUp,
    panMove,
    panTarget,
    homeDistance,
    barHomeDistance,
  ]);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => callbacksRef.current.onReady?.());
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  const handleHoverStart = useCallback((wish: PublicWish, event: ThreeEvent<PointerEvent>) => {
    // Touch screens tap-to-open the panel; no hover tooltip on touch.
    if (event.nativeEvent.pointerType === 'touch') return;
    setHoveredId(wish.id);
    callbacksRef.current.onHoverChange({
      wish,
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
    });
  }, []);
  const handleHoverMove = useCallback((wish: PublicWish, event: ThreeEvent<PointerEvent>) => {
    if (event.nativeEvent.pointerType === 'touch') return;
    callbacksRef.current.onHoverChange({
      wish,
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
    });
  }, []);
  const handleHoverEnd = useCallback((wish: PublicWish) => {
    setHoveredId((prev) => (prev === wish.id ? null : prev));
    callbacksRef.current.onHoverChange(null);
  }, []);
  const handleSelect = useCallback(
    (wish: PublicWish) => {
      // A finger wobbles more than a mouse: allow a slightly larger tap radius.
      if (dragRef.current.moved > (mobile ? 10 : 6)) return;
      callbacksRef.current.onSelect(wish);
    },
    [mobile],
  );

  useEffect(() => {
    if (hoveredId !== null && !wishes.some((w) => w.id === hoveredId)) {
      setHoveredId(null);
      callbacksRef.current.onHoverChange(null);
    }
  }, [wishes, hoveredId]);

  const inRoom = scene === 'room';
  const inBar = scene === 'bar';
  const inInterior = inRoom || inBar;
  const backdrop = inBar ? '#0b0704' : inRoom ? '#070505' : '#050a1c';
  return (
    <>
      <color attach="background" args={[backdrop]} />
      <fog attach="fog" args={[backdrop, inBar ? 22 : 26, inBar ? 56 : 88]} />

      {inBar ? (
        <SceneResources key="bar">
          <GarlicBarMemo onKaban={onKaban} />
        </SceneResources>
      ) : inRoom ? (
        <SceneResources key="room">
          <ambientLight intensity={0.38} color="#ffd9ba" />
          <hemisphereLight args={['#8ea6d8', '#3a1e0e', 0.34]} />
          <directionalLight position={[-5, 8, -4]} intensity={0.55} color="#9fc4ff" />
          <directionalLight
            position={[5, 8, 7]}
            intensity={1.15}
            color="#ffcf9f"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-9}
            shadow-camera-right={9}
            shadow-camera-top={9}
            shadow-camera-bottom={-9}
            shadow-camera-near={1}
            shadow-camera-far={40}
            shadow-bias={-0.0005}
            shadow-normalBias={0.03}
          />
          <pointLight position={[0, 3.4, 5]} intensity={22} distance={16} decay={2} color="#ffd9a0" />
          <pointLight position={[0, 2.2, 4.5]} intensity={7} distance={11} decay={2} color="#ffd0a0" />
          <CozyRoomMemo onOpenMeetupPhoto={onOpenMeetupPhoto} />
        </SceneResources>
      ) : (
        <SceneResources key="square">
          <ambientLight intensity={0.4} color="#a9c0ea" />
          <hemisphereLight args={['#cfe0ff', '#1a2840', 0.42]} />
          <directionalLight
            position={[-8, 12, 9]}
            intensity={1.85}
            color="#cfe0ff"
            castShadow
            shadow-mapSize={[mobile ? 512 : 1024, mobile ? 512 : 1024]}
            shadow-camera-left={-18}
            shadow-camera-right={18}
            shadow-camera-top={16}
            shadow-camera-bottom={-14}
            shadow-camera-near={1}
            shadow-camera-far={60}
            shadow-bias={-0.0004}
            shadow-normalBias={0.04}
          />          <directionalLight position={[6, 6, -6]} intensity={0.8} color="#ffb37a" />
          <pointLight position={[0, 3.4, 6]} intensity={20} distance={18} decay={2} color="#ffd9a0" />
          <pointLight position={[0, 7.5, 0.8]} intensity={22} distance={12} decay={2} color="#ffcf8a" />
          <pointLight position={[0, 2.2, 4.5]} intensity={6} distance={11} decay={2} color="#ffd0a0" />
          <MedievalSquareMemo onEnterRoom={onEnterRoom} onEnterBar={onEnterBar} />
        </SceneResources>
      )}
      {!inBar && (
        <SceneResources key="tree">
          <ShadowFlags version={wishes.length}>
            <group ref={treeRef} scale={inRoom ? ROOM_TREE_SCALE : 1}>
              <TreeTrunkMemo />
              <DetailedTreeMemo />
              <FrostDustMemo count={mobile ? 260 : 520} />
              <FairyLightsMemo />
              <LightHalosMemo step={mobile ? 7 : 4} />
              {!inRoom && <SpiralGarlandMemo />}
              <TreeStarMemo />
              <StaticDecorationsMemo />
              <WishOrnamentsMemo
                wishes={wishes}
                hoveredWishId={hoveredId}
                selectedId={selectedId}
                swingRef={swingRef}
                onHoverStart={handleHoverStart}
                onHoverMove={handleHoverMove}
                onHoverEnd={handleHoverEnd}
                onSelect={handleSelect}
              />
            </group>
            <group scale={inRoom ? ROOM_TREE_SCALE : 1}>
              <GiftsMemo />
              <UnderTreeToysMemo />
            </group>
          </ShadowFlags>
        </SceneResources>
      )}
      {!inInterior && (
        <SnowfallMemo enabled={snow} count={mobile ? SNOW_COUNT_MOBILE : SNOW_COUNT} />
      )}

      <OrbitControls
        makeDefault
        enablePan={false}
        enableRotate={false}
        enableDamping
        dampingFactor={0.06}
        target={inBar ? BAR_TARGET : HOME_TARGET}
        minDistance={inBar ? 2.2 : 3.4}
        maxDistance={inRoom ? homeDistance + 0.2 : inBar ? barHomeDistance + 3.5 : 40}
        zoomSpeed={0.75}
        onStart={() => {
          interactRef.current = performance.now();
        }}
        onEnd={() => {
          interactRef.current = performance.now();
        }}
      />
      <CameraDirector
        selectedPlacement={selectedPlacement}
        interactRef={interactRef}
        cameraOverrideRef={cameraOverrideRef}
        scene={scene}
        mobile={mobile}
      />

      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          onClearSelection();
        }}
      >
        <boxGeometry args={[0.1, 0.1, 0.1]} />
      </mesh>
    </>
  );
}

const SceneContentMemo = memo(SceneContent);

export default function TreeScene(props: TreeSceneProps) {
  const camera = useMemo(() => introCameraPosition(), []);
  const mobile = useMobileUi();
  return (
    <Canvas
      shadows="soft"
      dpr={mobile ? [1, 1.3] : [1, 1.6]}
      camera={{ position: camera, fov: 38, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.12;
        try {
          const pmrem = new THREE.PMREMGenerator(gl);
          const envScene = new RoomEnvironment();
          scene.environment = pmrem.fromScene(envScene, 0.04).texture;
          scene.environmentIntensity = 0.3;
          pmrem.dispose();
        } catch {
          /* environment reflections are optional */
        }
      }}
      onPointerMissed={() => props.onClearSelection()}
    >
      <Suspense fallback={null}>
        <SceneContentMemo {...props} mobile={mobile} />
      </Suspense>
    </Canvas>
  );
}
