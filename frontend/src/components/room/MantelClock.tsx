import { useMoscowClockHands } from '../scene/useMoscowClockHands';

export function MantelClock({ position }: { position: [number, number, number] }) {
  const { hourRef, minuteRef } = useMoscowClockHands();

  return (
    <group position={position}>
      <mesh position={[0, 0.035, 0]}>
        <boxGeometry args={[0.42, 0.07, 0.24]} />
        <meshStandardMaterial color="#4a2712" roughness={0.5} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[0.36, 0.53, 0.16]} />
        <meshStandardMaterial color="#4a2712" roughness={0.5} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.37, 0.09]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.13, 0.13, 0.025, 32]} />
        <meshStandardMaterial color="#f4e7ca" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.37, 0.1]}>
        <torusGeometry args={[0.135, 0.018, 10, 32]} />
        <meshStandardMaterial color="#f0bf4e" metalness={0.85} roughness={0.25} />
      </mesh>
      <group ref={hourRef} position={[0, 0.37, 0.11]}>
        <mesh position={[0, 0.035, 0]}>
          <boxGeometry args={[0.012, 0.085, 0.01]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.5} />
        </mesh>
      </group>
      <group ref={minuteRef} position={[0, 0.37, 0.122]}>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.014, 0.11, 0.01]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.5} />
        </mesh>
      </group>
      <mesh position={[0, 0.59, 0]}>
        <sphereGeometry args={[0.055, 14, 12]} />
        <meshStandardMaterial color="#f0bf4e" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[-0.18, 0.56, 0]}>
        <coneGeometry args={[0.035, 0.1, 10]} />
        <meshStandardMaterial color="#f0bf4e" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0.18, 0.56, 0]}>
        <coneGeometry args={[0.035, 0.1, 10]} />
        <meshStandardMaterial color="#f0bf4e" metalness={0.88} roughness={0.22} />
      </mesh>
    </group>
  );
}
