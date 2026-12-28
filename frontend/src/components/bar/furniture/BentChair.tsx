import { useMemo } from 'react';
import * as THREE from 'three';

export function BentChair({
  x,
  z,
  rotY = 0,
  tall = false,
  color = '#4d2c18',
}: {
  x: number;
  z: number;
  rotY?: number;
  tall?: boolean;
  color?: string;
}) {
  const seatY = tall ? 0.78 : 0.47;
  const backH = tall ? 0.56 : 0.5;
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.04 }),
    [color],
  );
  const darkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2a170c', roughness: 0.62 }),
    [],
  );
  const legs: Array<[number, number]> = [
    [-0.17, -0.15],
    [0.17, -0.15],
    [-0.17, 0.16],
    [0.17, 0.16],
  ];
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      <mesh position={[0, seatY, 0]} material={mat}>
        <cylinderGeometry args={[0.225, 0.235, 0.055, 18]} />
      </mesh>
      {legs.map(([lx, lz], i) => (
        <mesh key={i} position={[lx, seatY / 2, lz]} material={darkMat}>
          <cylinderGeometry args={[0.026, 0.032, seatY, 8]} />
        </mesh>
      ))}
      {/* bentwood back hoop */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.18, seatY + backH / 2, -0.2]} material={mat}>
          <cylinderGeometry args={[0.027, 0.032, backH, 8]} />
        </mesh>
      ))}
      <mesh position={[0, seatY + backH, -0.2]} material={mat} scale={[1, 0.95, 1]}>
        <torusGeometry args={[0.18, 0.03, 7, 18, Math.PI]} />
      </mesh>
      {!tall && (
        <mesh position={[0, seatY + backH * 0.48, -0.2]} rotation-z={Math.PI / 2} material={mat}>
          <cylinderGeometry args={[0.026, 0.026, 0.33, 7]} />
        </mesh>
      )}
      {tall && (
        <mesh position={[0, 0.23, 0]} rotation-x={Math.PI / 2} material={darkMat}>
          <torusGeometry args={[0.16, 0.018, 6, 16]} />
        </mesh>
      )}
    </group>
  );
}
