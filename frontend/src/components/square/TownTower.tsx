import { useMemo } from 'react';
import * as THREE from 'three';
import { useMoscowClockHands } from '../scene/useMoscowClockHands';
import { CrestBadgeMaterial } from './CrestBanner';
import { LitWindow } from './LitWindow';
import { makeCanvasTexture } from './textures';

const TOWER_BASE_HEIGHT = 8.6;

export function TownTower() {
  const { hourRef, minuteRef, secondRef } = useMoscowClockHands();
  const clockTex = useMemo(
    () =>
      makeCanvasTexture(256, 256, (ctx, w, h) => {
        const c = w / 2;
        ctx.fillStyle = '#f1e5c8';
        ctx.beginPath();
        ctx.arc(c, c, w / 2 - 4, 0, Math.PI * 2);
        ctx.fill();
        const shade = ctx.createRadialGradient(c, c, 78, c, c, w / 2 - 4);
        shade.addColorStop(0, 'rgba(90,58,29,0)');
        shade.addColorStop(1, 'rgba(90,58,29,0.26)');
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.arc(c, c, w / 2 - 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5a3a1d';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(c, c, w / 2 - 10, 0, Math.PI * 2);
        ctx.stroke();
        // minute ticks
        ctx.strokeStyle = '#5a3a1d';
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2;
          const big = i % 5 === 0;
          ctx.lineWidth = big ? 4 : 2;
          const r0 = w / 2 - (big ? 26 : 20);
          const r1 = w / 2 - 14;
          ctx.beginPath();
          ctx.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0);
          ctx.lineTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1);
          ctx.stroke();
        }
        // numerals 1..12
        ctx.fillStyle = '#2a1a10';
        ctx.font = 'bold 30px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let n = 1; n <= 12; n++) {
          const a = (n / 12) * Math.PI * 2;
          ctx.fillText(String(n), c + Math.sin(a) * 84, c - Math.cos(a) * 84 + 1);
        }
        ctx.fillStyle = '#e2b04a';
        ctx.beginPath();
        ctx.arc(c, c, 10, 0, Math.PI * 2);
        ctx.fill();
      }),
    [],
  );
  return (
    <group position={[7.45, 0, -11.2]}>
      <mesh position={[0, TOWER_BASE_HEIGHT / 2, 0]}>
        <boxGeometry args={[3.0, TOWER_BASE_HEIGHT, 3.0]} />
        <meshStandardMaterial color="#c9b28c" roughness={0.9} />
      </mesh>
      <mesh position={[0, TOWER_BASE_HEIGHT / 2, 1.52]}>
        <boxGeometry args={[0.26, TOWER_BASE_HEIGHT, 0.1]} />
        <meshStandardMaterial color="#4a2f18" roughness={0.8} />
      </mesh>
      {[2.0, 4.2, 6.4].map((y) => (
        <mesh key={y} position={[0, y, 1.52]}>
          <boxGeometry args={[3.05, 0.2, 0.1]} />
          <meshStandardMaterial color="#4a2f18" roughness={0.8} />
        </mesh>
      ))}
      <LitWindow position={[-0.65, 5.4, 1.53]} w={0.55} h={0.9} />
      <LitWindow position={[0.65, 5.4, 1.53]} w={0.55} h={0.9} />
      <LitWindow position={[-0.65, 2.9, 1.53]} w={0.55} h={0.9} />
      {/* upper gallery */}
      <mesh position={[0, 8.75, 0]} userData={{ noReceiveShadow: true }}>
        <boxGeometry args={[3.5, 0.3, 3.5]} />
        <meshStandardMaterial color="#7a5a3c" roughness={0.8} />
      </mesh>
      <mesh position={[0, 10.2, 0]}>
        <boxGeometry args={[2.35, 2.6, 2.35]} />
        <meshStandardMaterial color="#d1ba93" roughness={0.88} />
      </mesh>
      {/* clock */}
      <mesh position={[0, 10.25, 1.2]}>
        <circleGeometry args={[0.78, 40]} />
        <meshBasicMaterial map={clockTex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 10.25, 1.18]}>
        <torusGeometry args={[0.8, 0.07, 12, 40]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* live clock hands (Moscow time, UTC+3) */}
      <group ref={hourRef} position={[0, 10.25, 1.228]} userData={{ noMerge: true }}>
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[0.062, 0.36, 0.014]} />
          <meshBasicMaterial color="#2a1a10" toneMapped={false} />
        </mesh>
      </group>
      <group ref={minuteRef} position={[0, 10.25, 1.242]} userData={{ noMerge: true }}>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[0.046, 0.52, 0.014]} />
          <meshBasicMaterial color="#2a1a10" toneMapped={false} />
        </mesh>
      </group>
      <group ref={secondRef} position={[0, 10.25, 1.256]} userData={{ noMerge: true }}>
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[0.016, 0.56, 0.012]} />
          <meshBasicMaterial color="#a3272b" toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0, 10.25, 1.268]}>
        <sphereGeometry args={[0.05, 14, 10]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* spire */}
      <group rotation-y={Math.PI / 4}>
        <mesh position={[0, 13.2, 0]}>
          <coneGeometry args={[2.1, 3.4, 4]} />
          <meshStandardMaterial color="#3a465c" roughness={0.7} />
        </mesh>
        <mesh position={[0, 13.3, 0]}>
          <coneGeometry args={[1.45, 2.3, 4]} />
          <meshStandardMaterial color="#dce8f7" roughness={0.85} />
        </mesh>
      </group>
      <mesh position={[0, 15.1, 0]}>
        <sphereGeometry args={[0.16, 12, 10]} />
        <meshStandardMaterial color="#f0c04e" metalness={0.9} roughness={0.22} emissive="#7a4a10" emissiveIntensity={0.4} />
      </mesh>
      {/* tower banners */}
      <group position={[-0.9, 8.2, 1.63]}>
        <mesh position={[0, -0.05, 0]}>
          <planeGeometry args={[0.62, 1.4]} />
          <meshStandardMaterial color="#8e1c2a" roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.14, 0.02]}>
          <planeGeometry args={[0.42, 0.42]} />
          <CrestBadgeMaterial />
        </mesh>
      </group>
      <group position={[0.9, 8.2, 1.63]}>
        <mesh position={[0, -0.05, 0]}>
          <planeGeometry args={[0.62, 1.4]} />
          <meshStandardMaterial color="#8e1c2a" roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.14, 0.02]}>
          <planeGeometry args={[0.42, 0.42]} />
          <CrestBadgeMaterial />
        </mesh>
      </group>
      <pointLight position={[0, 8.6, 2.2]} color="#ffcf8a" intensity={10} distance={11} decay={2} />
    </group>
  );
}
