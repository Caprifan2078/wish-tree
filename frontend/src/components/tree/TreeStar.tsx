import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { billboardToCamera } from '../scene/billboard';
import { glowTexture } from '../scene/glowTexture';
import { useAttachedFrame } from '../scene/useAttachedFrame';
import { makeStarGeometry } from './starGeometry';

export function TreeStar() {
  const geometry = useMemo(() => makeStarGeometry(0.62, 0.26, 0.2), []);
  const ref = useRef<THREE.Group>(null);
  useAttachedFrame(({ clock, camera }) => {
    if (!ref.current) return;
    // Billboards the star toward the camera so it never turns edge-on while the tree spins.
    billboardToCamera(ref.current, camera);
    ref.current.rotateZ(Math.sin(clock.elapsedTime * 0.9) * 0.14);
  });
  return (
    <group position={[0, 7.68, 0]}>
      <pointLight color="#ffd27a" intensity={24} distance={13} decay={2} />
      <sprite scale={[7.4, 7.4, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffb65c"
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <sprite scale={[4.8, 4.8, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffe08a"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <group ref={ref}>
        <mesh geometry={geometry}>
          <meshStandardMaterial
            color="#ffe7a6"
            emissive="#ffb347"
            emissiveIntensity={1.15}
            metalness={0.5}
            roughness={0.2}
            toneMapped={false}
          />
        </mesh>
        {/* warm core highlight */}
        <mesh position={[0, 0, 0.04]} scale={[0.56, 0.56, 0.3]}>
          <sphereGeometry args={[0.32, 16, 12]} />
          <meshBasicMaterial color="#fff5cc" transparent opacity={0.18} toneMapped={false} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}
