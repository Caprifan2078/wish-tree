import * as THREE from 'three';
import { NCyl } from '../furniture/Cylinder';

export function NBartender({ x, z, rotY = 0 }: { x: number; z: number; rotY?: number }) {
  const skin = '#d8a982';
  const shirt = '#e3dbca';
  const vest = '#2e2b27';
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <NCyl a={[s * 0.1, 0.05, 0]} b={[s * 0.1, 0.92, 0]} r={0.075} color="#231d18" rough={0.85} />
          <mesh position={[s * 0.1, 0.045, 0.04]} scale={[1, 0.7, 1.8]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color="#161009" roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.19, 0.2, 0.14, 14]} />
        <meshStandardMaterial color="#231d18" roughness={0.85} />
      </mesh>
      <NCyl a={[0, 1.0, 0]} b={[0, 1.46, 0]} r={0.2} r2={0.185} color={shirt} rough={0.82} />
      <mesh position={[0, 1.45, 0]} scale={[1.12, 0.6, 0.86]}>
        <sphereGeometry args={[0.2, 14, 10]} />
        <meshStandardMaterial color={shirt} roughness={0.82} />
      </mesh>
      {/* dark waistcoat */}
      <mesh position={[0, 1.2, 0.155]}>
        <boxGeometry args={[0.3, 0.42, 0.06]} />
        <meshStandardMaterial color={vest} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.33, 0.19]}>
        <boxGeometry args={[0.08, 0.05, 0.05]} />
        <meshStandardMaterial color="#1a1512" roughness={0.6} />
      </mesh>
      {/* rolled sleeves + forearms on the counter */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <NCyl a={[s * 0.225, 1.42, 0.02]} b={[s * 0.285, 1.16, 0.14]} r={0.075} r2={0.064} color={shirt} rough={0.82} />
          <NCyl a={[s * 0.285, 1.16, 0.14]} b={[s * 0.19, 1.26, 0.6]} r={0.06} r2={0.05} color={skin} rough={0.75} />
          <mesh position={[s * 0.18, 1.26, 0.64]}>
            <sphereGeometry args={[0.052, 10, 8]} />
            <meshStandardMaterial color={skin} roughness={0.75} />
          </mesh>
        </group>
      ))}
      {/* head */}
      <mesh position={[0, 1.56, 0]}>
        <cylinderGeometry args={[0.055, 0.062, 0.1, 10]} />
        <meshStandardMaterial color={skin} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.68, 0]} scale={[0.95, 1.06, 1]}>
        <sphereGeometry args={[0.12, 18, 14]} />
        <meshStandardMaterial color={skin} roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.66, 0.11]}>
        <sphereGeometry args={[0.027, 8, 8]} />
        <meshStandardMaterial color={skin} roughness={0.72} />
      </mesh>
      {[-0.045, 0.045].map((ex) => (
        <mesh key={ex} position={[ex, 1.7, 0.103]}>
          <sphereGeometry args={[0.013, 8, 6]} />
          <meshBasicMaterial color="#17110c" />
        </mesh>
      ))}
      <mesh position={[0, 1.63, 0.108]}>
        <boxGeometry args={[0.075, 0.018, 0.025]} />
        <meshStandardMaterial color="#3a2a1c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.72, -0.022]} scale={[1.02, 0.82, 1.02]}>
        <sphereGeometry args={[0.124, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color="#2b1c12" roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
