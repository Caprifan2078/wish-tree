import { DedMorozChieftain } from './DedMorozChieftain';

export function Armchair() {
  return (
    <group position={[-4.45, 0, -1.75]} rotation-y={0.55}>
      {/* legs */}
      {[
        [-0.44, 0.16, 0.32],
        [0.44, 0.16, 0.32],
        [-0.44, 0.16, -0.32],
        [0.44, 0.16, -0.32],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <cylinderGeometry args={[0.055, 0.045, 0.32, 12]} />
          <meshStandardMaterial color="#2b170b" roughness={0.6} />
        </mesh>
      ))}
      {/* base + seat */}
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[1.08, 0.3, 0.95]} />
        <meshStandardMaterial color="#15543b" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.57, 0.05]} rotation-x={-0.04}>
        <boxGeometry args={[0.78, 0.17, 0.72]} />
        <meshStandardMaterial color="#1d6748" roughness={0.86} />
      </mesh>
      {/* backrest */}
      <mesh position={[0, 1.06, -0.38]}>
        <boxGeometry args={[1.02, 1.18, 0.24]} />
        <meshStandardMaterial color="#15543b" roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.66, -0.38]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.14, 0.14, 1.04, 20]} />
        <meshStandardMaterial color="#113f2d" roughness={0.82} />
      </mesh>
      {/* tufted buttons */}
      {[-0.28, 0, 0.28].map((x) =>
        [0.92, 1.22].map((y) => (
          <mesh key={`${x}-${y}`} position={[x, y, -0.25]}>
            <sphereGeometry args={[0.032, 10, 8]} />
            <meshStandardMaterial color="#0b2e20" roughness={0.65} />
          </mesh>
        )),
      )}
      {/* armrests */}
      {[-0.58, 0.58].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.76, 0]}>
            <boxGeometry args={[0.2, 0.5, 0.88]} />
            <meshStandardMaterial color="#17503a" roughness={0.84} />
          </mesh>
          <mesh position={[x, 1.0, 0]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.135, 0.135, 0.92, 18]} />
            <meshStandardMaterial color="#1e6a4b" roughness={0.82} />
          </mesh>
          <mesh position={[x, 0.97, 0.46]}>
            <sphereGeometry args={[0.135, 14, 12]} />
            <meshStandardMaterial color="#1e6a4b" roughness={0.82} />
          </mesh>
        </group>
      ))}
      {/* gilt trim on the green armchair */}
      <mesh position={[0, 1.58, -0.255]}>
        <boxGeometry args={[0.98, 0.028, 0.035]} />
        <meshPhysicalMaterial color="#e2b04a" metalness={0.85} roughness={0.28} emissive="#6b3f07" emissiveIntensity={0.25} />
      </mesh>
      {[-0.58, 0.58].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.87, 0.465]}>
            <sphereGeometry args={[0.05, 12, 10]} />
            <meshPhysicalMaterial color="#e2b04a" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[x, 0.74, 0.445]}>
            <sphereGeometry args={[0.036, 10, 8]} />
            <meshPhysicalMaterial color="#e2b04a" metalness={0.85} roughness={0.28} />
          </mesh>
        </group>
      ))}
      {[-0.3, 0, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.65, 0.45]}>
          <sphereGeometry args={[0.028, 10, 8]} />
          <meshPhysicalMaterial color="#e2b04a" metalness={0.85} roughness={0.28} />
        </mesh>
      ))}
      <DedMorozChieftain />
    </group>
  );
}
