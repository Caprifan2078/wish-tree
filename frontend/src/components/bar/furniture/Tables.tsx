import { useMemo } from 'react';
import * as THREE from 'three';
import { NCandle } from '../Lighting';
import { Barrel } from './Barrel';
import { NBottle } from './Drinkware';
import { TableCaddy } from './TableCaddy';
import { useNWood } from './wood';

/* -------------------------- tables & props ------------------------ */
export function NLongTableWood({
  x,
  z,
  len,
  width = 1.0,
  rotY = 0,
  height = 0.8,
}: {
  x: number;
  z: number;
  len: number;
  width?: number;
  rotY?: number;
  height?: number;
}) {
  const top = useNWood('#d8b58c', 0.32);
  const leg = useMemo(() => new THREE.MeshStandardMaterial({ color: '#24140b', roughness: 0.55, metalness: 0.08 }), []);
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      <mesh position={[0, height, 0]} material={top}>
        <boxGeometry args={[len, 0.075, width]} />
      </mesh>
      <mesh position={[0, height - 0.075, 0]} material={leg}>
        <boxGeometry args={[len - 0.2, 0.12, width - 0.18]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (len / 2 - 0.3), 0, 0]}>
          {[-1, 1].map((zs) => (
            <mesh key={zs} position={[0, height / 2 - 0.05, zs * (width / 2 - 0.13)]} material={leg}>
              <boxGeometry args={[0.1, height - 0.1, 0.1]} />
            </mesh>
          ))}
          <mesh position={[0, height * 0.4, 0]} material={leg}>
            <boxGeometry args={[0.07, 0.09, width - 0.28]} />
          </mesh>
          <mesh position={[0, 0.03, 0]} material={leg}>
            <boxGeometry args={[0.14, 0.06, width - 0.1]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function NRoundTableWood({ x, z, radius = 0.6 }: { x: number; z: number; radius?: number }) {
  return (
    <group position={[x, 0, z]}>
      <Barrel x={0} z={0} scale={0.97} />
      <mesh position={[0, 0.99, 0]}>
        <cylinderGeometry args={[radius * 0.96, radius * 0.96, 0.05, 28]} />
        <meshStandardMaterial color="#24140b" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.04, 0]}>
        <cylinderGeometry args={[radius, radius, 0.07, 30]} />
        <meshStandardMaterial color="#5d3a20" roughness={0.3} metalness={0.08} />
      </mesh>
    </group>
  );
}

export function NBarrelTable({
  x,
  z,
  scale = 0.85,
  crate = true,
}: {
  x: number;
  z: number;
  scale?: number;
  crate?: boolean;
}) {
  const topY = 0.96 * scale + 0.03;
  return (
    <group position={[x, 0, z]}>
      <Barrel x={0} z={0} scale={scale} />
      <mesh position={[0, 0.96 * scale, 0]}>
        <cylinderGeometry args={[0.56 * scale + 0.06, 0.56 * scale + 0.06, 0.06, 26]} />
        <meshStandardMaterial color="#5a3a20" roughness={0.34} metalness={0.06} />
      </mesh>
      {crate && (
        <group position={[0, topY, 0]} rotation-y={0.3}>
          <mesh position={[0, 0.085, 0]}>
            <boxGeometry args={[0.46, 0.17, 0.32]} />
            <meshStandardMaterial color="#4a2e18" roughness={0.62} />
          </mesh>
          <NBottle x={-0.12} y={0.16} z={0} color="#2f6b3a" h={0.26} r={0.045} />
          <NBottle x={0.04} y={0.16} z={0.03} color="#8a4a22" h={0.28} r={0.048} />
          <NBottle x={0.16} y={0.16} z={-0.04} color="#c49a3f" h={0.24} r={0.042} />
        </group>
      )}
    </group>
  );
}

export function NTableDress({
  x,
  z,
  topY = 0.84,
  caddy = true,
  candle = true,
  cx = 0.2,
  cz = -0.18,
}: {
  x: number;
  z: number;
  topY?: number;
  caddy?: boolean;
  candle?: boolean;
  cx?: number;
  cz?: number;
}) {
  return (
    <group>
      {caddy && <TableCaddy x={x} y={topY} z={z} />}
      {candle && <NCandle x={x + cx} y={topY - 0.005} z={z + cz} />}
    </group>
  );
}
