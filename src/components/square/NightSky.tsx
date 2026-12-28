import { useMemo } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';

export function NightSky() {
  const positions = useMemo(() => {
    const arr = new Float32Array(500 * 3);
    let seed = 8821;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 500; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 38 + rnd() * 22;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = 7 + rnd() * 24;
      arr[i * 3 + 2] = -Math.abs(Math.sin(a)) * r - 8;
    }
    return arr;
  }, []);
  return (
    <group>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={glowTexture()}
          size={1.15}
          color="#dbe8ff"
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
          toneMapped={false}
          fog={false}
        />
      </points>
      <sprite position={[-14, 14, -34]} scale={[12, 12, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#a9c8ff"
          transparent
          opacity={0.38}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </sprite>
      <mesh position={[-14, 14, -34]}>
        <circleGeometry args={[1.55, 48]} />
        <meshBasicMaterial color="#e9f2ff" toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}
