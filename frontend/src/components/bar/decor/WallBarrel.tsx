import { useNWood } from '../furniture/wood';

export function WallBarrel({ x, y, z }: { x: number; y: number; z: number }) {
  const wood = useNWood('#ae805a', 0.75);

  return (
    <group position={[x, y, z]}>
      {/* Shelf anchored to the brick with a timber brace. */}
      <mesh position={[0, -0.055, 0.43]} material={wood}>
        <boxGeometry args={[0.8, 0.11, 0.88]} />
      </mesh>
      <mesh position={[0, -0.34, 0.035]} material={wood}>
        <boxGeometry args={[0.2, 0.5, 0.09]} />
      </mesh>
      <mesh position={[0, -0.315, 0.36]} rotation-x={Math.atan2(0.6, 0.41)} material={wood}>
        <boxGeometry args={[0.15, Math.hypot(0.6, 0.41), 0.11]} />
      </mesh>

      {/* Two chocks catch the hoops and keep the barrel off the brick. */}
      {[0.23, 0.63].map((depth) => (
        <mesh key={depth} position={[0, 0.065, depth]} material={wood}>
          <boxGeometry args={[0.63, 0.13, 0.1]} />
        </mesh>
      ))}
      <group position={[0, 0.45, 0.43]}>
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
    </group>
  );
}
