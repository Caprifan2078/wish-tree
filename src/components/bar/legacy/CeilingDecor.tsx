import { useMemo } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../textures/lightTextures';

const PENNANT_COLORS = ['#7c3a32', '#8a6a32', '#3a5d70', '#4b6350', '#5a4a66', '#7a4a55', '#8a7a42'];

export function PennantGarland({ z = -1.15, count = 22 }: { z?: number; count?: number }) {
  const geo = useMemo(() => {
    const positions: number[] = [];
    const colors: number[] = [];
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const x = -6.4 + (12.8 * i) / (count - 1);
      const y = 5.32 + 0.52 * (x / 6.4) ** 2;
      const half = 0.2;
      const drop = 0.3 + (i % 3) * 0.025;
      positions.push(x - half, y, z, x + half, y, z, x, y - drop, z + 0.03);
      c.set(PENNANT_COLORS[i % PENNANT_COLORS.length]);
      for (let v = 0; v < 3; v++) colors.push(c.r, c.g, c.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, [z, count]);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial vertexColors side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

export function StringLights({ z = -1.55 }: { z?: number }) {
  const bulbs = useMemo(
    () =>
      Array.from({ length: 15 }, (_, i) => {
        const x = -6.3 + (12.6 * i) / 14;
        const y = 4.98 + 0.58 * (x / 6.3) ** 2;
        return [x, y] as const;
      }),
    [],
  );
  return (
    <group>
      {bulbs.map(([x, y], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh>
            <sphereGeometry args={[0.055, 8, 6]} />
            <meshBasicMaterial color="#ffda92" toneMapped={false} />
          </mesh>
          <sprite scale={[0.42, 0.42, 1]}>
            <spriteMaterial
              map={glowTexture()}
              color="#ffb85e"
              transparent
              opacity={0.55}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        </group>
      ))}
    </group>
  );
}

export function VaultRibs() {
  const zs = [-5.75, -3.05, -0.35, 2.35];
  return (
    <group>
      {zs.map((z) => (
        <group key={z}>
          <mesh position={[0, 5.04, z]} scale={[1, 0.18, 1]}>
            <torusGeometry args={[8.62, 0.12, 8, 48, Math.PI]} />
            <meshStandardMaterial color="#3a2516" roughness={0.82} />
          </mesh>
          <mesh position={[0, 5.02, z + 0.02]} scale={[1, 0.17, 1]}>
            <torusGeometry args={[8.42, 0.028, 6, 48, Math.PI]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} transparent opacity={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function CeilingDuct() {
  return (
    <group>
      <mesh position={[0, 6.12, -2.4]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.17, 0.17, 11.6, 16]} />
        <meshStandardMaterial color="#5e646c" roughness={0.48} metalness={0.42} />
      </mesh>
      {[-4.4, -1.5, 1.4, 4.1].map((x) => (
        <mesh key={x} position={[x, 6.12, -2.4]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.21, 0.21, 0.12, 16]} />
          <meshStandardMaterial color="#3d434a" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      <mesh position={[4.7, 6.12, -4.2]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.13, 0.13, 3.6, 14]} />
        <meshStandardMaterial color="#5e646c" roughness={0.48} metalness={0.42} />
      </mesh>
    </group>
  );
}
