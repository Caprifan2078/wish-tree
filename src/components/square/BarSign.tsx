import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { getBarSignTexture } from './textures';

export function BarSign({ onEnter }: { onEnter?: () => void }) {
  return (
    <group position={[-7.58, 0, -7.02]} rotation-y={0.1}>
      {/* timber signboard mounted on the tavern facade */}
      <mesh position={[0, 2.42, 0.22]}>
        <boxGeometry args={[1.44, 0.77, 0.08]} />
        <meshStandardMaterial color="#24150c" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.42, 0.27]}>
        <planeGeometry args={[1.4, 0.729]} />
        <meshBasicMaterial map={getBarSignTexture()} transparent toneMapped={false} />
      </mesh>
      {/* wrought iron clamps and wall lanterns */}
      {[-0.75, 0.75].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.42, 0.16]}>
            <boxGeometry args={[0.06, 0.5, 0.06]} />
            <meshStandardMaterial color="#1d1b18" metalness={0.7} roughness={0.45} />
          </mesh>
          <mesh position={[x, 2.72, 0.22]}>
            <sphereGeometry args={[0.065, 10, 8]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 2.4, 1.0]} color="#ffbf66" intensity={6} distance={5} decay={2} />
      <sprite position={[0, 2.42, 0.32]} scale={[1.9, 1.25, 1]} raycast={() => null}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffcf7a"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      {onEnter && (
        <mesh
          position={[0, 2.42, 0.4]}
          onClick={(e) => {
            e.stopPropagation();
            onEnter();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            const c = document.querySelector('canvas');
            if (c) c.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            const c = document.querySelector('canvas');
            if (c) c.style.cursor = '';
          }}
        >
          <boxGeometry args={[1.66, 0.86, 0.3]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
