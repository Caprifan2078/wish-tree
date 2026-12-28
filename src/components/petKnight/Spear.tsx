import * as THREE from 'three';
import type { V3 } from './geometry';
import { PLATE_BRIGHT, PLATE_DARK } from './materials';

const SPEAR_POINT = [
  new THREE.Vector2(0.023, 0),
  new THREE.Vector2(0.046, 0.048),
  new THREE.Vector2(0.068, 0.105),
  new THREE.Vector2(0.046, 0.19),
  new THREE.Vector2(0, 0.315),
];

export function Spear({ position }: { position: V3 }) {
  return (
    <group position={position} rotation-y={-0.22}>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.029, 0.031, 2.1, 16]} />
        <meshStandardMaterial color="#6d4227" roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.07, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.035, 0.14, 16]} />
        <meshPhysicalMaterial {...PLATE_DARK} />
      </mesh>
      <mesh position={[0, 2.13, 0]} scale={[1, 1, 0.36]} castShadow>
        <latheGeometry args={[SPEAR_POINT, 4]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} flatShading />
      </mesh>
    </group>
  );
}
