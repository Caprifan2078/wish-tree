import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';

export function LanternPost({ position, intensity = 11 }: { position: [number, number, number]; intensity?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.055, 0.09, 3.6, 12]} />
        <meshStandardMaterial color="#1c1c24" metalness={0.65} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.18, 0.24, 0.24, 14]} />
        <meshStandardMaterial color="#1c1c24" metalness={0.65} roughness={0.45} />
      </mesh>
      <mesh position={[0, 3.62, 0]}>
        <boxGeometry args={[0.34, 0.08, 0.34]} />
        <meshStandardMaterial color="#1c1c24" metalness={0.65} roughness={0.45} />
      </mesh>
      <mesh position={[0, 3.86, 0]}>
        <coneGeometry args={[0.3, 0.4, 4]} />
        <meshStandardMaterial color="#1c1c24" metalness={0.65} roughness={0.45} />
      </mesh>
      <mesh position={[0, 3.44, 0]}>
        <boxGeometry args={[0.28, 0.34, 0.28]} />
        <meshBasicMaterial color="#ffe3a1" toneMapped={false} />
      </mesh>
      {[
        [-0.14, 3.44, 0.14],
        [0.14, 3.44, 0.14],
        [-0.14, 3.44, -0.14],
        [0.14, 3.44, -0.14],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.035, 0.38, 0.035]} />
          <meshStandardMaterial color="#1c1c24" metalness={0.65} roughness={0.45} />
        </mesh>
      ))}
      <sprite position={[0, 3.44, 0.05]} scale={[1.9, 1.9, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc46b"
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <pointLight position={[0, 3.42, 0.25]} color="#ffc57c" intensity={intensity} distance={11} decay={2} />
    </group>
  );
}
