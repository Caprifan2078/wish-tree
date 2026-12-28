import * as THREE from 'three';

export function NCyl({
  a,
  b,
  r,
  r2,
  color,
  rough = 0.8,
  metal = 0,
}: {
  a: [number, number, number];
  b: [number, number, number];
  r: number;
  r2?: number;
  color: string;
  rough?: number;
  metal?: number;
}) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(0.001, dir.length());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[r2 ?? r, r, len, 10]} />
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} />
    </mesh>
  );
}
