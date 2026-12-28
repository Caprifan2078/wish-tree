export function WallBarrel({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    <group position={[x, y, z]}>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.32, 0.34, 0.62, 16]} />
        <meshStandardMaterial color="#5a3a20" roughness={0.72} />
      </mesh>
      {[-0.2, 0.2].map((dx) => (
        <mesh key={dx} position={[dx, 0, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.355, 0.355, 0.055, 16]} />
          <meshStandardMaterial color="#24211d" roughness={0.45} metalness={0.6} />
        </mesh>
      ))}
    </group>
  );
}
