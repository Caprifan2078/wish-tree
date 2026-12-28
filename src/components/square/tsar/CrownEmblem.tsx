import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { extrudeRelief, roundedRectShape } from '../characters/reliefGeometry';

/** Leaf-shaped heraldic crown point: base w wide at y=0, tip at y=h. */
function crownPointShape(w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  const b = w / 2;
  s.moveTo(-b, 0);
  s.bezierCurveTo(-b * 1.55, h * 0.32, -b * 1.0, h * 0.76, 0, h);
  s.bezierCurveTo(b * 1.0, h * 0.76, b * 1.55, h * 0.32, b, 0);
  s.closePath();
  return s;
}

/** Cross pattée: unused placeholder removed. */
const CROWN_GOLD = {
  color: '#f5c64a',
  metalness: 0.9,
  roughness: 0.22,
  emissive: '#6b3f07',
  emissiveIntensity: 0.22,
  clearcoat: 0.5,
  clearcoatRoughness: 0.25,
} as const;

/** Gilt heraldic crown: beveled band, five leaf points with pearls, three cabochon rubies. */
export function CrownEmblem({
  position,
  scale = 1,
  rotationZ = 0,
}: {
  position: [number, number, number];
  scale?: number;
  rotationZ?: number;
}) {
  const parts = useMemo(() => {
    const band = extrudeRelief(roundedRectShape(0.176, 0.036, 0.008), 0.011);
    band.translate(0, 0.018, 0);
    const points: Array<[number, number, number]> = [
      [-0.068, 0.034, 0.032],
      [-0.034, 0.052, 0.052],
      [0, 0.072, 0.068],
      [0.034, 0.052, 0.052],
      [0.068, 0.034, 0.032],
    ];
    const spikes = points.map(([x, y, h]) => {
      const g = extrudeRelief(crownPointShape(0.03, h), 0.008, 0.0022);
      g.translate(x, y, 0);
      return g;
    });
    return { band, points, spikes };
  }, []);
  useEffect(
    () => () => {
      parts.band.dispose();
      parts.spikes.forEach((g) => g.dispose());
    },
    [parts],
  );
  return (
    <group position={position} scale={scale} rotation-z={rotationZ}>
      <mesh geometry={parts.band}>
        <meshPhysicalMaterial {...CROWN_GOLD} />
      </mesh>
      {parts.spikes.map((g, i) => (
        <mesh key={`spike-${i}`} geometry={g}>
          <meshPhysicalMaterial {...CROWN_GOLD} />
        </mesh>
      ))}
      {parts.points.map(([x, y, h], i) => (
        <mesh key={`pearl-${i}`} position={[x, y + h + 0.006, 0.006]}>
          <sphereGeometry args={[i === 2 ? 0.0115 : 0.0095, 14, 10]} />
          <meshPhysicalMaterial {...CROWN_GOLD} />
        </mesh>
      ))}
      {[-0.054, 0, 0.054].map((x, i) => (
        <group key={`gem-${i}`} position={[x, 0.018, 0]}>
          <mesh position={[0, 0, 0.016]} scale={[1, 1, 0.6]}>
            <sphereGeometry args={[i === 1 ? 0.013 : 0.011, 14, 10]} />
            <meshPhysicalMaterial {...CROWN_GOLD} />
          </mesh>
          <mesh position={[0, 0, 0.0195]} scale={[1, 1, 0.62]}>
            <sphereGeometry args={[i === 1 ? 0.0096 : 0.0082, 14, 10]} />
            <meshPhysicalMaterial
              color="#c01f33"
              roughness={0.18}
              metalness={0.15}
              clearcoat={0.8}
              clearcoatRoughness={0.12}
              emissive="#3a0610"
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
