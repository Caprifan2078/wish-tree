import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { memo, useMemo, useRef } from 'react';
import * as THREE from 'three';

/* ------------------------------------------------------------------ */
/* Cached hand-drawn canvas textures for the Garlic Kings pub          */
/* ------------------------------------------------------------------ */

const textureCache = new Map<string, THREE.CanvasTexture>();

function canvasTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const cached = textureCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  textureCache.set(key, tex);
  return tex;
}

const BRICK_TONES = ['#5b3a26', '#4b2e1e', '#6a452c', '#3d2618', '#755035', '#523322', '#61402a'];

function drawBrick(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#1a100a';
  ctx.fillRect(0, 0, w, h);
  const rows = 8;
  const bh = h / rows;
  const bw = 86;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? -bw / 2 : 0;
    for (let x = off; x < w; x += bw) {
      const idx = (r * 7 + Math.round((x - off) / bw) * 3 + 5) % BRICK_TONES.length;
      ctx.fillStyle = BRICK_TONES[idx];
      ctx.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4);
      ctx.fillStyle = 'rgba(255,205,150,0.06)';
      ctx.fillRect(x + 2, r * bh + 2, bw - 4, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(x + 2, r * bh + bh - 4, bw - 4, 2);
    }
  }
  for (let i = 0; i < 700; i++) {
    const x = (i * 197.13) % w;
    const y = (i * 91.77) % h;
    ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,215,170,0.05)';
    ctx.fillRect(x, y, 2 + (i % 3), 2);
  }
}

function brickTexture(key: string, rx: number, ry: number): THREE.CanvasTexture {
  return canvasTexture(`brick-${key}`, 512, 512, drawBrick, [rx, ry]);
}

function drawFloor(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const boards = 8;
  const bw = w / boards;
  const tones = ['#3a2314', '#452a18', '#33200f', '#4a2d19', '#3d2515'];
  for (let i = 0; i < boards; i++) {
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(i * bw, 0, bw, h);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(i * bw, 0, 2, h);
    ctx.fillStyle = 'rgba(255,210,160,0.05)';
    ctx.fillRect(i * bw + 3, 0, 2, h);
    // board joints
    for (let j = 0; j < 4; j++) {
      const y = ((j * 137 + i * 53) % h) | 0;
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fillRect(i * bw + 2, y, bw - 4, 2);
    }
  }
  for (let i = 0; i < 500; i++) {
    const x = (i * 127.7) % w;
    const y = (i * 61.3) % h;
    ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.07)' : 'rgba(255,205,150,0.04)';
    ctx.fillRect(x, y, 1 + (i % 4), 2);
  }
}

function drawStreet(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#cfdceb');
  sky.addColorStop(0.55, '#e6e2d6');
  sky.addColorStop(1, '#b7a88f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // old cream building across the street
  ctx.fillStyle = '#d9c8a5';
  ctx.fillRect(18, 96, w - 36, h - 96);
  ctx.fillStyle = '#c4b28c';
  ctx.fillRect(18, 96, w - 36, 14);
  ctx.fillStyle = '#8f7d61';
  ctx.fillRect(26, 126, w - 52, 8);
  // rows of windows
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const x = 34 + c * 54;
      const y = 146 + r * 68;
      ctx.fillStyle = '#5d6a78';
      ctx.fillRect(x, y, 34, 48);
      ctx.fillStyle = '#e6eef5';
      ctx.fillRect(x + 3, y + 3, 28, 20);
      ctx.fillStyle = '#8b7a5f';
      ctx.fillRect(x - 3, y + 48, 40, 5);
    }
  }
  // ground floor sign of the brewery
  ctx.fillStyle = '#26201a';
  ctx.fillRect(40, 344, w - 80, 34);
  ctx.fillStyle = '#e8d8a8';
  ctx.font = '700 20px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('БРОВАРНЯ', w / 2, 362);
  ctx.fillStyle = '#6b6258';
  ctx.fillRect(0, h - 28, w, 28);
}

function drawGarlicSign(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const drawRow = (text: string, y: number) => {
    ctx.font = '700 132px Georgia, "Times New Roman", serif';
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillText(text, w / 2 + 6, y + 8);
    ctx.fillStyle = '#d3311d';
    ctx.fillText(text, w / 2, y);
    ctx.strokeStyle = 'rgba(255,140,90,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeText(text, w / 2, y);
  };
  drawRow('GARLIC', 92);
  drawRow('KINGS', 232);
}

function drawGoblinEmblem(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.clearRect(0, 0, w, h);
  // dark round sign
  ctx.fillStyle = '#120d0a';
  ctx.beginPath();
  ctx.arc(cx, cy, 242, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8cfc0';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, 236, 0, Math.PI * 2);
  ctx.stroke();
  // green goblin head
  ctx.fillStyle = '#2f9a5c';
  ctx.beginPath();
  ctx.arc(cx, cy + 14, 148, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0e0b09';
  // ears
  ctx.beginPath();
  ctx.moveTo(cx - 132, cy - 18);
  ctx.lineTo(cx - 214, cy - 88);
  ctx.lineTo(cx - 96, cy - 68);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 132, cy - 18);
  ctx.lineTo(cx + 214, cy - 88);
  ctx.lineTo(cx + 96, cy - 68);
  ctx.closePath();
  ctx.fill();
  // head
  ctx.beginPath();
  ctx.ellipse(cx, cy + 10, 102, 112, 0, 0, Math.PI * 2);
  ctx.fill();
  // horns
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * 46, cy - 92);
    ctx.quadraticCurveTo(cx + s * 108, cy - 150, cx + s * 128, cy - 106);
    ctx.quadraticCurveTo(cx + s * 88, cy - 108, cx + s * 62, cy - 68);
    ctx.closePath();
    ctx.fill();
  }
  // glowing eyes
  ctx.fillStyle = '#f4f1e4';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * 38, cy + 2, 15, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#0e0b09';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + s * 34, cy + 3, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // teeth
  ctx.fillStyle = '#d8cfc0';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 22 - 8, cy + 58);
    ctx.lineTo(cx + i * 22 + 8, cy + 58);
    ctx.lineTo(cx + i * 22, cy + 82);
    ctx.closePath();
    ctx.fill();
  }
  // curved title above the goblin
  const text = 'ГОБЛИНСКИЕ РИФМЫ';
  const radius = 186;
  ctx.font = '700 40px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#e6dfd0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const spread = 2.1;
  for (let i = 0; i < text.length; i++) {
    const angle = -Math.PI / 2 + (i / (text.length - 1) - 0.5) * spread;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }
  // pointing hands (green)
  ctx.strokeStyle = '#2f9a5c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const hx = cx + s * 208;
    ctx.beginPath();
    ctx.moveTo(hx, cy + 18);
    ctx.lineTo(hx + s * 26, cy + 18);
    ctx.moveTo(hx + s * 10, cy + 2);
    ctx.lineTo(hx + s * 10, cy + 34);
    ctx.moveTo(hx + s * 16, cy + 18);
    ctx.lineTo(hx + s * 26, cy + 18);
    ctx.stroke();
  }
}

function drawBanner(ctx: CanvasRenderingContext2D, w: number, h: number, label: string, base: string, trim: string) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = trim;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 26px Georgia, "Times New Roman", serif';
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(label, 0, 0);
  ctx.restore();
  // simple harp emblem
  ctx.strokeStyle = trim;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(w / 2, h - 56, 22, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w / 2 - 22, h - 56);
  ctx.lineTo(w / 2 - 22, h - 20);
  ctx.lineTo(w / 2 + 22, h - 20);
  ctx.lineTo(w / 2 + 22, h - 56);
  ctx.stroke();
}

function drawPoster(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#3a0f0c');
  g.addColorStop(0.5, '#5c1b12');
  g.addColorStop(1, '#210907');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d6a23f';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = '#e0b04c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.46, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.46, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(224,176,76,0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(w / 2 + Math.cos(a) * 58, h * 0.46 + Math.sin(a) * 58);
    ctx.lineTo(w / 2 + Math.cos(a) * 84, h * 0.46 + Math.sin(a) * 84);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8c08a';
  ctx.font = '700 22px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('GARLIC KINGS', w / 2, h - 30);
}

function drawPinball(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#3a0b08');
  g.addColorStop(0.45, '#a3211a');
  g.addColorStop(0.6, '#f0a52c');
  g.addColorStop(1, '#3a1508');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffe27a';
  ctx.font = '700 44px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GARLIC', w / 2, h * 0.36);
  ctx.fillText('KINGS', w / 2, h * 0.5);
  const lights = ['#ff5a3a', '#ffd24a', '#5ad0ff', '#7dff8a', '#ff7ad9'];
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = lights[i % lights.length];
    const x = 24 + (i % 5) * ((w - 48) / 4);
    const y = i < 5 ? h * 0.16 : h * 0.8;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKabanLabel(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(18,11,6,0.92)';
  ctx.fillRect(4, 4, w - 8, h - 8);
  ctx.strokeStyle = '#f0b84a';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = '#ffd873';
  ctx.font = '700 62px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('КАБАН-ИМБА', w / 2, h / 2 + 4);
}

/* ------------------------------------------------------------------ */
/* Tiny WebAudio harmonica for the boar                                */
/* ------------------------------------------------------------------ */

type AudioCtor = typeof AudioContext;
let sharedAudio: AudioContext | null = null;

function playHarmonica() {
  try {
    const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
    const Ctor = w.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return;
    sharedAudio = sharedAudio ?? new Ctor();
    const ctx = sharedAudio;
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + 0.03;
    const melody = [261.63, 329.63, 392.0, 440.0, 523.25, 493.88, 440.0, 392.0, 349.23, 392.0, 440.0, 523.25, 659.25];
    melody.forEach((freq, i) => {
      const start = t0 + i * 0.155;
      const dur = 0.17;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.02);
      gain.gain.setValueAtTime(0.075, start + dur * 0.68);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2300, start);
      filter.Q.value = 1.1;
      const vibrato = ctx.createOscillator();
      vibrato.frequency.setValueAtTime(5.6, start);
      const vibratoGain = ctx.createGain();
      vibratoGain.gain.setValueAtTime(11, start);
      vibrato.connect(vibratoGain);
      for (const [type, detune] of [
        ['sawtooth', -6],
        ['square', 5],
      ] as const) {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        osc.detune.setValueAtTime(detune, start);
        vibratoGain.connect(osc.detune);
        osc.connect(filter);
        osc.start(start);
        osc.stop(start + dur + 0.04);
      }
      vibrato.start(start);
      vibrato.stop(start + dur + 0.04);
      filter.connect(gain);
      gain.connect(ctx.destination);
    });
  } catch {
    /* sound is a bonus, never block the scene */
  }
}

/* ------------------------------------------------------------------ */
/* Scenery helpers                                                     */
/* ------------------------------------------------------------------ */

function LongTable({ x, z, len, rotY = 0 }: { x: number; z: number; len: number; rotY?: number }) {
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[len, 0.1, 1.15]} />
        <meshStandardMaterial color="#4a2a17" roughness={0.55} metalness={0.05} />
      </mesh>
      {[-(len / 2 - 0.5), len / 2 - 0.5].map((lx) => (
        <group key={lx} position={[lx, 0, 0]}>
          <mesh position={[0, 0.39, -0.39]}>
            <boxGeometry args={[0.14, 0.78, 0.12]} />
            <meshStandardMaterial color="#35200f" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.39, 0.39]}>
            <boxGeometry args={[0.14, 0.78, 0.12]} />
            <meshStandardMaterial color="#35200f" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.69, 0]}>
            <boxGeometry args={[0.12, 0.1, 0.8]} />
            <meshStandardMaterial color="#35200f" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Chair({
  x,
  z,
  rotY = 0,
  tall = false,
  color = '#5b2f1b',
}: {
  x: number;
  z: number;
  rotY?: number;
  tall?: boolean;
  color?: string;
}) {
  const seatY = tall ? 0.78 : 0.46;
  const backH = tall ? 0.5 : 0.42;
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.04 }),
    [color],
  );
  const darkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2f1a0d', roughness: 0.8 }),
    [],
  );
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      <mesh position={[0, seatY, 0]} material={mat}>
        <boxGeometry args={[0.42, 0.06, 0.42]} />
      </mesh>
      {[
        [-0.17, -0.17],
        [0.17, -0.17],
        [-0.17, 0.17],
        [0.17, 0.17],
      ].map(([lx, lz]) => (
        <mesh key={`${lx}-${lz}`} position={[lx, seatY / 2, lz]} material={darkMat}>
          <boxGeometry args={[0.045, seatY, 0.045]} />
        </mesh>
      ))}
      {[-0.17, 0.17].map((lx) => (
        <mesh key={lx} position={[lx, seatY + backH / 2, -0.19]} material={darkMat}>
          <boxGeometry args={[0.045, backH, 0.045]} />
        </mesh>
      ))}
      <mesh position={[0, seatY + backH * 0.78, -0.19]} material={mat}>
        <boxGeometry args={[0.38, 0.14, 0.045]} />
      </mesh>
    </group>
  );
}

function Barrel({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.38, 0.42, 0.96, 14]} />
        <meshStandardMaterial color="#4b2c16" roughness={0.72} />
      </mesh>
      {[0.2, 0.76].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.415, 0.415, 0.06, 14]} />
          <meshStandardMaterial color="#2a2622" metalness={0.75} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.97, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.36, 16]} />
        <meshStandardMaterial color="#5c3a20" roughness={0.75} />
      </mesh>
    </group>
  );
}

function Bottle({ x, y, z, color }: { x: number; y: number; z: number; color: string }) {
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.3, 8]} />
        <meshStandardMaterial color={color} roughness={0.18} metalness={0.05} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.022, 0.028, 0.14, 8]} />
        <meshStandardMaterial color={color} roughness={0.18} metalness={0.05} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.035, 8]} />
        <meshStandardMaterial color="#c9a24a" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
}

function Lamp({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 1.1, 6]} />
        <meshStandardMaterial color="#14100c" />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <coneGeometry args={[0.36, 0.32, 12, 1, true]} />
        <meshStandardMaterial color="#1f3a2e" roughness={0.5} metalness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.1, 12, 10]} />
        <meshBasicMaterial color="#ffd58a" toneMapped={false} />
      </mesh>
    </group>
  );
}

function Shirt({ z, color }: { z: number; color: string }) {
  return (
    <group position={[-8.56, 5.35, z]}>
      <mesh>
        <boxGeometry args={[0.05, 0.62, 0.5]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.16, s * 0.33]} rotation-x={s * 0.42}>
          <boxGeometry args={[0.05, 0.2, 0.2]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function WindowView({ z }: { z: number }) {
  const tex = useMemo(() => canvasTexture('street', 300, 420, drawStreet), []);
  return (
    <group position={[0, 0, z]}>
      {/* glass with the street outside — slightly emissive, like daylight */}
      <mesh position={[8.57, 3.0, 0]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[2.28, 2.7]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[8.57, 4.35, 0]} rotation-y={-Math.PI / 2}>
        <circleGeometry args={[1.14, 24, 0, Math.PI]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* frame */}
      {[-1.17, 1.17].map((dz) => (
        <mesh key={dz} position={[8.5, 3.0, dz]}>
          <boxGeometry args={[0.1, 2.7, 0.1]} />
          <meshStandardMaterial color="#1c140d" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[8.5, 4.36, 0]} rotation-y={-Math.PI / 2}>
        <torusGeometry args={[1.16, 0.06, 8, 22, Math.PI]} />
        <meshStandardMaterial color="#1c140d" roughness={0.8} />
      </mesh>
      {[1.63, 4.34].map((y) => (
        <mesh key={y} position={[8.5, y, 0]}>
          <boxGeometry args={[0.1, 0.09, 2.42]} />
          <meshStandardMaterial color="#1c140d" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[8.46, 2.98, 0]}>
        <boxGeometry args={[0.06, 2.6, 0.06]} />
        <meshStandardMaterial color="#1c140d" roughness={0.8} />
      </mesh>
      <mesh position={[8.46, 3.0, 0]}>
        <boxGeometry args={[0.06, 0.07, 2.3]} />
        <meshStandardMaterial color="#1c140d" roughness={0.8} />
      </mesh>
      {/* window sill */}
      <mesh position={[8.44, 1.58, 0]}>
        <boxGeometry args={[0.3, 0.08, 2.6]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.75} />
      </mesh>
      {/* deep green curtains */}
      {[-1.05, 1.05].map((dz, i) => (
        <mesh key={dz} position={[8.36, 3.15, dz]} rotation-y={i === 0 ? 0.12 : -0.12}>
          <boxGeometry args={[0.08, 3.35, 0.5]} />
          <meshStandardMaterial color="#0f2b22" roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[8.42, 4.86, 0]}>
        <boxGeometry args={[0.08, 0.08, 2.8]} />
        <meshStandardMaterial color="#1c140d" roughness={0.8} />
      </mesh>
      {/* blue banquette under the window */}
      <mesh position={[7.98, 0.42, 0]}>
        <boxGeometry args={[0.72, 0.42, 2.35]} />
        <meshStandardMaterial color="#1e4c63" roughness={0.85} />
      </mesh>
      <mesh position={[8.34, 0.82, 0]}>
        <boxGeometry args={[0.22, 0.62, 2.35]} />
        <meshStandardMaterial color="#173d52" roughness={0.85} />
      </mesh>
      {[-0.72, 0, 0.72].map((dz) => (
        <mesh key={dz} position={[7.98, 0.66, dz]}>
          <boxGeometry args={[0.56, 0.1, 0.62]} />
          <meshStandardMaterial color="#27607c" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Pinball({ x, z }: { x: number; z: number }) {
  const tex = useMemo(() => canvasTexture('pinball', 256, 256, drawPinball), []);
  return (
    <group position={[x, 0, z]} rotation-y={0.14}>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.9, 0.72, 1.35]} />
        <meshStandardMaterial color="#2a140b" roughness={0.55} />
      </mesh>
      {/* tilted playfield */}
      <mesh position={[0, 0.8, 0.08]} rotation-x={-0.32}>
        <planeGeometry args={[0.76, 1.12]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* backbox */}
      <mesh position={[0, 1.14, -0.56]}>
        <boxGeometry args={[0.94, 0.86, 0.3]} />
        <meshStandardMaterial color="#33140a" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.16, -0.4]}>
        <planeGeometry args={[0.82, 0.7]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.62, -0.56]}>
        <boxGeometry args={[0.98, 0.08, 0.34]} />
        <meshStandardMaterial color="#17100b" roughness={0.6} />
      </mesh>
      {/* legs */}
      {[
        [-0.36, 0.42],
        [0.36, 0.42],
        [-0.36, -0.5],
        [0.36, -0.5],
      ].map(([lx, lz]) => (
        <mesh key={`${lx}-${lz}`} position={[lx, 0.09, lz]}>
          <boxGeometry args={[0.08, 0.18, 0.08]} />
          <meshStandardMaterial color="#15100c" roughness={0.7} />
        </mesh>
      ))}
      <pointLight position={[0.1, 1.5, 0.65]} color="#ff8a3c" intensity={5} distance={4.5} decay={2} />
    </group>
  );
}

function Antlers({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    <group position={[x, y, z]}>
      <mesh>
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshStandardMaterial color="#d8c7ae" roughness={0.8} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} rotation-z={s * 0.5}>
          <mesh position={[s * 0.24, 0.2, 0]} rotation-z={s * 0.5}>
            <coneGeometry args={[0.055, 0.72, 6]} />
            <meshStandardMaterial color="#d8c7ae" roughness={0.8} />
          </mesh>
          <mesh position={[s * 0.36, 0.42, 0]} rotation-z={s * 0.9}>
            <coneGeometry args={[0.04, 0.44, 6]} />
            <meshStandardMaterial color="#d8c7ae" roughness={0.8} />
          </mesh>
          <mesh position={[s * 0.13, 0.52, 0]} rotation-z={-s * 0.15}>
            <coneGeometry args={[0.035, 0.4, 6]} />
            <meshStandardMaterial color="#d8c7ae" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The boar with the garmoshka                                         */
/* ------------------------------------------------------------------ */

function Kaban({ onKaban }: { onKaban?: () => void }) {
  const kabanTex = useTexture('/kaban.webp');
  const swayRef = useRef<THREE.Group>(null);
  const labelRef = useRef<THREE.Mesh>(null);
  const labelMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const notesRef = useRef<THREE.Group>(null);
  const playRef = useRef(0);
  const labelTex = useMemo(() => canvasTexture('kaban-label', 512, 160, drawKabanLabel), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const sway = swayRef.current;
    const started = playRef.current;
    const elapsed = started > 0 ? (performance.now() - started) / 1000 : 0;
    if (started > 0 && elapsed > 2.1) playRef.current = 0;
    const playing = started > 0 && elapsed <= 2.1;
    if (sway) {
      const jump = playing ? Math.abs(Math.sin(elapsed * 9.5)) * 0.32 * Math.exp(-elapsed * 1.8) : 0;
      const dance = playing ? Math.sin(elapsed * 22) * 0.12 * Math.exp(-elapsed * 2.1) : 0;
      sway.position.y = jump;
      sway.rotation.z = Math.sin(t * 1.7) * 0.032 + dance;
    }
    const label = labelRef.current;
    if (label) {
      const visible = started > 0 && (performance.now() - started) < 3600;
      label.visible = visible;
      if (visible) {
        label.position.y = 2.78 + Math.min(0.22, elapsed * 0.22) + Math.sin(t * 3) * 0.04;
      }
    }
    if (labelMatRef.current) {
      labelMatRef.current.opacity = playing ? 1 : 0.92;
    }
    const notes = notesRef.current;
    if (notes) {
      notes.visible = playing;
      if (playing) {
        notes.children.forEach((child, i) => {
          const phase = (elapsed * 2.1 + i * 0.27) % 1;
          child.position.set(Math.sin(i * 2.1 + elapsed * 4) * 0.7, 1.5 + phase * 1.1, 0.25);
          const s = 0.9 - phase * 0.55;
          child.scale.setScalar(Math.max(0.25, s));
        });
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 9) return;
    playRef.current = performance.now();
    playHarmonica();
    onKaban?.();
  };

  const kabanMat = useMemo(() => {
    kabanTex.colorSpace = THREE.SRGBColorSpace;
    kabanTex.anisotropy = 4;
    return new THREE.MeshStandardMaterial({
      map: kabanTex,
      transparent: true,
      alphaTest: 0.06,
      roughness: 0.82,
      metalness: 0.02,
      emissive: new THREE.Color('#3a2410'),
      emissiveIntensity: 0.22,
      side: THREE.DoubleSide,
    });
  }, [kabanTex]);

  return (
    <group position={[1.55, 0, -1.25]}>
      {/* soft ground shadow */}
      <mesh position={[0, 0.025, 0.05]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.62, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <group ref={swayRef}>
        <mesh
          position={[0, 0.98, 0]}
          material={kabanMat}
          onClick={handleClick}
          onPointerOver={(e) => {
            e.stopPropagation();
            const c = document.querySelector('canvas');
            if (c) c.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            const c = document.querySelector('canvas');
            if (c) c.style.cursor = '';
          }}
        >
          <planeGeometry args={[1.48, 1.97]} />
        </mesh>
      </group>
      {/* title that pops above the boar after a click */}
      <mesh ref={labelRef} position={[0, 2.78, 0.05]} visible={false}>
        <planeGeometry args={[2.5, 0.78]} />
        <meshBasicMaterial
          ref={labelMatRef}
          map={labelTex}
          transparent
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      {/* music notes floating up */}
      <group ref={notesRef} visible={false}>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[0, 1.5, 0.25]}>
            <sphereGeometry args={[0.07, 8, 6]} />
            <meshBasicMaterial color={i % 2 ? '#ffd873' : '#ffb14a'} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The pub itself (front-open diorama, same footprint as the room)     */
/* ------------------------------------------------------------------ */

function PubShell() {
  const backTex = useMemo(() => brickTexture('back', 7, 3), []);
  const sideTex = useMemo(() => brickTexture('side', 5, 3), []);
  const floorTex = useMemo(() => canvasTexture('floor', 512, 512, drawFloor, [7, 5]), []);
  return (
    <group>
      {/* floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -1.05]}>
        <planeGeometry args={[17.2, 12.2]} />
        <meshStandardMaterial map={floorTex} roughness={0.72} metalness={0.04} />
      </mesh>
      {/* back brick wall */}
      <mesh position={[0, 3.3, -7.28]}>
        <boxGeometry args={[17.8, 6.6, 0.3]} />
        <meshStandardMaterial map={backTex} roughness={0.92} />
      </mesh>
      {/* side brick walls */}
      {[-8.75, 8.75].map((x) => (
        <mesh key={x} position={[x, 3.3, -1.05]}>
          <boxGeometry args={[0.3, 6.6, 12.6]} />
          <meshStandardMaterial map={sideTex} roughness={0.92} />
        </mesh>
      ))}
      {/* ceiling and beams */}
      <mesh position={[0, 6.72, -1.05]}>
        <boxGeometry args={[17.8, 0.22, 12.6]} />
        <meshStandardMaterial color="#1d120b" roughness={0.92} />
      </mesh>
      {[-6.2, -2.6, 1.0, 4.6].map((x) => (
        <mesh key={x} position={[x, 6.48, -1.05]}>
          <boxGeometry args={[0.28, 0.32, 12.6]} />
          <meshStandardMaterial color="#2e1a0e" roughness={0.85} />
        </mesh>
      ))}
      {/* warm strip of light along the top of the back wall */}
      <mesh position={[0, 6.18, -7.05]}>
        <planeGeometry args={[17.0, 0.42]} />
        <meshBasicMaterial color="#e6a63c" toneMapped={false} transparent opacity={0.85} />
      </mesh>
      <mesh position={[-8.55, 6.18, -1.05]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[12.0, 0.36]} />
        <meshBasicMaterial color="#c98a2e" toneMapped={false} transparent opacity={0.7} />
      </mesh>
      <mesh position={[8.55, 6.18, -1.05]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[12.0, 0.36]} />
        <meshBasicMaterial color="#c98a2e" toneMapped={false} transparent opacity={0.7} />
      </mesh>
      {/* baseboards */}
      <mesh position={[0, 0.12, -7.1]}>
        <boxGeometry args={[17.2, 0.24, 0.08]} />
        <meshStandardMaterial color="#24140b" roughness={0.8} />
      </mesh>
    </group>
  );
}

function BarCounter() {
  const signTex = useMemo(() => canvasTexture('garlic-sign', 1024, 320, drawGarlicSign), []);
  const bottles = useMemo(() => {
    const colors = ['#2f5b2a', '#6b3a16', '#8a5a1e', '#1f3a4a', '#7a1f1f', '#d9c08a', '#3f6b3a'];
    const list: Array<{ x: number; y: number; z: number; color: string }> = [];
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 13; i++) {
        list.push({
          x: -4.3 + i * 0.58 + ((row * 7 + i * 3) % 5) * 0.02,
          y: row === 0 ? 2.54 : 3.39,
          z: -6.86 + ((i + row) % 2) * 0.13,
          color: colors[(i + row * 3) % colors.length],
        });
      }
    }
    return list;
  }, []);
  return (
    <group>
      {/* counter body */}
      <mesh position={[0.3, 0.53, -5.2]}>
        <boxGeometry args={[8.6, 1.06, 0.66]} />
        <meshStandardMaterial color="#153428" roughness={0.45} metalness={0.12} />
      </mesh>
      <mesh position={[0.3, 0.08, -5.2]}>
        <boxGeometry args={[8.74, 0.16, 0.78]} />
        <meshStandardMaterial color="#0a1512" roughness={0.7} />
      </mesh>
      {/* polished top */}
      <mesh position={[0.3, 1.1, -5.2]}>
        <boxGeometry args={[8.96, 0.1, 0.92]} />
        <meshStandardMaterial color="#2a1710" roughness={0.28} metalness={0.25} />
      </mesh>
      {/* brass edge rail */}
      <mesh position={[0.3, 0.96, -4.855]}>
        <boxGeometry args={[8.6, 0.05, 0.045]} />
        <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.3} />
      </mesh>
      {/* back shelves */}
      {[2.5, 3.35].map((y) => (
        <mesh key={y} position={[-0.6, y, -6.95]}>
          <boxGeometry args={[7.6, 0.08, 0.3]} />
          <meshStandardMaterial color="#3a2414" roughness={0.7} />
        </mesh>
      ))}
      {bottles.map((b, i) => (
        <Bottle key={i} x={b.x} y={b.y} z={b.z} color={b.color} />
      ))}
      {/* beer taps */}
      {[-1.75, -1.15, -0.55, 0.05].map((x, i) => (
        <group key={x} position={[x, 1.15, -5.02]}>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.024, 0.03, 0.42, 8]} />
            <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.4, 0.1]} rotation-x={-0.5}>
            <boxGeometry args={[0.06, 0.05, 0.32]} />
            <meshStandardMaterial color={i % 2 ? '#b33a2a' : '#1d1d1d'} roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* coffee machine on the counter */}
      <mesh position={[3.2, 1.42, -5.45]}>
        <boxGeometry args={[0.78, 0.52, 0.46]} />
        <meshStandardMaterial color="#3a2416" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[3.2, 1.44, -5.21]}>
        <planeGeometry args={[0.5, 0.22]} />
        <meshBasicMaterial color="#f0c060" toneMapped={false} />
      </mesh>
      {/* glass fridge with cool light */}
      <mesh position={[6.7, 0.96, -6.55]}>
        <boxGeometry args={[1.25, 1.92, 0.62]} />
        <meshStandardMaterial color="#1c100b" roughness={0.5} />
      </mesh>
      <mesh position={[6.7, 1.06, -6.225]}>
        <boxGeometry args={[1.05, 1.6, 0.04]} />
        <meshStandardMaterial color="#24404f" emissive="#5f93b5" emissiveIntensity={0.5} roughness={0.2} />
      </mesh>
      {/* big red GARLIC KINGS letters above the shelves */}
      <mesh position={[0.7, 4.2, -7.1]}>
        <planeGeometry args={[4.6, 1.44]} />
        <meshBasicMaterial map={signTex} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      {/* antlers above the bar */}
      <Antlers x={-2.9} y={5.5} z={-6.95} />
      <Antlers x={3.9} y={5.45} z={-6.95} />
    </group>
  );
}

function LeftWall() {
  const emblemTex = useMemo(() => canvasTexture('goblin-emblem', 512, 512, drawGoblinEmblem), []);
  const posterTex = useMemo(() => canvasTexture('poster', 320, 440, drawPoster), []);
  const guinnessTex = useMemo(
    () => canvasTexture('banner-guinness', 160, 320, (c, w, h) => drawBanner(c, w, h, 'GUINNESS', '#0d1b2a', '#d8b25c')),
    [],
  );
  const flagTex = useMemo(
    () => canvasTexture('banner-1518', 160, 320, (c, w, h) => drawBanner(c, w, h, '1518', '#2a120c', '#e8c66a')),
    [],
  );
  return (
    <group>
      {/* goblin rhymes emblem on the back wall, left of the bar shelves */}
      <mesh position={[-5.95, 3.95, -7.08]}>
        <planeGeometry args={[2.45, 2.45]} />
        <meshBasicMaterial map={emblemTex} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      {/* red poster in a wooden frame */}
      <mesh position={[-8.55, 3.05, -5.65]}>
        <boxGeometry args={[0.08, 1.72, 1.24]} />
        <meshStandardMaterial color="#2e1a0d" roughness={0.7} />
      </mesh>
      <mesh position={[-8.5, 3.05, -5.65]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[1.08, 1.54]} />
        <meshBasicMaterial map={posterTex} toneMapped={false} />
      </mesh>
      {/* hanging t-shirts */}
      <Shirt z={-1.1} color="#e8d8c0" />
      <Shirt z={-0.35} color="#1b1a19" />
      <Shirt z={0.4} color="#e6a9b8" />
      <Shirt z={1.15} color="#d9b36b" />
      {/* pub banners */}
      <mesh position={[-8.56, 4.25, 2.2]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[0.8, 1.6]} />
        <meshBasicMaterial map={guinnessTex} toneMapped={false} />
      </mesh>
      <mesh position={[-8.56, 4.1, 3.35]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[0.74, 1.45]} />
        <meshBasicMaterial map={flagTex} toneMapped={false} />
      </mesh>
      <Barrel x={-7.55} z={2.55} scale={0.95} />
      {/* small round table near the left wall */}
      <mesh position={[-6.3, 0.74, -0.4]}>
        <cylinderGeometry args={[0.62, 0.62, 0.08, 18]} />
        <meshStandardMaterial color="#4a2a17" roughness={0.55} />
      </mesh>
      <mesh position={[-6.3, 0.37, -0.4]}>
        <cylinderGeometry args={[0.08, 0.12, 0.74, 10]} />
        <meshStandardMaterial color="#2b170c" roughness={0.8} />
      </mesh>
      <mesh position={[-6.3, 0.04, -0.4]}>
        <cylinderGeometry args={[0.34, 0.38, 0.08, 14]} />
        <meshStandardMaterial color="#2b170c" roughness={0.8} />
      </mesh>
      <Chair x={-6.95} z={-1.05} rotY={0.7} />
      <Chair x={-5.65} z={-1.05} rotY={-0.7} />
    </group>
  );
}

function RightWall() {
  const guinnessTex = useMemo(
    () => canvasTexture('banner-guinness', 160, 320, (c, w, h) => drawBanner(c, w, h, 'GUINNESS', '#0d1b2a', '#d8b25c')),
    [],
  );
  return (
    <group>
      <WindowView z={-3.3} />
      <WindowView z={0.55} />
      <mesh position={[8.56, 4.0, 3.5]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.8, 1.6]} />
        <meshBasicMaterial map={guinnessTex} toneMapped={false} />
      </mesh>
      <mesh position={[8.56, 3.75, 4.95]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[1.1, 1.4]} />
        <meshStandardMaterial color="#2c1a10" roughness={0.85} />
      </mesh>
      {/* little tables by the windows */}
      <LongTable x={5.55} z={-3.3} len={1.55} rotY={Math.PI / 2} />
      <Chair x={4.75} z={-3.85} rotY={1.55} />
      <Chair x={4.75} z={-2.75} rotY={1.55} />
      <Chair x={6.35} z={-4.0} rotY={-1.55} tall />
      <LongTable x={5.55} z={0.55} len={1.55} rotY={Math.PI / 2} />
      <Chair x={4.75} z={0.0} rotY={1.55} />
      <Chair x={4.75} z={1.1} rotY={1.55} />
    </group>
  );
}

function Hall() {
  return (
    <group>
      {/* long communal tables in the middle of the hall */}
      <LongTable x={-2.9} z={1.1} len={3.4} />
      <LongTable x={2.7} z={2.55} len={3.0} />
      {/* chairs around the left table */}
      <Chair x={-3.9} z={0.2} rotY={Math.PI} />
      <Chair x={-2.3} z={0.2} rotY={Math.PI} />
      <Chair x={-3.9} z={2.0} rotY={0} />
      <Chair x={-2.3} z={2.0} rotY={0} />
      {/* chairs around the right table */}
      <Chair x={1.8} z={1.65} rotY={Math.PI} />
      <Chair x={3.3} z={1.65} rotY={Math.PI} />
      <Chair x={2.6} z={3.45} rotY={0} />
      {/* bar stools */}
      <Chair x={-1.2} z={-4.25} rotY={Math.PI} tall color="#3d2415" />
      <Chair x={0.1} z={-4.25} rotY={Math.PI} tall color="#3d2415" />
      <Chair x={1.4} z={-4.25} rotY={Math.PI} tall color="#3d2415" />
      {/* pinball machine in the back right corner */}
      <Pinball x={5.35} z={-6.05} />
      {/* barrels */}
      <Barrel x={7.25} z={-4.9} scale={0.95} />
      <Barrel x={-7.9} z={-6.25} scale={1} />
      {/* candles / little lamps on the tables */}
      {[
        [-2.9, 1.1],
        [2.7, 2.55],
        [-6.3, -0.4],
        [5.55, -3.3],
        [5.55, 0.55],
      ].map(([x, z], i) => (
        <group key={i} position={[x, i === 2 ? 0.79 : 0.85, z]}>
          <mesh>
            <cylinderGeometry args={[0.045, 0.06, 0.16, 8]} />
            <meshStandardMaterial color="#e6d6b0" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <sphereGeometry args={[0.05, 8, 6]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Lighting() {
  return (
    <group>
      <ambientLight intensity={0.3} color="#ffd9b8" />
      <hemisphereLight args={['#ffd9ae', '#2a150b', 0.32]} />
      <pointLight position={[-3.6, 5.0, -1.4]} intensity={22} distance={13} decay={2} color="#ffc37a" />
      <pointLight position={[3.8, 5.0, -0.4]} intensity={18} distance={13} decay={2} color="#ffbe74" />
      <pointLight position={[0.4, 3.1, -5.0]} intensity={12} distance={8} decay={2} color="#ffaa55" />
      <pointLight position={[6.6, 3.3, -1.2]} intensity={11} distance={9} decay={2} color="#cfe2ff" />
      <pointLight position={[1.55, 2.9, -0.4]} intensity={10} distance={6} decay={2} color="#ffd28c" />
      <Lamp x={-3.6} y={5.0} z={-1.4} />
      <Lamp x={3.8} y={5.0} z={-0.4} />
      <Lamp x={0.4} y={5.1} z={-4.4} />
    </group>
  );
}

export default function GarlicBar({ onKaban }: { onKaban?: () => void }) {
  return (
    <group>
      <PubShell />
      <BarCounter />
      <LeftWall />
      <RightWall />
      <Hall />
      <Lighting />
      <Kaban onKaban={onKaban} />
    </group>
  );
}

export const GarlicBarMemo = memo(GarlicBar);
