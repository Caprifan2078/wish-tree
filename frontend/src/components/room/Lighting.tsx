import { useRef } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';

export function FloorLamp() {
  const lightRef = useRef<THREE.PointLight>(null);
  return (
    <group position={[-5.75, 0, -0.55]}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.28, 0.34, 0.12, 24]} />
        <meshStandardMaterial color="#3a220f" roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.028, 0.04, 1.6, 12]} />
        <meshStandardMaterial color="#b9863a" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.2, 0.34, 0.42, 28, 1, true]} />
        <meshStandardMaterial
          color="#f2dfb8"
          roughness={0.85}
          side={THREE.DoubleSide}
          emissive="#ffbf66"
          emissiveIntensity={0.55}
        />
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <sphereGeometry args={[0.11, 16, 12]} />
        <meshBasicMaterial color="#ffe0a0" toneMapped={false} />
      </mesh>
      <sprite position={[0, 1.9, 0]} scale={[1.9, 1.9, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc16f"
          transparent
          opacity={0.4}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <pointLight ref={lightRef} position={[0, 1.95, 0.1]} color="#ffc57c" intensity={11} distance={8} decay={2} />
    </group>
  );
}

export function WarmLighting() {
  return (
    <group>
      <pointLight position={[-5.2, 3.6, -2.2]} color="#ffd7a0" intensity={10} distance={10} decay={2} />
      <pointLight position={[6.6, 4.2, -3.0]} color="#ffd2a0" intensity={12} distance={11} decay={2} />
      <pointLight position={[0, 7.3, 1.2]} color="#ffd9a8" intensity={18} distance={16} decay={2} />
      <pointLight position={[0, 3.3, -6.2]} color="#7aa7e8" intensity={8} distance={10} decay={2} />
    </group>
  );
}
