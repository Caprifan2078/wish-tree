import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';

const FLAME_PROFILE = [
  new THREE.Vector2(0, 0),
  new THREE.Vector2(0.034, 0.028),
  new THREE.Vector2(0.047, 0.068),
  new THREE.Vector2(0.029, 0.133),
  new THREE.Vector2(0, 0.205),
];

export function CandleSconce({ x, y }: { x: number; y: number }) {
  const flame = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime + x;
    const flicker = Math.sin(time * 8.3) * 0.7 + Math.sin(time * 13.7) * 0.3;
    if (flame.current) {
      flame.current.scale.y = 1 + flicker * 0.15;
      flame.current.rotation.z = Math.sin(time * 5.2) * 0.12;
    }
    if (light.current) light.current.intensity = 6 + flicker * 0.7;
  });

  return (
    <group position={[x, y, 0]}>
      <mesh position={[0, 0, -0.025]} rotation-x={Math.PI / 2} scale={[0.75, 1, 1.25]}>
        <cylinderGeometry args={[0.18, 0.18, 0.09, 16]} />
        <meshStandardMaterial color="#69452d" roughness={0.48} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0.056, 0.19]} rotation-x={0.95}>
        <cylinderGeometry args={[0.036, 0.048, 0.45, 10]} />
        <meshStandardMaterial color="#82552f" roughness={0.42} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0.2, 0.37]}>
        <cylinderGeometry args={[0.15, 0.075, 0.1, 16]} />
        <meshStandardMaterial color="#ad7840" roughness={0.38} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0.405, 0.37]}>
        <cylinderGeometry args={[0.085, 0.092, 0.34, 16]} />
        <meshStandardMaterial color="#f3e5c7" roughness={0.72} emissive="#ffc577" emissiveIntensity={0.22} />
      </mesh>
      <mesh position={[0, 0.588, 0.37]}>
        <cylinderGeometry args={[0.012, 0.012, 0.035, 8]} />
        <meshStandardMaterial color="#352117" roughness={0.9} />
      </mesh>
      <group ref={flame} position={[0, 0.602, 0.37]}>
        <mesh>
          <latheGeometry args={[FLAME_PROFILE, 10]} />
          <meshBasicMaterial color="#ffd076" toneMapped={false} />
        </mesh>
      </group>
      <sprite position={[0, 0.685, 0.4]} scale={[0.95, 0.95, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffb356"
          transparent
          opacity={0.52}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <pointLight ref={light} position={[0, 0.685, 0.58]} color="#ffbd72" intensity={6} distance={5} decay={2} />
    </group>
  );
}
