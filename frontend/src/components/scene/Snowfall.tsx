import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { dotTexture } from '../tree/dotTexture';

export const SNOW_COUNT = 850;
export const SNOW_COUNT_MOBILE = 400;

export function Snowfall({ enabled, count = SNOW_COUNT }: { enabled: boolean; count?: number }) {
  const geometryRef = useRef<THREE.BufferGeometry>(null);
  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const pha = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = Math.random() * 16 - 0.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
      spd[i] = 0.55 + Math.random() * 1.35;
      pha[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, phases: pha };
  }, [count]);

  useFrame(({ clock }, delta) => {
    if (!enabled) return;
    const attr = geometryRef.current?.attributes.position;
    if (!attr) return;
    const arr = attr.array as Float32Array;
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      arr[ix] += Math.sin(t * 0.7 + phases[i]) * 0.22 * dt + 0.06 * dt;
      arr[ix + 1] -= speeds[i] * dt;
      if (arr[ix + 1] < -0.3) {
        arr[ix + 1] = 15.5;
        arr[ix] = (Math.random() - 0.5) * 28;
        arr[ix + 2] = (Math.random() - 0.5) * 16;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points visible={enabled} frustumCulled={false}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={dotTexture()}
        size={0.13}
        transparent
        opacity={0.82}
        depthWrite={false}
        color="#eef6ff"
        sizeAttenuation
      />
    </points>
  );
}
