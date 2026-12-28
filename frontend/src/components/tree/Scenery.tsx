import { useMemo } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { seededRandom } from '../scene/seededRandom';

function SnowGround() {
  const mounds = useMemo(
    () => [
      { pos: [-3.4, 0.05, 1.2], scale: [2.6, 0.5, 2.2] },
      { pos: [3.7, 0.02, 0.8], scale: [2.8, 0.45, 2.4] },
      { pos: [0.4, 0.05, 3.3], scale: [3.2, 0.42, 1.8] },
      { pos: [-1.6, 0.05, -2.8], scale: [3.0, 0.5, 2.2] },
      { pos: [2.9, 0.04, -2.4], scale: [2.4, 0.42, 1.9] },
    ],
    [],
  );
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <circleGeometry args={[85, 64]} />
        <meshStandardMaterial color="#5c79a8" roughness={0.92} metalness={0.02} />
      </mesh>
      {mounds.map((m, i) => (
        <mesh key={i} position={m.pos as [number, number, number]} scale={m.scale as [number, number, number]}>
          <sphereGeometry args={[1, 32, 20]} />
          <meshStandardMaterial color="#93add6" roughness={0.95} metalness={0.02} />
        </mesh>
      ))}
    </group>
  );
}

function DistantPines() {
  const pines = useMemo(() => {
    const rnd = seededRandom(9871);
    const list: Array<{ pos: [number, number, number]; scale: number; tint: string }> = [];
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2 + rnd() * 0.3;
      const radius = 34 + rnd() * 15;
      const scale = 1.8 + rnd() * 1.5;
      list.push({
        pos: [Math.cos(angle) * radius, 0, Math.sin(angle) * radius],
        scale,
        tint: i % 2 === 0 ? '#0a2a27' : '#0c3130',
      });
    }
    return list;
  }, []);
  return (
    <group>
      {pines.map((p, i) => (
        <group key={i} position={p.pos} scale={p.scale}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.14, 0.2, 0.9, 8]} />
            <meshStandardMaterial color="#2a1c12" roughness={0.95} />
          </mesh>
          <mesh position={[0, 1.7, 0]}>
            <coneGeometry args={[1.25, 2.4, 12]} />
            <meshStandardMaterial color={p.tint} roughness={0.9} emissive="#020c0d" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 2.9, 0]}>
            <coneGeometry args={[0.98, 2.1, 12]} />
            <meshStandardMaterial color={p.tint} roughness={0.9} emissive="#020c0d" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 3.9, 0]}>
            <coneGeometry args={[0.68, 1.8, 12]} />
            <meshStandardMaterial color={p.tint} roughness={0.9} emissive="#020c0d" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 4.4, 0]}>
            <coneGeometry args={[0.3, 0.6, 8]} />
            <meshBasicMaterial color="#cfe3ff" transparent opacity={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function StarField() {
  const positions = useMemo(() => {
    const rnd = seededRandom(1337);
    const arr = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) {
      const theta = rnd() * Math.PI * 2;
      const phi = Math.acos(1 - rnd() * 0.92);
      const r = 34 + rnd() * 20;
      arr[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      arr[i * 3 + 1] = Math.cos(phi) * r + 3;
      arr[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    return arr;
  }, []);
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={glowTexture()}
        size={1.1}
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
  );
}

function AuroraGlow() {
  return (
    <group>
      <sprite position={[-16, 15, -38]} scale={[44, 13, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#3fe0a2"
          transparent
          opacity={0.11}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </sprite>
      <sprite position={[15, 18, -42]} scale={[38, 11, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#7a6bff"
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </sprite>
      <sprite position={[2, 19, -45]} scale={[26, 9, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#45b6ff"
          transparent
          opacity={0.08}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </sprite>
    </group>
  );
}

function MoonGlow() {
  const dir = useMemo(() => new THREE.Vector3(14, 14, -28), []);
  return (
    <group position={dir}>
      <sprite scale={[10, 10, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#9cc0ff"
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </sprite>
      <mesh>
        <circleGeometry args={[1.05, 48]} />
        <meshBasicMaterial color="#e8f1ff" toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}
