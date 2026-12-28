import { useMemo } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { makeStripeTexture } from './textures';

export function MarketStall({
  position,
  rotationY = 0,
  accent = '#b8323f',
  stripeColor = '#f2e6d0',
  goods = 0,
  scale = 1,
}: {
  position: [number, number, number];
  rotationY?: number;
  accent?: string;
  stripeColor?: string;
  goods?: number;
  scale?: number;
}) {
  const stripeTex = useMemo(() => makeStripeTexture(accent, stripeColor), [accent, stripeColor]);
  const goodsColors = ['#f6c453', '#e7575d', '#8fd8ff', '#3ddc97', '#ff9ee0', '#b98cff'];
  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      {/* posts */}
      {[
        [-1.25, 0.95, 0.55],
        [1.25, 0.95, 0.55],
        [-1.25, 0.95, -0.55],
        [1.25, 0.95, -0.55],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.14, 1.9, 0.14]} />
          <meshStandardMaterial color="#4a2a15" roughness={0.75} />
        </mesh>
      ))}
      {/* counter */}
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[2.55, 0.92, 1.0]} />
        <meshStandardMaterial color="#5a3419" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.98, 0.06]}>
        <boxGeometry args={[2.7, 0.1, 1.12]} />
        <meshStandardMaterial color="#6d4223" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.45, -0.5]}>
        <boxGeometry args={[2.5, 0.9, 0.1]} />
        <meshStandardMaterial color="#4a2a15" roughness={0.75} />
      </mesh>
      {/* awning */}
      <mesh position={[0, 2.16, 0.05]} rotation-x={0.3}>
        <boxGeometry args={[2.95, 0.08, 1.8]} />
        <meshStandardMaterial map={stripeTex} roughness={0.75} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.96, 0.86]}>
        <boxGeometry args={[2.95, 0.28, 0.06]} />
        <meshStandardMaterial map={stripeTex} roughness={0.75} />
      </mesh>
      {/* goods: baubles on the shelf */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={`s-${i}`} position={[-0.95 + i * 0.235, 1.2 + (i % 2) * 0.1 + goods * 0.01, -0.38]}>
          <sphereGeometry args={[0.105 + (i % 3) * 0.018, 18, 14]} />
          <meshStandardMaterial
            color={goodsColors[(i + goods) % goodsColors.length]}
            roughness={0.2}
            metalness={0.4}
            emissive={goodsColors[(i + goods) % goodsColors.length]}
            emissiveIntensity={0.22}
          />
        </mesh>
      ))}
      {/* goods: small gifts & toys on the counter */}
      {[
        [-0.8, 0.28, 0.18],
        [-0.32, 0.24, 0.22],
        [0.2, 0.26, 0.2],
        [0.72, 0.3, 0.16],
      ].map(([x, s, z], i) => (
        <group key={`g-${i}`} position={[x, 1.03 + s / 2, z]} rotation-y={i * 0.4}>
          <mesh>
            <boxGeometry args={[s * 1.1, s, s * 1.1]} />
            <meshStandardMaterial color={goodsColors[(i + 1) % goodsColors.length]} roughness={0.55} />
          </mesh>
          <mesh>
            <boxGeometry args={[s * 0.22, s + 0.01, s * 1.12]} />
            <meshStandardMaterial color="#f6c453" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh>
            <boxGeometry args={[s * 1.12, s + 0.01, s * 0.22]} />
            <meshStandardMaterial color="#f6c453" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* hanging lantern */}
      <mesh position={[0, 1.84, 0.88]}>
        <cylinderGeometry args={[0.12, 0.16, 0.24, 10]} />
        <meshBasicMaterial color="#ffd98a" toneMapped={false} />
      </mesh>
      <sprite position={[0, 1.84, 0.95]} scale={[1.3, 1.3, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc46b"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <pointLight position={[0, 1.8, 1.1]} color="#ffcf8a" intensity={10} distance={9} decay={2} />
    </group>
  );
}
