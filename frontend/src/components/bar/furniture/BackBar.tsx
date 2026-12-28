import { useMemo } from 'react';
import * as THREE from 'three';
import { canvasTexture } from '../textures/canvasTexture';
import { drawFridge } from '../textures/drawFridge';
import { nRnd } from '../textures/random';
import { NBottle, NTeapot } from './Drinkware';

/* ---------------------------- back bar ---------------------------- */
export function NBackBar() {
  const fridgeTex = useMemo(() => canvasTexture('n-fridge', 256, 384, drawFridge), []);
  const shelves = [1.36, 1.99, 2.62, 3.25];
  const colors = ['#2f6b3a', '#8a4a22', '#c49a3f', '#2f4f8a', '#7a2a3e', '#2a6a5a', '#a35a24', '#e0c98f', '#4a3a6a', '#6a2a1a'];
  const bottleSpecs = useMemo(() => {
    const rnd = nRnd(77);
    const arr: Array<{ x: number; y: number; z: number; color: string; h: number; r: number }> = [];
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 13; i++) {
        if ((i + row * 5) % 8 === 6) continue;
        arr.push({
          x: 2.58 + i * 0.4,
          y: shelves[row] + 0.04,
          z: -6.86 + (rnd() - 0.5) * 0.06,
          color: colors[(i * 3 + row * 4) % colors.length],
          h: 0.24 + rnd() * 0.13,
          r: 0.04 + rnd() * 0.014,
        });
      }
    }
    return arr;
  }, []);
  const teapots = [
    { x: 2.72, color: '#2f8a7c' },
    { x: 3.38, color: '#3c6f9e' },
    { x: 4.04, color: '#2f8a7c' },
    { x: 4.72, color: '#8aa870' },
    { x: 5.46, color: '#2f8a7c' },
    { x: 6.24, color: '#b8703a' },
    { x: 6.96, color: '#2f8a7c' },
  ];
  return (
    <group>
      {/* base cabinets */}
      <mesh position={[4.92, 0.66, -6.97]}>
        <boxGeometry args={[5.3, 1.28, 0.3]} />
        <meshStandardMaterial color="#2a180e" roughness={0.64} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[2.62 + i * 1.15, 0.66, -6.805]}>
          <boxGeometry args={[1.02, 1.04, 0.03]} />
          <meshStandardMaterial color="#392214" roughness={0.5} metalness={0.05} />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={`h-${i}`} position={[2.62 + i * 1.15, 0.98, -6.785]}>
          <sphereGeometry args={[0.028, 8, 6]} />
          <meshStandardMaterial color="#c9983f" roughness={0.3} metalness={0.8} />
        </mesh>
      ))}
      {/* shelves */}
      {shelves.map((y) => (
        <group key={y}>
          <mesh position={[4.92, y, -6.86]}>
            <boxGeometry args={[5.3, 0.065, 0.36]} />
            <meshStandardMaterial color="#5b3a20" roughness={0.5} />
          </mesh>
          <mesh position={[4.92, y - 0.045, -6.69]}>
            <boxGeometry args={[5.05, 0.02, 0.025]} />
            <meshBasicMaterial color="#ffcf7a" toneMapped={false} transparent opacity={0.6} />
          </mesh>
        </group>
      ))}
      {/* timber uprights + crown */}
      {[2.3, 7.55].map((x) => (
        <mesh key={x} position={[x, 2.5, -6.86]}>
          <boxGeometry args={[0.16, 2.44, 0.38]} />
          <meshStandardMaterial color="#3a2314" roughness={0.62} />
        </mesh>
      ))}
      <mesh position={[4.92, 3.63, -6.86]}>
        <boxGeometry args={[5.44, 0.12, 0.42]} />
        <meshStandardMaterial color="#3a2314" roughness={0.6} />
      </mesh>
      <mesh position={[4.92, 3.8, -6.68]}>
        <boxGeometry args={[5.3, 0.035, 0.04]} />
        <meshBasicMaterial color="#ffd88a" toneMapped={false} transparent opacity={0.65} />
      </mesh>
      {bottleSpecs.map((b, i) => (
        <NBottle key={i} x={b.x} y={b.y} z={b.z} color={b.color} h={b.h} r={b.r} />
      ))}
      {teapots.map((t, i) => (
        <NTeapot key={i} x={t.x} y={3.285} z={-6.82} color={t.color} scale={i % 3 === 1 ? 1.16 : 1} />
      ))}
      {/* hanging stemware under the top shelf */}
      {[4.08, 4.4, 4.72, 5.5, 5.82, 6.14].map((x) => (
        <group key={x} position={[x, 3.03, -6.69]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.13, 6]} />
            <meshStandardMaterial color="#c9d3de" roughness={0.1} metalness={0.2} transparent opacity={0.45} />
          </mesh>
          <mesh position={[0, -0.015, 0]}>
            <coneGeometry args={[0.052, 0.13, 10, 1, true]} />
            <meshStandardMaterial color="#d5dee8" roughness={0.08} metalness={0.2} transparent opacity={0.4} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.046, 0.046, 0.012, 8]} />
            <meshStandardMaterial color="#c9d3de" roughness={0.1} metalness={0.2} transparent opacity={0.45} />
          </mesh>
        </group>
      ))}
      {/* glass-fronted cooler with cold blue light */}
      <group position={[8.02, 0, -6.78]}>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[0.98, 2.1, 0.64]} />
          <meshStandardMaterial color="#1f1712" roughness={0.42} metalness={0.35} />
        </mesh>
        <mesh position={[0, 1.06, 0.325]}>
          <planeGeometry args={[0.82, 1.62]} />
          <meshBasicMaterial map={fridgeTex} toneMapped={false} />
        </mesh>
        {[-0.45, 0.45].map((x) => (
          <mesh key={x} position={[x, 1.06, 0.345]}>
            <boxGeometry args={[0.08, 1.9, 0.05]} />
            <meshStandardMaterial color="#4a4037" roughness={0.4} metalness={0.45} />
          </mesh>
        ))}
        {[2.02, 0.1].map((y) => (
          <mesh key={y} position={[0, y, 0.345]}>
            <boxGeometry args={[0.98, 0.11, 0.05]} />
            <meshStandardMaterial color="#4a4037" roughness={0.4} metalness={0.45} />
          </mesh>
        ))}
        <mesh position={[0.36, 1.08, 0.39]}>
          <cylinderGeometry args={[0.016, 0.016, 0.5, 8]} />
          <meshStandardMaterial color="#cfd6dd" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <boxGeometry args={[1.04, 0.14, 0.7]} />
          <meshStandardMaterial color="#2a211b" roughness={0.5} />
        </mesh>
        <pointLight position={[0, 1.25, 0.75]} color="#78bfff" intensity={4.5} distance={4.2} decay={2} />
      </group>
    </group>
  );
}
