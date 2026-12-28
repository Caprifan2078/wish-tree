import { useMemo } from 'react';
import { getCobbleTexture } from './textures';

export function SquareGround() {
  const cobble = useMemo(getCobbleTexture, []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -2]}>
        <planeGeometry args={[46, 42]} />
        <meshStandardMaterial map={cobble} roughness={0.86} metalness={0.04} />
      </mesh>
      {/* organic snow patches (clusters of uneven drifts, not perfect ovals) */}
      {[
        // left lamp snow patch (lamp stands at its center)
        [-7.8, -0.2, 2.6, 2.2, 0.85],
        [-8.8, -0.22, 2.05, 1.25, 0.55],
        [-6.85, -0.22, 3.15, 1.3, 0.5],
        [-7.15, -0.21, 1.85, 0.95, 0.42],
        [-7.3, -0.23, 3.6, 0.7, 0.3],
        // right lamp snow patch
        [7.9, -0.2, 2.4, 2.1, 0.8],
        [9.0, -0.22, 1.85, 1.2, 0.52],
        [6.95, -0.22, 3.0, 1.25, 0.5],
        [7.2, -0.21, 1.7, 0.92, 0.42],
        [7.35, -0.23, 3.45, 0.68, 0.3],
        // snow near the houses
        [-8.4, -0.24, -6.0, 2.1, 0.9],
        [-9.15, -0.26, -6.8, 1.3, 0.55],
        [8.4, -0.24, -6.2, 2.0, 0.85],
        [9.2, -0.26, -6.9, 1.25, 0.5],
        [0.4, -0.22, -7.2, 3.4, 0.7],
        [-1.6, -0.24, -7.5, 2.1, 0.5],
        [2.5, -0.24, -7.45, 1.8, 0.45],
        [-11.5, -0.24, -1.5, 1.8, 0.8],
        [-11.2, -0.26, -0.3, 1.1, 0.45],
        [11.6, -0.24, -1.4, 1.8, 0.78],
        [11.3, -0.26, -0.2, 1.1, 0.45],
      ].map(([x, y, z, rx, ry], i) => (
        <mesh key={i} position={[x, y, z]} rotation-y={i * 1.31} scale={[rx, 0.42, ry * 1.55]}>
          <sphereGeometry args={[1, 28, 16]} />
          <meshStandardMaterial color="#c9d9ef" roughness={0.92} />
        </mesh>
      ))}
      {/* circular stone dais under the main tree */}
      <mesh position={[0, 0.012, 0]}>
        <cylinderGeometry args={[4.05, 4.15, 0.04, 72]} />
        <meshStandardMaterial color="#59657a" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.032, 0]}>
        <cylinderGeometry args={[3.72, 3.78, 0.04, 72]} />
        <meshStandardMaterial color="#6c778b" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.056, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.9, 1.06, 72]} />
        <meshStandardMaterial color="#d2a74a" metalness={0.55} roughness={0.4} />
      </mesh>
    </group>
  );
}
