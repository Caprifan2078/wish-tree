import { useMemo } from 'react';
import { HangingShirt } from '../decor/HangingShirt';
import { WallBarrel } from '../decor/WallBarrel';
import { NPunchLetters } from '../decor/WallDecor';
import { canvasTexture } from '../textures/canvasTexture';
import { drawGoblinEmblem } from '../textures/drawGoblinEmblem';
import { drawPoster } from '../textures/drawPoster';

/* --------------------------- back wall ---------------------------- */
export function NBackWall() {
  const emblem = useMemo(() => canvasTexture('n-emblem', 768, 768, drawGoblinEmblem), []);
  const poster = useMemo(() => canvasTexture('n-poster', 384, 512, drawPoster), []);
  const shirts: Array<{ x: number; base: string; print: string; style: number; rot: number }> = [
    { x: -3.15, base: '#d8cbb1', print: '#241f1a', style: 0, rot: -0.025 },
    { x: -2.52, base: '#171615', print: '#e3d8bd', style: 2, rot: 0.03 },
    { x: -1.89, base: '#e7a8b8', print: '#8c2d3a', style: 1, rot: -0.02 },
    { x: -1.26, base: '#181716', print: '#408c67', style: 2, rot: 0.018 },
    { x: -0.63, base: '#d6ab6b', print: '#4b2b12', style: 3, rot: -0.03 },
    { x: 0, base: '#eee5d1', print: '#8d1f1a', style: 0, rot: 0.024 },
    { x: 0.63, base: '#161514', print: '#d8cfb9', style: 1, rot: -0.018 },
    { x: 1.26, base: '#e4d8bb', print: '#2b5a43', style: 3, rot: 0.028 },
  ];
  return (
    <group>
      {/* black-painted patch behind the emblem */}
      <mesh position={[-5.7, 3.45, -7.142]}>
        <circleGeometry args={[2.18, 48]} />
        <meshStandardMaterial color="#14110e" roughness={0.92} />
      </mesh>
      {/* painted «ГОБЛИНСКИЕ РИФМЫ» roundel */}
      <mesh position={[-5.7, 3.45, -7.09]}>
        <planeGeometry args={[4.3, 4.3]} />
        <meshBasicMaterial map={emblem} transparent alphaTest={0.01} toneMapped={false} />
      </mesh>
      {/* black iron hoop + bolts */}
      <mesh position={[-5.7, 3.45, -7.04]}>
        <torusGeometry args={[2.12, 0.048, 8, 60]} />
        <meshStandardMaterial color="#17110d" roughness={0.42} metalness={0.55} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        return (
          <mesh key={i} position={[-5.7 + Math.cos(a) * 2.12, 3.45 + Math.sin(a) * 2.12, -7.01]}>
            <sphereGeometry args={[0.05, 8, 6]} />
            <meshStandardMaterial color="#2a2018" metalness={0.6} roughness={0.4} />
          </mesh>
        );
      })}
      {/* framed occult poster */}
      <group position={[-2.72, 4.18, -7.12]}>
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[1.26, 1.64, 0.09]} />
          <meshStandardMaterial color="#3d2716" roughness={0.55} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0, 0.078]}>
          <boxGeometry args={[1.12, 1.5, 0.028]} />
          <meshStandardMaterial color="#b8893f" roughness={0.32} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.095]}>
          <planeGeometry args={[1.02, 1.4]} />
          <meshBasicMaterial map={poster} toneMapped={false} />
        </mesh>
      </group>
      {/* dimensional red pub lettering */}
      <NPunchLetters x={0.2} y={4.12} z={-7.04} />
      {/* t-shirt shelf above the lettering with a warm strip */}
      <mesh position={[-0.95, 6.0, -7.0]}>
        <boxGeometry args={[5.1, 0.11, 0.32]} />
        <meshStandardMaterial color="#3a2314" roughness={0.62} />
      </mesh>
      <mesh position={[-0.95, 5.925, -6.83]}>
        <boxGeometry args={[4.8, 0.025, 0.03]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} transparent opacity={0.85} />
      </mesh>
      {shirts.map((s, i) => (
        <HangingShirt key={i} x={s.x} y={5.52} z={-6.92} base={s.base} print={s.print} style={s.style} rotZ={s.rot} />
      ))}
      {/* wall barrel on the left corner */}
      <WallBarrel x={-7.95} y={4.86} z={-7.04} />
    </group>
  );
}
