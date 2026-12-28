export function TableCaddy({ x, y, z, rotY = 0 }: { x: number; y: number; z: number; rotY?: number }) {
  return (
    <group position={[x, y, z]} rotation-y={rotY}>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[0.3, 0.16, 0.16]} />
        <meshStandardMaterial color="#2d1b0f" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.085, 0.082]}>
        <planeGeometry args={[0.16, 0.1]} />
        <meshBasicMaterial color="#c9973f" toneMapped={false} />
      </mesh>
      {[0.0, 0.045, -0.04].map((dz, i) => (
        <mesh key={i} position={[-0.11 + i * 0.012, 0.22, dz]} rotation-z={0.16 + i * 0.08}>
          <cylinderGeometry args={[0.018, 0.018, 0.2, 6]} />
          <meshStandardMaterial color={i === 1 ? '#d6c7a8' : '#b39a6c'} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
