import { useRef } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { useAttachedFrame } from '../scene/useAttachedFrame';

export type ChimneyCapStyle = 'gable' | 'hip' | 'stone';

const CAP_GAP = 0.26;
const POST_OFFSET = 0.21;
const POST_CORNERS = [
  [-POST_OFFSET, -POST_OFFSET],
  [-POST_OFFSET, POST_OFFSET],
  [POST_OFFSET, -POST_OFFSET],
  [POST_OFFSET, POST_OFFSET],
];

const gableProfile = new THREE.Shape()
  .moveTo(-0.38, 0)
  .lineTo(0.38, 0)
  .lineTo(0, 0.24)
  .closePath();

const CAPS = {
  gable: {
    width: 0.76,
    depth: 0.72,
    geometry: new THREE.ExtrudeGeometry(gableProfile, { depth: 0.72, bevelEnabled: false })
      .translate(0, 0, -0.36),
    color: '#a3674c',
    trim: '#754535',
    metalness: 0.36,
  },
  hip: {
    width: 0.78,
    depth: 0.78,
    geometry: new THREE.CylinderGeometry(0.08, 0.39 * Math.SQRT2, 0.24, 4, 1, false, Math.PI / 4)
      .translate(0, 0.12, 0),
    color: '#5d6673',
    trim: '#434954',
    metalness: 0.4,
  },
  stone: {
    width: 0.74,
    depth: 0.71,
    geometry: new THREE.BoxGeometry(0.69, 0.085, 0.66).translate(0, 0.0425, 0),
    color: '#938b80',
    trim: '#746c62',
    metalness: 0,
  },
} satisfies Record<ChimneyCapStyle, {
  width: number;
  depth: number;
  geometry: THREE.BufferGeometry;
  color: string;
  trim: string;
  metalness: number;
}>;

const rimProfile = new THREE.Shape()
  .moveTo(-0.28, -0.28)
  .lineTo(0.28, -0.28)
  .lineTo(0.28, 0.28)
  .lineTo(-0.28, 0.28)
  .closePath();
rimProfile.holes.push(new THREE.Path()
  .moveTo(-0.16, -0.16)
  .lineTo(-0.16, 0.16)
  .lineTo(0.16, 0.16)
  .lineTo(0.16, -0.16)
  .closePath());
const FLUE_RIM = new THREE.ExtrudeGeometry(rimProfile, { depth: 0.1, bevelEnabled: false })
  .rotateX(-Math.PI / 2)
  .translate(0, -0.1, 0);

function ChimneySmoke({ eave }: { eave: number }) {
  const group = useRef<THREE.Group>(null);
  useAttachedFrame(({ clock }) => {
    group.current?.children.forEach((child, i) => {
      const t = (clock.elapsedTime * 0.11 + i * 0.25) % 1;
      const exit = Math.min(t / 0.22, 1);
      const rise = Math.max(0, (t - 0.18) / 0.82);
      const side = i % 2 === 0 ? 1 : -1;
      child.position.set(
        side * (exit * (eave + 0.12) + rise * 0.24),
        0.1 + rise * 1.5,
        Math.sin(rise * 4 + i) * rise * 0.18,
      );
      const size = 0.22 + rise * 0.83;
      child.scale.set(size, size, 1);
      const material = (child as THREE.Sprite).material as THREE.SpriteMaterial;
      material.opacity = Math.min(t / 0.12, 1) * (1 - t) * 0.34;
    });
  });
  return (
    <group ref={group}>
      {[0, 1, 2, 3].map((i) => (
        <sprite key={i}>
          <spriteMaterial
            map={glowTexture()}
            color="#cdd6e4"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

export function HouseChimney({
  position,
  style,
}: {
  position: [number, number, number];
  style: ChimneyCapStyle;
}) {
  const cap = CAPS[style];
  return (
    <group position={position}>
      <mesh position={[0, -0.775, 0]}>
        <boxGeometry args={[0.46, 1.35, 0.46]} />
        <meshStandardMaterial color="#7c4534" roughness={0.9} />
      </mesh>
      <mesh geometry={FLUE_RIM}>
        <meshStandardMaterial color="#975f49" roughness={0.92} />
      </mesh>
      <mesh position={[0, -0.096, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.32, 0.32]} />
        <meshStandardMaterial color="#241917" roughness={1} />
      </mesh>
      {POST_CORNERS.map(([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, CAP_GAP / 2, z]}>
          <boxGeometry args={[0.062, CAP_GAP, 0.062]} />
          <meshStandardMaterial color={cap.trim} roughness={0.85} metalness={cap.metalness} />
        </mesh>
      ))}
      <mesh position={[0, CAP_GAP + 0.024, 0]}>
        <boxGeometry args={[cap.width, 0.048, cap.depth]} />
        <meshStandardMaterial color={cap.trim} roughness={0.78} metalness={cap.metalness} />
      </mesh>
      <mesh position={[0, CAP_GAP + 0.048, 0]} geometry={cap.geometry}>
        <meshStandardMaterial color={cap.color} roughness={0.72} metalness={cap.metalness} />
      </mesh>
      <ChimneySmoke eave={cap.width / 2} />
    </group>
  );
}
