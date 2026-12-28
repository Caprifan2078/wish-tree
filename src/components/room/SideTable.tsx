import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

function MugSteam() {
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  const puffs = useMemo(
    () => Array.from({ length: 5 }, (_, i) => ({ phase: i / 5, drift: (i - 2) * 0.012 })),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    puffs.forEach((p, i) => {
      const m = refs.current[i];
      if (!m) return;
      const life = (t * 0.2 + p.phase) % 1;
      m.position.x = Math.sin(t * 0.85 + i * 1.7) * 0.02 + p.drift + life * 0.018;
      m.position.y = 0.2 + life * 0.32;
      m.position.z = Math.cos(t * 0.7 + i * 2.1) * 0.016;
      const s = Math.max(0.001, Math.sin(Math.PI * Math.min(1, life * 1.05)) * (0.62 + life * 0.75));
      m.scale.setScalar(s);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(Math.PI * life) * 0.26;
    });
  });
  return (
    <group>
      {puffs.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.042, 10, 8]} />
          <meshBasicMaterial color="#f4efe6" transparent opacity={0.12} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

export function SideTable() {
  return (
    <group position={[-3.15, 0, -1.7]}>
      <mesh position={[0, 0.64, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.07, 28]} />
        <meshStandardMaterial color="#4a2b16" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.075, 0.1, 0.56, 16]} />
        <meshStandardMaterial color="#3d2210" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.28, 0.32, 0.09, 20]} />
        <meshStandardMaterial color="#3d2210" roughness={0.65} />
      </mesh>
      {/* cocoa mug */}
      <group position={[-0.12, 0.68, 0.05]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.075, 0.065, 0.17, 20]} />
          <meshStandardMaterial color="#f0e6d2" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.062, 0.062, 0.025, 18]} />
          <meshStandardMaterial color="#6b3a1e" roughness={0.5} />
        </mesh>
        <mesh position={[0.09, 0.08, 0]}>
          <torusGeometry args={[0.055, 0.02, 10, 20, Math.PI]} />
          <meshStandardMaterial color="#f0e6d2" roughness={0.4} />
        </mesh>
        <MugSteam />
      </group>
      {/* cookies plate */}
      <group position={[0.16, 0.68, -0.08]}>
        <mesh>
          <cylinderGeometry args={[0.18, 0.16, 0.022, 24]} />
          <meshStandardMaterial color="#e6e0d4" roughness={0.3} />
        </mesh>
        {[
          [-0.07, 0.035, 0.02],
          [0.05, 0.035, 0.05],
          [0.02, 0.035, -0.08],
          [0.08, 0.06, -0.01],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <cylinderGeometry args={[0.06, 0.06, 0.035, 14]} />
            <meshStandardMaterial color="#b98245" roughness={0.8} />
          </mesh>
        ))}
      </group>
      {/* small stack of wish letters */}
      <group position={[0.02, 0.7, 0.24]} rotation-y={-0.4}>
        <mesh position={[0, 0.012, 0]}>
          <boxGeometry args={[0.23, 0.02, 0.16]} />
          <meshStandardMaterial color="#f1e2c4" roughness={0.85} />
        </mesh>
        <mesh position={[0.01, 0.032, 0.01]} rotation-y={0.25}>
          <boxGeometry args={[0.23, 0.02, 0.16]} />
          <meshStandardMaterial color="#e8d5ae" roughness={0.85} />
        </mesh>
        <mesh position={[0.01, 0.045, 0.01]}>
          <cylinderGeometry args={[0.03, 0.03, 0.012, 16]} />
          <meshStandardMaterial color="#a51f2b" roughness={0.45} />
        </mesh>
      </group>
      <pointLight position={[0, 1.1, 0.3]} color="#ffcf8a" intensity={5} distance={4} decay={2} />
    </group>
  );
}
