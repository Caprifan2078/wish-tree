export function Barrel({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.38, 0.42, 0.96, 14]} />
        <meshStandardMaterial color="#4b2c16" roughness={0.72} />
      </mesh>
      {[0.2, 0.76].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.415, 0.415, 0.06, 14]} />
          <meshStandardMaterial color="#2a2622" metalness={0.75} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.97, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.36, 16]} />
        <meshStandardMaterial color="#5c3a20" roughness={0.75} />
      </mesh>
    </group>
  );
}
