import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, useTexture } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { badgeInfo, type BadgeId, type PublicWish } from '../../shared/types';
import CozyRoom from './Room';
import MedievalSquare from './MedievalSquare';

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

/** Deterministic sun-flower placement of a wish on the tree silhouette. */
export function ornamentPlacement(slot: number): OrnamentPlacement {
  const k = Math.max(0, Math.floor(slot)) + 1;
  const frac = (k * 0.6180339887498949) % 1;
  const angle = k * 2.399963229728653;
  const y = 1.44 + frac * 4.92;
  const r = treeSurfaceRadius(y) + 0.34;
  return { x: Math.cos(angle) * r, y, z: Math.sin(angle) * r, angle };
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

function initialCameraPosition(): [number, number, number] {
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
      const needleCount = isSub ? 9 : 15;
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
  const data = useMemo(buildBranchCards, []);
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
  const geometry = useMemo(() => makeStarGeometry(0.52, 0.22, 0.16), []);
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock, camera }) => {
    if (!ref.current) return;
    // Billboards the star toward the camera so it never turns edge-on while orbiting.
    ref.current.quaternion.copy(camera.quaternion);
    ref.current.rotateZ(Math.sin(clock.elapsedTime * 0.9) * 0.14);
  });
  return (
    <group position={[0, 7.68, 0]}>
      <pointLight color="#ffd27a" intensity={45} distance={13} decay={2} />
      <sprite scale={[4.6, 4.6, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc56b"
          transparent
          opacity={0.5}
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
            emissiveIntensity={2.1}
            metalness={0.55}
            roughness={0.22}
            toneMapped={false}
          />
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
          opacity={0.32}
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

function FrostDust() {
  const positions = useMemo(() => {
    const rnd = seededRandom(4242);
    const arr = new Float32Array(520 * 3);
    for (let i = 0; i < 520; i++) {
      const y = 1.3 + rnd() * 5.35;
      const angle = rnd() * Math.PI * 2;
      const r = treeSurfaceRadius(y) + 0.02 + rnd() * 0.07;
      arr[i * 3] = Math.cos(angle) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(angle) * r;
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

export function LightHalos() {
  const data = useLightData();
  const halos = useMemo(() => data.filter((_, i) => i % 4 === 0), [data]);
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

function Snowfall({ enabled }: { enabled: boolean }) {
  const geometryRef = useRef<THREE.BufferGeometry>(null);
  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(SNOW_COUNT * 3);
    const spd = new Float32Array(SNOW_COUNT);
    const pha = new Float32Array(SNOW_COUNT);
    for (let i = 0; i < SNOW_COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = Math.random() * 16 - 0.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
      spd[i] = 0.55 + Math.random() * 1.35;
      pha[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, phases: pha };
  }, []);

  useFrame(({ clock }, delta) => {
    if (!enabled) return;
    const attr = geometryRef.current?.attributes.position;
    if (!attr) return;
    const arr = attr.array as Float32Array;
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    for (let i = 0; i < SNOW_COUNT; i++) {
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
          emissiveIntensity={0.16}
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
const TOY_MATS = {
  gray: { color: '#9bafbd', roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12 },
  grayLight: { color: '#c2d0d8', roughness: 0.26, metalness: 0.1, clearcoat: 0.9, clearcoatRoughness: 0.16 },
  grayDark: { color: '#778a99', roughness: 0.28, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.18 },
  white: { color: '#f7f3ea', roughness: 0.34, metalness: 0.02, clearcoat: 0.8, clearcoatRoughness: 0.2 },
  red: { color: '#d9283c', roughness: 0.22, metalness: 0.08, clearcoat: 1, clearcoatRoughness: 0.12 },
  redSoft: { color: '#e04b55', roughness: 0.3, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.16 },
  black: { color: '#14161c', roughness: 0.25, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.15 },
  gold: { color: '#f0bf4e', roughness: 0.2, metalness: 0.85, clearcoat: 0.7, clearcoatRoughness: 0.15, emissive: '#7a4a10', emissiveIntensity: 0.3 },
  brown: { color: '#b86945', roughness: 0.28, metalness: 0.08, clearcoat: 0.95, clearcoatRoughness: 0.16 },
  brownDark: { color: '#5e3925', roughness: 0.34, metalness: 0.06, clearcoat: 0.8, clearcoatRoughness: 0.2 },
  brownLight: { color: '#d6a07a', roughness: 0.32, metalness: 0.04, clearcoat: 0.85, clearcoatRoughness: 0.2 },
  pink: { color: '#d98266', roughness: 0.26, metalness: 0.06, clearcoat: 0.95, clearcoatRoughness: 0.15 },
  pinkDark: { color: '#7a3320', roughness: 0.24, metalness: 0.08, clearcoat: 0.95, clearcoatRoughness: 0.14 },
  snoutPink: { color: '#e57f63', roughness: 0.28, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.18 },
  iceBlue: { color: '#d6e6f2', roughness: 0.25, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.15 },
  amber: { color: '#e7a12c', roughness: 0.18, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.1, emissive: '#7a4a05', emissiveIntensity: 0.35 },
  glass: { color: '#dcecf5', roughness: 0.05, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.45 },
} as const;

function ToyLoop({ y }: { y: number }) {
  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.05, 16]} />
        <meshPhysicalMaterial {...TOY_MATS.gold} />
      </mesh>
      <mesh position={[0, 0.075, 0]}>
        <torusGeometry args={[0.032, 0.011, 10, 26]} />
        <meshPhysicalMaterial {...TOY_MATS.gold} />
      </mesh>
    </group>
  );
}

function ElephantToy() {
  const trunkGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.18, 0.08, 0.25),
      new THREE.Vector3(-0.22, -0.04, 0.31),
      new THREE.Vector3(-0.25, -0.17, 0.3),
      new THREE.Vector3(-0.18, -0.27, 0.29),
      new THREE.Vector3(-0.08, -0.27, 0.28),
    ]);
    return new THREE.TubeGeometry(curve, 28, 0.047, 10, false);
  }, []);
  return (
    <group position={[0, 0.05, 0]}>
      {/* body */}
      <mesh position={[0.07, -0.02, -0.03]} scale={[0.32, 0.27, 0.24]}>
        <sphereGeometry args={[1, 28, 22]} />
        <meshPhysicalMaterial {...TOY_MATS.gray} />
      </mesh>
      <mesh position={[0.1, -0.06, 0.07]} scale={[0.22, 0.2, 0.19]}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshPhysicalMaterial {...TOY_MATS.grayLight} />
      </mesh>
      {/* legs */}
      {[
        [-0.05, -0.26, 0.1],
        [0.22, -0.26, 0.1],
        [-0.07, -0.25, -0.13],
        [0.25, -0.25, -0.12],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <cylinderGeometry args={[0.075, 0.085, 0.18, 16]} />
          <meshPhysicalMaterial {...TOY_MATS.gray} />
        </mesh>
      ))}
      {/* head */}
      <mesh position={[-0.16, 0.15, 0.08]} scale={[0.21, 0.2, 0.19]}>
        <sphereGeometry args={[1, 28, 22]} />
        <meshPhysicalMaterial {...TOY_MATS.gray} />
      </mesh>
      {/* ears */}
      <mesh position={[-0.37, 0.16, 0.04]} rotation-y={0.3} rotation-z={0.15} scale={[0.12, 0.19, 0.055]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshPhysicalMaterial {...TOY_MATS.grayLight} />
      </mesh>
      <mesh position={[0.04, 0.17, 0.03]} rotation-y={-0.25} rotation-z={-0.12} scale={[0.11, 0.18, 0.055]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshPhysicalMaterial {...TOY_MATS.grayLight} />
      </mesh>
      {/* eyes */}
      {[
        [-0.26, 0.2, 0.245],
        [-0.11, 0.21, 0.255],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[0.023, 12, 10]} />
          <meshPhysicalMaterial {...TOY_MATS.black} />
        </mesh>
      ))}
      {/* trunk */}
      <mesh geometry={trunkGeo}>
        <meshPhysicalMaterial {...TOY_MATS.gray} />
      </mesh>
      {/* santa hat */}
      <group position={[-0.15, 0.33, 0.05]} rotation-z={-0.16}>
        <mesh position={[0, 0.1, 0]}>
          <coneGeometry args={[0.16, 0.26, 24]} />
          <meshPhysicalMaterial {...TOY_MATS.red} />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.135, 0.045, 12, 28]} />
          <meshPhysicalMaterial {...TOY_MATS.white} />
        </mesh>
        <mesh position={[0.08, 0.25, 0]}>
          <sphereGeometry args={[0.05, 14, 12]} />
          <meshPhysicalMaterial {...TOY_MATS.white} />
        </mesh>
      </group>
      {/* beer mug */}
      <group position={[-0.36, -0.2, 0.27]}>
        <mesh>
          <cylinderGeometry args={[0.075, 0.068, 0.16, 20]} />
          <meshPhysicalMaterial {...TOY_MATS.amber} />
        </mesh>
        <mesh position={[0, 0.085, 0]}>
          <cylinderGeometry args={[0.08, 0.078, 0.035, 20]} />
          <meshPhysicalMaterial {...TOY_MATS.glass} />
        </mesh>
        <mesh position={[0, 0.115, 0]}>
          <sphereGeometry args={[0.062, 14, 12]} />
          <meshPhysicalMaterial {...TOY_MATS.white} />
        </mesh>
        <mesh position={[0.095, 0, 0]}>
          <torusGeometry args={[0.055, 0.022, 10, 22, Math.PI]} />
          <meshPhysicalMaterial {...TOY_MATS.grayLight} />
        </mesh>
        <mesh position={[-0.04, 0.13, 0.01]}>
          <sphereGeometry args={[0.04, 12, 10]} />
          <meshPhysicalMaterial {...TOY_MATS.white} />
        </mesh>
      </group>
      <ToyLoop y={0.46} />
    </group>
  );
}

function HorseToy() {
  const maneBeads: Array<[number, number, number, number]> = [
    [-0.02, 0.32, -0.01, 0.06],
    [0.06, 0.27, -0.03, 0.065],
    [0.14, 0.2, -0.05, 0.07],
    [0.2, 0.11, -0.06, 0.075],
    [0.23, 0.0, -0.06, 0.075],
    [0.24, -0.12, -0.06, 0.07],
  ];
  return (
    <group position={[0, 0.12, 0]}>
      {/* neck / bust */}
      <mesh position={[0.06, -0.1, -0.03]} scale={[0.2, 0.27, 0.18]}>
        <sphereGeometry args={[1, 26, 20]} />
        <meshPhysicalMaterial {...TOY_MATS.brown} />
      </mesh>
      {/* dark mane behind */}
      <mesh position={[0.22, -0.02, -0.05]} scale={[0.11, 0.26, 0.14]}>
        <sphereGeometry args={[1, 22, 18]} />
        <meshPhysicalMaterial {...TOY_MATS.black} />
      </mesh>
      {/* head */}
      <mesh position={[-0.11, 0.08, 0.05]} rotation-z={-0.5} scale={[0.155, 0.26, 0.16]}>
        <sphereGeometry args={[1, 26, 20]} />
        <meshPhysicalMaterial {...TOY_MATS.brown} />
      </mesh>
      {/* muzzle */}
      <mesh position={[-0.26, -0.13, 0.09]} scale={[0.135, 0.12, 0.13]}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshPhysicalMaterial {...TOY_MATS.brownLight} />
      </mesh>
      <mesh position={[-0.33, -0.11, 0.12]} scale={[0.04, 0.035, 0.035]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshPhysicalMaterial {...TOY_MATS.brownDark} />
      </mesh>
      {/* ear */}
      <mesh position={[-0.02, 0.29, 0.01]} rotation-z={-0.25}>
        <coneGeometry args={[0.055, 0.13, 14]} />
        <meshPhysicalMaterial {...TOY_MATS.brown} />
      </mesh>
      <mesh position={[-0.02, 0.29, 0.055]} rotation-z={-0.25} scale={[0.55, 0.8, 0.4]}>
        <coneGeometry args={[0.055, 0.13, 14]} />
        <meshPhysicalMaterial {...TOY_MATS.brownLight} />
      </mesh>
      {/* mane beads */}
      {maneBeads.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[0.8, 1.15, 0.9]}>
          <sphereGeometry args={[r, 14, 12]} />
          <meshPhysicalMaterial {...TOY_MATS.black} />
        </mesh>
      ))}
      {/* eye */}
      <mesh position={[-0.12, 0.14, 0.205]}>
        <sphereGeometry args={[0.024, 12, 10]} />
        <meshPhysicalMaterial {...TOY_MATS.black} />
      </mesh>
      {/* champagne flute */}
      <group position={[0.02, -0.22, 0.25]} rotation-z={-0.12}>
        <mesh position={[0, 0.05, 0]}>
          <sphereGeometry args={[0.085, 18, 16]} />
          <meshPhysicalMaterial {...TOY_MATS.glass} />
        </mesh>
        <mesh position={[0, 0.03, 0]} scale={[0.8, 0.85, 0.8]}>
          <sphereGeometry args={[0.07, 16, 14]} />
          <meshPhysicalMaterial {...TOY_MATS.amber} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.012, 0.016, 0.16, 10]} />
          <meshPhysicalMaterial {...TOY_MATS.glass} />
        </mesh>
        <mesh position={[0, -0.125, 0]} scale={[1, 0.25, 1]}>
          <sphereGeometry args={[0.07, 14, 10]} />
          <meshPhysicalMaterial {...TOY_MATS.glass} />
        </mesh>
        {[
          [-0.02, 0.06, 0.05],
          [0.02, 0.09, 0.04],
          [0.0, 0.02, 0.055],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[0.013, 8, 8]} />
            <meshPhysicalMaterial {...TOY_MATS.gold} />
          </mesh>
        ))}
      </group>
      {/* santa hat */}
      <group position={[-0.04, 0.27, 0.03]} rotation-z={0.12}>
        <mesh position={[0, 0.11, 0]}>
          <coneGeometry args={[0.16, 0.24, 24]} />
          <meshPhysicalMaterial {...TOY_MATS.red} />
        </mesh>
        <mesh position={[0, 0.0, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.145, 0.043, 12, 28]} />
          <meshPhysicalMaterial {...TOY_MATS.white} />
        </mesh>
        {[-0.15, -0.075, 0, 0.075, 0.15].map((x, i) => (
          <mesh key={i} position={[x, 0.01 + Math.abs(x) * 0.08, 0.126 - Math.abs(x) * 0.12]}>
            <sphereGeometry args={[0.047, 14, 12]} />
            <meshPhysicalMaterial {...TOY_MATS.white} />
          </mesh>
        ))}
        <mesh position={[0.12, 0.2, 0.02]}>
          <sphereGeometry args={[0.052, 14, 12]} />
          <meshPhysicalMaterial {...TOY_MATS.white} />
        </mesh>
      </group>
      <ToyLoop y={0.39} />
    </group>
  );
}

function BoarToy() {
  const beard: Array<[number, number, number, number]> = [
    [-0.22, -0.16, 0.1, 0.075],
    [-0.13, -0.22, 0.12, 0.085],
    [-0.02, -0.25, 0.13, 0.092],
    [0.1, -0.23, 0.12, 0.088],
    [0.2, -0.17, 0.1, 0.08],
    [0.27, -0.08, 0.07, 0.07],
    [-0.28, -0.06, 0.07, 0.07],
  ];
  return (
    <group position={[0, 0.08, 0]}>
      {/* head */}
      <mesh position={[0, 0.02, 0.04]} scale={[0.265, 0.25, 0.22]}>
        <sphereGeometry args={[1, 28, 22]} />
        <meshPhysicalMaterial {...TOY_MATS.pink} />
      </mesh>
      {/* ears */}
      <mesh position={[-0.22, 0.15, 0.02]} rotation-z={0.45} scale={[0.07, 0.11, 0.045]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshPhysicalMaterial {...TOY_MATS.iceBlue} />
      </mesh>
      <mesh position={[0.22, 0.15, 0.02]} rotation-z={-0.45} scale={[0.07, 0.11, 0.045]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshPhysicalMaterial {...TOY_MATS.iceBlue} />
      </mesh>
      {/* eyes */}
      {[-0.12, 0.12].map((x, i) => (
        <mesh key={i} position={[x, 0.12, 0.235]}>
          <sphereGeometry args={[0.028, 12, 10]} />
          <meshPhysicalMaterial {...TOY_MATS.black} />
        </mesh>
      ))}
      {/* snout */}
      <mesh position={[0, -0.055, 0.235]} scale={[0.165, 0.135, 0.11]}>
        <sphereGeometry args={[1, 24, 20]} />
        <meshPhysicalMaterial {...TOY_MATS.pinkDark} />
      </mesh>
      {/* nostrils */}
      {[-0.062, 0.062].map((x, i) => (
        <mesh key={i} position={[x, -0.045, 0.335]} scale={[0.6, 1.25, 0.5]}>
          <sphereGeometry args={[0.033, 12, 10]} />
          <meshPhysicalMaterial {...TOY_MATS.snoutPink} />
        </mesh>
      ))}
      {/* tusks / side horns */}
      <mesh position={[-0.2, -0.04, 0.18]} rotation-z={0.55} rotation-x={-0.2}>
        <coneGeometry args={[0.045, 0.2, 14]} />
        <meshPhysicalMaterial {...TOY_MATS.iceBlue} />
      </mesh>
      <mesh position={[0.2, -0.04, 0.18]} rotation-z={-0.55} rotation-x={-0.2}>
        <coneGeometry args={[0.045, 0.2, 14]} />
        <meshPhysicalMaterial {...TOY_MATS.iceBlue} />
      </mesh>
      {/* fluffy beard */}
      {beard.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[1, 0.85, 0.9]}>
          <sphereGeometry args={[r, 16, 14]} />
          <meshPhysicalMaterial {...TOY_MATS.white} />
        </mesh>
      ))}
      {/* santa hat */}
      <group position={[0.02, 0.22, 0.03]} rotation-z={-0.15}>
        <mesh position={[0.02, 0.1, 0]}>
          <coneGeometry args={[0.18, 0.24, 24]} />
          <meshPhysicalMaterial {...TOY_MATS.red} />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.165, 0.045, 12, 30]} />
          <meshPhysicalMaterial {...TOY_MATS.white} />
        </mesh>
        <mesh position={[0.21, 0.08, 0]}>
          <sphereGeometry args={[0.06, 14, 12]} />
          <meshPhysicalMaterial {...TOY_MATS.white} />
        </mesh>
      </group>
      <ToyLoop y={0.42} />
    </group>
  );
}

/** 3D toy-like Christmas figurines for the mascot symbols. */
function ClanFigurine({ badge }: { badge: BadgeId }) {
  return (
    <group>
      {badge === 'elephant' ? <ElephantToy /> : badge === 'horse' ? <HorseToy /> : <BoarToy />}
    </group>
  );
}

interface OrnamentProps {
  wish: PublicWish;
  hovered: boolean;
  selected: boolean;
  onHoverStart: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverMove: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverEnd: (wish: PublicWish) => void;
  onSelect: (wish: PublicWish) => void;
}

function WishOrnament({
  wish,
  hovered,
  selected,
  onHoverStart,
  onHoverMove,
  onHoverEnd,
  onSelect,
}: OrnamentProps) {
  const placement = useMemo(() => ornamentPlacement(wish.slot), [wish.slot]);
  const [starGeometry] = useState(() => makeStarGeometry(0.275, 0.12, 0.09));
  const groupRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.SpriteMaterial>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const starRef = useRef<THREE.Mesh>(null);
  const faceRef = useRef<THREE.Group>(null);
  const bornAt = useRef<number>(performance.now());
  const currentScale = useRef(0.05);
  const active = hovered || selected;
  const hasBadge = wish.badge !== 'none';
  const badgeKind = hasBadge ? badgeInfo(wish.badge).kind : 'none';
  const isFigurine = badgeKind === 'figurine';

  useFrame(({ clock, camera }, delta) => {
    const now = performance.now();
    const p = Math.min(1, (now - bornAt.current) / 850);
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
    if (groupRef.current) {
      groupRef.current.scale.setScalar(appear * currentScale.current);
      groupRef.current.position.y =
        Math.sin(clock.elapsedTime * 1.5 + wish.slot * 1.7) * 0.022;
    }
    if (glowRef.current) {
      glowRef.current.opacity = THREE.MathUtils.lerp(
        glowRef.current.opacity,
        active ? 0.95 : 0.42,
        Math.min(1, delta * 8),
      );
    }
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        materialRef.current.emissiveIntensity,
        active ? 1.05 : 0.32,
        Math.min(1, delta * 8),
      );
    }
    if (crystalRef.current && wish.shape === 'crystal') {
      crystalRef.current.rotation.y += delta * 0.55;
    }
    if (starRef.current && !hasBadge && wish.shape === 'star') {
      starRef.current.quaternion.copy(camera.quaternion);
    }
    if (faceRef.current && hasBadge) {
      faceRef.current.quaternion.copy(camera.quaternion);
      if (isFigurine) {
        faceRef.current.rotateY(Math.sin(clock.elapsedTime * 0.72 + wish.slot * 1.1) * 0.24);
      }
      faceRef.current.rotateZ(Math.sin(clock.elapsedTime * 0.85 + wish.slot * 1.3) * 0.08);
    }
  });

  const orientY = hasBadge || wish.shape === 'star' ? 0 : Math.PI / 2 - placement.angle;

  return (
    <group position={[placement.x, placement.y, placement.z]}>
      <mesh position={[0, isFigurine ? 0.67 : hasBadge ? 0.46 : 0.31, 0]}>
        <cylinderGeometry args={[0.0045, 0.0045, isFigurine ? 0.34 : hasBadge ? 0.28 : 0.32, 6]} />
        <meshBasicMaterial color="#e7d5a4" transparent opacity={0.55} />
      </mesh>
      <group ref={groupRef} rotation-y={orientY}>
        <sprite scale={hasBadge ? [1.2, 1.2, 1] : [0.95, 0.95, 1]}>
          <spriteMaterial
            ref={glowRef}
            map={glowTexture()}
            color={wish.color}
            transparent
            opacity={0.42}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>

        {!hasBadge && wish.shape === 'ball' && (
          <group>
            <mesh>
              <sphereGeometry args={[0.2, 32, 32]} />
              <meshPhysicalMaterial
                ref={materialRef}
                color={wish.color}
                roughness={0.16}
                metalness={0.3}
                clearcoat={1}
                clearcoatRoughness={0.12}
                emissive={wish.color}
                emissiveIntensity={0.32}
              />
            </mesh>
            <mesh rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.2, 0.011, 8, 36]} />
              <meshStandardMaterial color="#f6c453" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.055, 0.072, 0.07, 12]} />
              <meshStandardMaterial
                color="#f6c453"
                metalness={0.9}
                roughness={0.25}
                emissive="#8a5a12"
                emissiveIntensity={0.35}
              />
            </mesh>
          </group>
        )}

        {!hasBadge && wish.shape === 'star' && (
          <group>
            <mesh ref={starRef} geometry={starGeometry}>
              <meshPhysicalMaterial
                ref={materialRef}
                color={wish.color}
                roughness={0.2}
                metalness={0.55}
                clearcoat={0.8}
                emissive={wish.color}
                emissiveIntensity={0.32}
              />
            </mesh>
          </group>
        )}

        {!hasBadge && wish.shape === 'crystal' && (
          <group>
            <mesh ref={crystalRef}>
              <octahedronGeometry args={[0.245, 0]} />
              <meshPhysicalMaterial
                ref={materialRef}
                color={wish.color}
                roughness={0.08}
                metalness={0.5}
                clearcoat={1}
                clearcoatRoughness={0.08}
                emissive={wish.color}
                emissiveIntensity={0.32}
                flatShading
              />
            </mesh>
          </group>
        )}

        {hasBadge && (
          <group ref={faceRef}>
            {badgeKind === 'orb' ? (
              <ClanOrb badge={wish.badge} />
            ) : (
              <group scale={1.22}>
                <ClanFigurine badge={wish.badge} />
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
          <sphereGeometry args={[isFigurine ? 0.68 : 0.55, 16, 16]} />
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
  onHoverStart,
  onHoverMove,
  onHoverEnd,
  onSelect,
}: {
  wishes: PublicWish[];
  hoveredWishId: number | null;
  selectedId: number | null;
  onHoverStart: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverMove: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverEnd: (wish: PublicWish) => void;
  onSelect: (wish: PublicWish) => void;
}) {
  return (
    <group>
      {wishes.map((wish) => (
        <WishOrnament
          key={wish.id}
          wish={wish}
          hovered={hoveredWishId === wish.id}
          selected={selectedId === wish.id}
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

export type SceneKind = 'house' | 'square';

interface TreeSceneProps {
  wishes: PublicWish[];
  snow: boolean;
  autoRotate: boolean;
  scene: SceneKind;
  selectedId: number | null;
  onHoverChange: (info: HoverInfo | null) => void;
  onSelect: (wish: PublicWish) => void;
  onClearSelection: () => void;
}

function CameraSway({
  enabled,
  interactRef,
}: {
  enabled: boolean;
  interactRef: { current: number };
}) {
  const controls = useThree((state) => state.controls) as unknown as {
    setAzimuthalAngle?: (angle: number) => void;
    getAzimuthalAngle?: () => number;
    update?: () => void;
  } | null;
  useFrame((state, delta) => {
    if (!enabled || !controls?.setAzimuthalAngle) return;
    if (performance.now() - interactRef.current < 2800) return;
    const current = controls.getAzimuthalAngle?.() ?? 0;
    const target = Math.sin(state.clock.elapsedTime * 0.32) * 0.34;
    const next = current + (target - current) * Math.min(1, delta * 0.7);
    controls.setAzimuthalAngle(next);
    controls.update?.();
  });
  return null;
}

function SceneContent({
  wishes,
  snow,
  autoRotate,
  scene,
  selectedId,
  onHoverChange,
  onSelect,
  onClearSelection,
}: TreeSceneProps) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const interactRef = useRef(0);

  const handleHoverStart = (wish: PublicWish, event: ThreeEvent<PointerEvent>) => {
    setHoveredId(wish.id);
    onHoverChange({ wish, x: event.nativeEvent.clientX, y: event.nativeEvent.clientY });
  };
  const handleHoverMove = (wish: PublicWish, event: ThreeEvent<PointerEvent>) => {
    onHoverChange({ wish, x: event.nativeEvent.clientX, y: event.nativeEvent.clientY });
  };
  const handleHoverEnd = (wish: PublicWish) => {
    setHoveredId((prev) => (prev === wish.id ? null : prev));
    onHoverChange(null);
  };
  const handleSelect = (wish: PublicWish) => {
    onSelect(wish);
  };

  useEffect(() => {
    if (hoveredId !== null && !wishes.some((w) => w.id === hoveredId)) {
      setHoveredId(null);
      onHoverChange(null);
    }
  }, [wishes, hoveredId, onHoverChange]);

  const isHouse = scene === 'house';
  return (
    <>
      <color attach="background" args={[isHouse ? '#070505' : '#050a1c']} />
      <fog attach="fog" args={[isHouse ? '#070505' : '#050a1c', isHouse ? 30 : 26, isHouse ? 95 : 88]} />

      <ambientLight intensity={isHouse ? 0.38 : 0.48} color={isHouse ? '#ffd9ba' : '#a9c0ea'} />
      <hemisphereLight
        args={
          isHouse
            ? ['#8ea6d8', '#3a1e0e', 0.34]
            : ['#cfe0ff', '#1a2840', 0.5]
        }
      />
      {isHouse ? (
        <>
          <directionalLight position={[-5, 8, -4]} intensity={0.55} color="#9fc4ff" />
          <directionalLight position={[5, 8, 7]} intensity={1.15} color="#ffcf9f" />
          <pointLight position={[0, 3.4, 5]} intensity={22} distance={16} decay={2} color="#ffd9a0" />
          <CozyRoom />
        </>
      ) : (
        <>
          <directionalLight position={[-8, 12, 9]} intensity={1.85} color="#cfe0ff" />
          <directionalLight position={[6, 6, -6]} intensity={0.8} color="#ffb37a" />
          <pointLight position={[0, 3.4, 6]} intensity={20} distance={18} decay={2} color="#ffd9a0" />
          <pointLight position={[0, 7.5, 0.8]} intensity={22} distance={12} decay={2} color="#ffcf8a" />
          <MedievalSquare />
        </>
      )}
      <TreeTrunk />
      <DetailedTree />
      <FrostDust />
      <FairyLights />
      <LightHalos />
      <TreeStar />
      <Gifts />
      <StaticDecorations />
      <WishOrnaments
        wishes={wishes}
        hoveredWishId={hoveredId}
        selectedId={selectedId}
        onHoverStart={handleHoverStart}
        onHoverMove={handleHoverMove}
        onHoverEnd={handleHoverEnd}
        onSelect={handleSelect}
      />
      <Snowfall enabled={snow} />

      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        target={[0, 4.1, 0]}
        minDistance={9}
        maxDistance={21}
        minAzimuthAngle={isHouse ? -0.52 : -0.8}
        maxAzimuthAngle={isHouse ? 0.52 : 0.8}
        minPolarAngle={Math.PI * 0.33}
        maxPolarAngle={Math.PI * 0.54}
        rotateSpeed={0.55}
        zoomSpeed={0.7}
        onStart={() => {
          interactRef.current = performance.now();
        }}
        onEnd={() => {
          interactRef.current = performance.now();
        }}
      />
      <CameraSway enabled={autoRotate && hoveredId === null} interactRef={interactRef} />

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

export default function TreeScene(props: TreeSceneProps) {
  const camera = useMemo(() => initialCameraPosition(), []);
  return (
    <Canvas
      dpr={[1, 1.8]}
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
        <SceneContent {...props} />
      </Suspense>
    </Canvas>
  );
}
