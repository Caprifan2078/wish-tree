import { type ReactNode, useMemo } from 'react';
import * as THREE from 'three';

export function Limb({
  a,
  b,
  r0,
  r1,
  children,
}: {
  a: [number, number, number];
  b: [number, number, number];
  r0: number;
  r1: number;
  children: ReactNode;
}) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const pos = va.clone().add(vb).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    return { pos, quat, len };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r0, r1, len, 16]} />
      {children}
    </mesh>
  );
}
