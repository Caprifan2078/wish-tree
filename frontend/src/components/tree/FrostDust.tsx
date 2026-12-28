import { useMemo } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { seededRandom } from '../scene/seededRandom';
import { treeSurfaceRadius } from './treeProfile';

export function FrostDust({ count = 520 }: { count?: number }) {
  const positions = useMemo(() => {
    const rnd = seededRandom(4242);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const y = 1.3 + rnd() * 5.35;
      const angle = rnd() * Math.PI * 2;
      const r = treeSurfaceRadius(y) + 0.02 + rnd() * 0.07;
      arr[i * 3] = Math.cos(angle) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(angle) * r;
    }
    return arr;
  }, [count]);
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={glowTexture()}
        size={0.16}
        color="#eaf4ff"
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        toneMapped={false}
      />
    </points>
  );
}
