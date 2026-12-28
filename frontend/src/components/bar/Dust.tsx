import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { glowTexture } from './textures/lightTextures';

export function NDust() {
  const pts = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const n = 280;
    const arr = new Float32Array(n * 3);
    let seed = 6151;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < n; i++) {
      arr[i * 3] = -7.4 + rnd() * 14.8;
      arr[i * 3 + 1] = 0.45 + rnd() * 4.7;
      arr[i * 3 + 2] = -6.9 + rnd() * 11.6;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  useFrame(({ clock }) => {
    if (!pts.current) return;
    pts.current.position.y = Math.sin(clock.elapsedTime * 0.2) * 0.07;
    pts.current.rotation.y = Math.sin(clock.elapsedTime * 0.06) * 0.025;
  });
  return (
    <points ref={pts} geometry={geo} renderOrder={2}>
      <pointsMaterial
        map={glowTexture()}
        color="#ffd9a0"
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.32}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
