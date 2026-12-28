import { useMemo } from 'react';

function Gift({
  position,
  size,
  color,
  ribbon,
  rotationY,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  ribbon: string;
  rotationY: number;
}) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.52} metalness={0.12} />
      </mesh>
      <mesh>
        <boxGeometry args={[w * 0.17, h + 0.016, d + 0.016]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.75} />
      </mesh>
      <mesh>
        <boxGeometry args={[w + 0.016, h + 0.016, d * 0.17]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.75} />
      </mesh>
      <mesh position={[0.11, h / 2 + 0.08, 0]} rotation={[Math.PI / 2, 0, 0.35]}>
        <torusGeometry args={[0.11, 0.035, 8, 16]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.75} />
      </mesh>
      <mesh position={[-0.11, h / 2 + 0.08, 0]} rotation={[Math.PI / 2, 0, -0.35]}>
        <torusGeometry args={[0.11, 0.035, 8, 16]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.75} />
      </mesh>
    </group>
  );
}

export function Gifts() {
  const gifts = useMemo(
    () => [
      { position: [-2.25, 0.36, 1.75] as [number, number, number], size: [0.95, 0.72, 0.9] as [number, number, number], color: '#b9313f', ribbon: '#f6c453', rotationY: 0.35 },
      { position: [2.35, 0.3, 1.45] as [number, number, number], size: [0.8, 0.6, 0.82] as [number, number, number], color: '#1f7a5a', ribbon: '#f3d9a4', rotationY: -0.45 },
      { position: [-1.0, 0.26, 2.75] as [number, number, number], size: [0.7, 0.5, 0.7] as [number, number, number], color: '#d7a13a', ribbon: '#a52d3b', rotationY: 0.75 },
      { position: [1.2, 0.25, 2.85] as [number, number, number], size: [0.62, 0.48, 0.62] as [number, number, number], color: '#5b4aa8', ribbon: '#f6c453', rotationY: -0.2 },
      { position: [2.95, 0.24, -0.3] as [number, number, number], size: [0.7, 0.46, 0.66] as [number, number, number], color: '#2f6fa8', ribbon: '#f0e2c0', rotationY: 0.5 },
    ],
    [],
  );
  return (
    <group>
      {gifts.map((g, i) => (
        <Gift key={i} {...g} />
      ))}
    </group>
  );
}
