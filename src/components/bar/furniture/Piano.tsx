import { useMemo } from 'react';
import * as THREE from 'three';
import { NGlow } from '../Lighting';
import { useNWood } from './wood';

/* --------------------------- left side ---------------------------- */
export function NPiano() {
  const body = useNWood('#a87a50', 0.38);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9983f', roughness: 0.3, metalness: 0.85 }), []);
  const candle = useMemo(() => new THREE.MeshStandardMaterial({ color: '#efe2c4', roughness: 0.55, emissive: '#6a4a1c', emissiveIntensity: 0.35 }), []);
  return (
    <group position={[-8.34, 0, -4.15]}>
      <mesh position={[0, 0.8, 0]} material={body}>
        <boxGeometry args={[0.46, 1.56, 1.7]} />
      </mesh>
      <mesh position={[0, 1.61, 0]} material={body}>
        <boxGeometry args={[0.54, 0.09, 1.8]} />
      </mesh>
      <mesh position={[0.02, 1.0, 0]} material={body}>
        <boxGeometry args={[0.5, 0.07, 1.56]} />
      </mesh>
      <mesh position={[0.34, 0.92, 0]} material={body}>
        <boxGeometry args={[0.28, 0.1, 1.48]} />
      </mesh>
      <mesh position={[0.4, 0.985, 0]}>
        <boxGeometry args={[0.2, 0.03, 1.36]} />
        <meshStandardMaterial color="#e9dfc8" roughness={0.38} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[0.385, 1.008, -0.56 + i * 0.102]}>
          <boxGeometry args={[0.12, 0.036, 0.045]} />
          <meshStandardMaterial color="#14100c" roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0.25, 1.3, 0]} rotation-z={-0.15} material={body}>
        <boxGeometry args={[0.05, 0.4, 1.2]} />
      </mesh>
      {/* candles on the top */}
      {[-0.52, 0.52].map((z) => (
        <group key={z} position={[0.22, 1.655, z]}>
          <mesh material={brass}>
            <cylinderGeometry args={[0.055, 0.065, 0.02, 12]} />
          </mesh>
          <mesh position={[0, 0.07, 0]} material={brass}>
            <cylinderGeometry args={[0.014, 0.02, 0.14, 8]} />
          </mesh>
          <mesh position={[0, 0.2, 0]} material={candle}>
            <cylinderGeometry args={[0.022, 0.024, 0.14, 8]} />
          </mesh>
          <mesh position={[0, 0.285, 0]}>
            <sphereGeometry args={[0.016, 8, 6]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} />
          </mesh>
          <NGlow x={0} y={0.3} z={0} color="#ffb84d" size={0.35} opacity={0.5} />
        </group>
      ))}
    </group>
  );
}
