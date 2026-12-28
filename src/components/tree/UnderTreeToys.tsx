export function UnderTreeToys() {
  return (
    <group>
      {/* tin soldier */}
      <group position={[-2.85, 0, 2.25]} rotation-y={0.55}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.15, 0.18, 0.16, 16]} />
          <meshStandardMaterial color="#c9a23a" roughness={0.4} metalness={0.35} />
        </mesh>
        {[-0.08, 0.08].map((x) => (
          <mesh key={x} position={[x, 0.2, 0]}>
            <cylinderGeometry args={[0.055, 0.06, 0.28, 10]} />
            <meshStandardMaterial color="#1a2440" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.085, 0.105, 0.28, 14]} />
          <meshStandardMaterial color="#26559c" roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.39, 0]}>
          <cylinderGeometry args={[0.1, 0.105, 0.055, 14]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.67, 0]}>
          <sphereGeometry args={[0.082, 14, 12]} />
          <meshStandardMaterial color="#f0c7a5" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.072, 0.088, 0.17, 14]} />
          <meshStandardMaterial color="#b32634" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <sphereGeometry args={[0.03, 10, 8]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.12, 0.47, 0.04]} rotation-z={-0.55}>
          <cylinderGeometry args={[0.04, 0.045, 0.26, 10]} />
          <meshStandardMaterial color="#b32634" roughness={0.55} />
        </mesh>
        <mesh position={[-0.12, 0.47, 0.04]} rotation-z={0.55}>
          <cylinderGeometry args={[0.04, 0.045, 0.26, 10]} />
          <meshStandardMaterial color="#b32634" roughness={0.55} />
        </mesh>
        <mesh position={[-0.17, 0.62, 0.09]} rotation-z={0.12}>
          <cylinderGeometry args={[0.018, 0.022, 0.62, 8]} />
          <meshStandardMaterial color="#6b4526" roughness={0.65} />
        </mesh>
      </group>
      {/* toy ball */}
      <mesh position={[1.85, 0.22, 2.0]}>
        <sphereGeometry args={[0.22, 24, 18]} />
        <meshPhysicalMaterial color="#c8303e" roughness={0.28} clearcoat={0.7} clearcoatRoughness={0.2} />
      </mesh>
      <mesh position={[1.85, 0.22, 2.0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.205, 0.035, 10, 28]} />
        <meshStandardMaterial color="#f0c453" metalness={0.75} roughness={0.28} />
      </mesh>
      {/* toy drum */}
      <group position={[0.15, 0.18, 2.15]} rotation-y={-0.25}>
        <mesh>
          <cylinderGeometry args={[0.2, 0.2, 0.26, 24]} />
          <meshStandardMaterial color="#b52b38" roughness={0.5} />
        </mesh>
        {[-0.125, 0.125].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.212, 0.212, 0.04, 24]} />
            <meshStandardMaterial color="#e2b04a" metalness={0.75} roughness={0.28} />
          </mesh>
        ))}
        {[-0.148, 0.148].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.185, 0.185, 0.02, 24]} />
            <meshStandardMaterial color="#f2e4c4" roughness={0.7} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.08, 0.22, 0]} rotation-z={side * 0.75}>
            <cylinderGeometry args={[0.014, 0.018, 0.42, 8]} />
            <meshStandardMaterial color="#6b4526" roughness={0.65} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
