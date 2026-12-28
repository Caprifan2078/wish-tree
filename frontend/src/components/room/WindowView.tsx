import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { getWindowTexture } from './textures';

function SnowLayer({
  count,
  seed,
  size,
  z,
  speedMin,
  speedMax,
  driftMin,
  driftMax,
  opacity = 0.95,
}: {
  count: number;
  seed: number;
  size: number;
  z: number;
  speedMin: number;
  speedMax: number;
  driftMin: number;
  driftMax: number;
  opacity?: number;
}) {
  const ref = useRef<THREE.Points>(null);
  const flakes = useMemo(() => {
    let s = seed;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const positions = new Float32Array(count * 3);
    const data = Array.from({ length: count }, (_, i) => {
      const x = -1.04 + rnd() * 2.08;
      const y = -1.56 + rnd() * 3.12;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = 0;
      return {
        x,
        speed: speedMin + rnd() * (speedMax - speedMin),
        phase: rnd() * Math.PI * 2,
        drift: driftMin + rnd() * (driftMax - driftMin),
      };
    });
    return { positions, data };
  }, [count, seed, speedMin, speedMax, driftMin, driftMax]);

  useFrame(({ clock }, delta) => {
    const { positions, data } = flakes;
    const t = clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const d = data[i];
      let y = positions[i * 3 + 1] - d.speed * delta;
      if (y < -1.58) y += 3.16;
      positions[i * 3] = THREE.MathUtils.clamp(d.x + Math.sin(t * 0.85 + d.phase) * d.drift, -1.05, 1.05);
      positions[i * 3 + 1] = y;
    }
    if (ref.current) {
      const attr = ref.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      attr.needsUpdate = true;
    }
  });

  return (
    <points ref={ref} position={[0, 0, z]} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[flakes.positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={glowTexture()}
        color="#f2f8ff"
        size={size}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        toneMapped={false}
      />
    </points>
  );
}

function WindowSnow() {
  return (
    <>
      {/* fine distant flakes */}
      <SnowLayer
        count={72}
        seed={90210}
        size={0.075}
        z={0.02}
        speedMin={0.22}
        speedMax={0.55}
        driftMin={0.03}
        driftMax={0.08}
        opacity={0.8}
      />
      {/* larger, faster flakes in front */}
      <SnowLayer
        count={48}
        seed={4711}
        size={0.14}
        z={0.027}
        speedMin={0.45}
        speedMax={0.95}
        driftMin={0.05}
        driftMax={0.13}
      />
    </>
  );
}

export function WindowView() {
  const viewTexture = useMemo(getWindowTexture, []);
  return (
    <group position={[-4.95, 6.15, -6.94]}>
      <mesh>
        <planeGeometry args={[2.2, 3.25]} />
        <meshBasicMaterial map={viewTexture} toneMapped={false} />
      </mesh>
      <WindowSnow />
      {/* frame */}
      {[
        [0, 1.68, 2.5, 0.16],
        [0, -1.68, 2.5, 0.16],
        [-1.17, 0, 0.16, 3.5],
        [1.17, 0, 0.16, 3.5],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.06]}>
          <boxGeometry args={[w, h, 0.16]} />
          <meshStandardMaterial color="#3a2112" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.07]}>
        <boxGeometry args={[0.07, 3.3, 0.08]} />
        <meshStandardMaterial color="#3a2112" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.55, 0.07]}>
        <boxGeometry args={[2.25, 0.07, 0.08]} />
        <meshStandardMaterial color="#3a2112" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.55, 0.07]}>
        <boxGeometry args={[2.25, 0.07, 0.08]} />
        <meshStandardMaterial color="#3a2112" roughness={0.6} />
      </mesh>
      {/* snow sill */}
      <mesh position={[0, -1.74, 0.16]}>
        <boxGeometry args={[2.65, 0.12, 0.4]} />
        <meshStandardMaterial color="#3a2112" roughness={0.6} />
      </mesh>
      {/* curtains */}
      {[-1.42, 1.42].map((x, i) => (
        <group key={i} position={[x, 0.25, 0.2]}>
          <mesh>
            <boxGeometry args={[0.48, 3.5, 0.12]} />
            <meshStandardMaterial color="#7a1d28" roughness={0.85} />
          </mesh>
          <mesh position={[i === 0 ? 0.16 : -0.16, 0.15, 0.07]}>
            <boxGeometry args={[0.16, 0.16, 0.08]} />
            <meshStandardMaterial color="#e2b04a" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 0.2, 1.0]} color="#9fc4ff" intensity={6} distance={9} decay={2} />
    </group>
  );
}
