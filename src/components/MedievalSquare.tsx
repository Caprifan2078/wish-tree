import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { glowTexture } from './TreeScene';
import PetKnight from './PetKnight';
import StaticMerge from './StaticMerge';

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

let cachedCobbleTexture: THREE.CanvasTexture | null = null;
function getCobbleTexture(): THREE.CanvasTexture {
  return (cachedCobbleTexture ??= makeCobbleTexture());
}

let cachedBarSignTexture: THREE.CanvasTexture | null = null;
function getBarSignTexture(): THREE.CanvasTexture {
  return (cachedBarSignTexture ??= makeCanvasTexture(768, 400, (ctx, w, h) => {
    const board = ctx.createLinearGradient(0, 0, 0, h);
    board.addColorStop(0, '#3a2414');
    board.addColorStop(0.5, '#24150c');
    board.addColorStop(1, '#150c06');
    ctx.fillStyle = board;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#8a6428';
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, w - 52, h - 52);
    for (const [rx, ry] of [
      [26, 26],
      [w - 26, 26],
      [26, h - 26],
      [w - 26, h - 26],
    ]) {
      ctx.fillStyle = '#c9973f';
      ctx.beginPath();
      ctx.arc(rx, ry, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    const gold = ctx.createLinearGradient(0, 40, 0, h - 40);
    gold.addColorStop(0, '#fff0b8');
    gold.addColorStop(0.45, '#e8b854');
    gold.addColorStop(1, '#a36f22');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const row = (text: string, y: number, max: number) => {
      let size = max;
      ctx.font = `800 ${size}px Georgia, "Times New Roman", serif`;
      while (ctx.measureText(text).width > w - 130 && size > 40) {
        size -= 2;
        ctx.font = `800 ${size}px Georgia, "Times New Roman", serif`;
      }
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillText(text, w / 2 + 3, y + 4);
      ctx.fillStyle = gold;
      ctx.fillText(text, w / 2, y);
    };
    row('ГОБЛИНСКИЙ', 140, 104);
    row('ПУНШЪ', 280, 150);
  }));
}

let cachedEntranceSign: THREE.CanvasTexture | null = null;
function getEntranceSignTexture(): THREE.CanvasTexture {
  return (cachedEntranceSign ??= makeCanvasTexture(384, 112, (ctx, w, h) => {
    ctx.fillStyle = '#24150c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 8;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#ffdf9a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 56px Georgia, "Times New Roman", serif';
    ctx.fillText('ВХОД', w / 2, h / 2 + 2);
  }));
}

let cachedMailTexture: THREE.CanvasTexture | null = null;
function getMailTexture(): THREE.CanvasTexture {
  return (cachedMailTexture ??= makeCanvasTexture(
    96,
    96,
    (ctx, w, h) => {
      ctx.fillStyle = '#1f252e';
      ctx.fillRect(0, 0, w, h);
      const cols = 8;
      const rows = 8;
      for (let r = -1; r <= rows; r++) {
        for (let c = -1; c <= cols; c++) {
          const x = (c + (r & 1 ? 0.5 : 0)) * (w / cols) + w / (cols * 2);
          const y = r * (h / rows) + h / (rows * 2);
          ctx.strokeStyle = '#8793a6';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(x, y, 4.2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(6,9,14,0.95)';
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.arc(x, y, 2.9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#c3cfdf';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(x, y, 4.2, Math.PI * 1.05, Math.PI * 1.6);
          ctx.stroke();
        }
      }
    },
    [9, 6],
  ));
}

function makeCobbleTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#2b3341';
      ctx.fillRect(0, 0, w, h);
      const rows = 10;
      const rh = h / rows;
      let seed = 913;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * 0.5;
        const cols = 7;
        for (let c = -1; c <= cols; c++) {
          const bw = w / cols;
          const x = (c + offset) * bw;
          const y = r * rh;
          const v = 66 + Math.floor(rnd() * 34);
          ctx.fillStyle = `rgb(${v}, ${v + 8}, ${v + 22})`;
          ctx.beginPath();
          ctx.roundRect(x + 4, y + 4, bw - 8, rh - 9, 10);
          ctx.fill();
          ctx.fillStyle = `rgba(12,18,30,${0.15 + rnd() * 0.2})`;
          ctx.beginPath();
          ctx.ellipse(x + bw * 0.4, y + rh * 0.6, bw * 0.28, rh * 0.2, rnd(), 0, Math.PI * 2);
          ctx.fill();
          if (rnd() < 0.2) {
            ctx.fillStyle = 'rgba(224,236,252,0.55)';
            ctx.beginPath();
            ctx.ellipse(x + bw * 0.55, y + rh * 0.42, bw * 0.3, rh * 0.22, rnd(), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    },
    [10, 10],
  );
}

function makeStripeTexture(a: string, b: string): THREE.CanvasTexture {
  return makeCanvasTexture(256, 64, (ctx, w, h) => {
    const count = 8;
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = i % 2 === 0 ? a : b;
      ctx.fillRect((i / count) * w, 0, w / count + 1, h);
    }
  });
}

function makeNightTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 384, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1636');
    g.addColorStop(1, '#2d4a80');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    let seed = 771;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(230,240,255,${0.4 + rnd() * 0.5})`;
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h * 0.65, 1 + rnd() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    const mg = ctx.createRadialGradient(w * 0.75, h * 0.22, 2, w * 0.75, h * 0.22, 70);
    mg.addColorStop(0, 'rgba(210,228,255,0.9)');
    mg.addColorStop(1, 'rgba(210,228,255,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e9f2ff';
    ctx.beginPath();
    ctx.arc(w * 0.75, h * 0.22, 24, 0, Math.PI * 2);
    ctx.fill();
  });
}

/* ------------------------------------------------------------------ */
/* Houses & tower                                                      */
/* ------------------------------------------------------------------ */

function gableGeometry(width: number, roofHeight: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, roofHeight);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function ChimneySmoke({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((child, i) => {
      const t = (clock.elapsedTime * 0.11 + i * 0.25) % 1;
      child.position.y = t * 1.5;
      child.position.x = Math.sin(t * 4 + i) * 0.14;
      const sc = 0.32 + t * 0.75;
      child.scale.set(sc, sc, 1);
      const mat = (child as THREE.Sprite).material as THREE.SpriteMaterial;
      mat.opacity = Math.sin(Math.PI * t) * 0.26;
    });
  });
  return (
    <group ref={group} position={position}>
      {[0, 1, 2, 3].map((i) => (
        <sprite key={i} position={[0, 0, 0]} scale={[0.4, 0.4, 1]}>
          <spriteMaterial
            map={glowTexture()}
            color="#cdd6e4"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

function LitWindow({ position, w = 0.62, h = 0.8 }: { position: [number, number, number]; w?: number; h?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.052]}>
        <boxGeometry args={[0.05, h, 0.04]} />
        <meshStandardMaterial color="#2c1a0e" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.052]}>
        <boxGeometry args={[w, 0.05, 0.04]} />
        <meshStandardMaterial color="#2c1a0e" roughness={0.7} />
      </mesh>
      {[
        [0, h / 2 + 0.04, w + 0.16, 0.1],
        [0, -h / 2 - 0.04, w + 0.16, 0.1],
        [-w / 2 - 0.04, 0, 0.1, h + 0.16],
        [w / 2 + 0.04, 0, 0.1, h + 0.16],
      ].map(([x, y, bw, bh], i) => (
        <mesh key={i} position={[x, y, 0.06]}>
          <boxGeometry args={[bw, bh, 0.09]} />
          <meshStandardMaterial color="#3a2212" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, -h / 2 - 0.1, 0.14]}>
        <boxGeometry args={[w + 0.24, 0.07, 0.2]} />
        <meshStandardMaterial color="#e7f0fb" roughness={0.9} />
      </mesh>
    </group>
  );
}

function MedievalHouse({
  position,
  rotationY = 0,
  width,
  height,
  depth = 3.2,
  plaster = '#d6bf9a',
  roof = '#552822',
  floors = 2,
  doorAction,
  doorX,
  canopy = false,
}: {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
  depth?: number;
  plaster?: string;
  roof?: string;
  floors?: number;
  doorAction?: () => void;
  doorX?: number;
  canopy?: boolean;
}) {
  const roofH = Math.min(width * 0.58, 2.8);
  const gable = useMemo(() => gableGeometry(width, roofH, 0.26), [width, roofH]);
  const roofLen = Math.sqrt((width / 2 + 0.35) ** 2 + (roofH + 0.12) ** 2);
  const angle = Math.atan2(roofH, width / 2 + 0.25);
  const floorH = (height - 0.5) / floors;
  const windowRows = Array.from({ length: floors }, (_, i) => 0.65 + i * floorH + floorH * 0.45);
  return (
    <group position={position} rotation-y={rotationY}>
      {/* plaster body */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={plaster} roughness={0.9} />
      </mesh>
      {/* gable walls front & back */}
      <mesh position={[0, height, depth / 2 - 0.13]} geometry={gable}>
        <meshStandardMaterial color={plaster} roughness={0.9} />
      </mesh>
      <mesh position={[0, height, -depth / 2 + 0.13]} geometry={gable}>
        <meshStandardMaterial color={plaster} roughness={0.9} />
      </mesh>
      {/* timber frame on facade */}
      {[-width / 2 + 0.1, -width * 0.17, width * 0.17, width / 2 - 0.1].map((x) => (
        <mesh key={x} position={[x, height / 2, depth / 2 + 0.035]}>
          <boxGeometry args={[0.16, height, 0.08]} />
          <meshStandardMaterial color="#3a2111" roughness={0.8} />
        </mesh>
      ))}
      {[0.12, height * 0.33, height * 0.66, height - 0.08].map((y) => (
        <mesh key={y} position={[0, y, depth / 2 + 0.035]}>
          <boxGeometry args={[width, 0.15, 0.08]} />
          <meshStandardMaterial color="#3a2111" roughness={0.8} />
        </mesh>
      ))}
      {floors > 1 &&
        [0, 1].map((side) => (
          <mesh
            key={side}
            position={[side === 0 ? -width * 0.34 : width * 0.34, height * 0.5, depth / 2 + 0.035]}
            rotation-z={side === 0 ? 0.55 : -0.55}
          >
            <boxGeometry args={[0.13, floorH * 0.9, 0.08]} />
            <meshStandardMaterial color="#3a2111" roughness={0.8} />
          </mesh>
        ))}
      {/* gable timber */}
      <mesh position={[0, height + roofH * 0.45, depth / 2 + 0.03]}>
        <boxGeometry args={[0.14, roofH * 0.78, 0.08]} />
        <meshStandardMaterial color="#3a2111" roughness={0.8} />
      </mesh>
      {/* windows */}
      {windowRows.map((y, fi) =>
        [-width * 0.24, width * 0.24].map((x, wi) =>
          fi === 0 && wi === ((doorX ?? width * 0.24) < 0 ? 0 : 1) ? null : (
            <LitWindow key={`${fi}-${wi}`} position={[x, y, depth / 2 + 0.05]} w={0.55} h={floorH * 0.48} />
          ),
        ),
      )}
      {height > 5.4 && <LitWindow position={[0, height + roofH * 0.36, depth / 2 + 0.06]} w={0.44} h={0.55} />}
      {/* door */}
      <group position={[doorX ?? width * 0.24, 0.7, depth / 2 + 0.06]}>
        {doorAction && (
          <sprite position={[0, 0.25, 0.14]} scale={[2.1, 2.5, 1]} raycast={() => null}>
            <spriteMaterial
              map={glowTexture()}
              color="#ffbf66"
              transparent
              opacity={0.32}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        )}
        <mesh>
          <boxGeometry args={[0.62, 1.32, 0.1]} />
          <meshStandardMaterial
            color={doorAction ? '#6a2f1c' : '#4a2a14'}
            roughness={0.7}
            emissive={doorAction ? '#3a1205' : '#000000'}
            emissiveIntensity={doorAction ? 0.45 : 0}
          />
        </mesh>
        {doorAction ? (
          <>
            {/* magical golden door frame, Christmas wreath and glowing knob */}
            {[-0.35, 0.35].map((x) => (
              <mesh key={x} position={[x, 0, 0.085]}>
                <boxGeometry args={[0.05, 1.4, 0.06]} />
                <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.28} emissive="#6b3f07" emissiveIntensity={0.35} />
              </mesh>
            ))}
            <mesh position={[0, 0.68, 0.085]}>
              <torusGeometry args={[0.33, 0.035, 8, 26, Math.PI]} />
              <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.28} emissive="#6b3f07" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[0, 0.28, 0.12]}>
              <torusGeometry args={[0.17, 0.05, 10, 26]} />
              <meshStandardMaterial color="#1d6b45" roughness={0.75} />
            </mesh>
            {[-0.05, 0.05].map((x, i) => (
              <mesh key={x} position={[x, 0.08, 0.16]} rotation-z={i === 0 ? 0.55 : -0.55} scale={[1, 0.55, 0.4]}>
                <sphereGeometry args={[0.055, 12, 10]} />
                <meshStandardMaterial color="#cf2939" roughness={0.5} />
              </mesh>
            ))}
            {[-0.13, 0, 0.13].map((x) => (
              <mesh key={x} position={[x, 0.28 + (x === 0 ? 0.16 : 0.02), 0.155]}>
                <sphereGeometry args={[0.032, 10, 8]} />
                <meshBasicMaterial color="#ffd27a" toneMapped={false} />
              </mesh>
            ))}
            <mesh position={[0.2, 0.0, 0.12]}>
              <sphereGeometry args={[0.05, 12, 10]} />
              <meshBasicMaterial color="#ffd27a" toneMapped={false} />
            </mesh>
            <pointLight position={[0, 0.75, 0.65]} color="#ffc978" intensity={5} distance={4.5} decay={2} />
          </>
        ) : (
          <>
            <mesh position={[0, 0.68, 0.02]}>
              <cylinderGeometry args={[0.31, 0.31, 0.1, 20, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#4a2a14" roughness={0.7} />
            </mesh>
            <mesh position={[0.18, 0, 0.08]}>
              <sphereGeometry args={[0.035, 8, 8]} />
              <meshStandardMaterial color="#e2b04a" metalness={0.85} roughness={0.25} />
            </mesh>
          </>
        )}
        <mesh position={[0, -0.7, 0.27]}>
          <boxGeometry args={[0.95, 0.1, 0.55]} />
          <meshStandardMaterial color="#6b3f23" roughness={0.75} />
        </mesh>
        {doorAction && (
          <mesh
            position={[0, 0.18, 0.24]}
            onClick={(e) => {
              e.stopPropagation();
              doorAction();
            }}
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
            <boxGeometry args={[0.7, 1.7, 0.06]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
        {canopy && (
          <group>
            {/* timber brackets */}
            {[-0.44, 0.44].map((x) => (
              <mesh key={x} position={[x, 0.78, 0.16]}>
                <boxGeometry args={[0.07, 0.07, 0.44]} />
                <meshStandardMaterial color="#3a2111" roughness={0.8} />
              </mesh>
            ))}
            {/* snow-topped porch roof */}
            <mesh position={[0, 0.86, 0.3]} rotation-x={0.34}>
              <boxGeometry args={[1.16, 0.07, 0.66]} />
              <meshStandardMaterial color="#5a2a22" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.905, 0.3]} rotation-x={0.34}>
              <boxGeometry args={[1.18, 0.045, 0.68]} />
              <meshStandardMaterial color="#e4eefb" roughness={0.88} />
            </mesh>
            <mesh position={[0, 0.8, 0.63]} rotation-x={0.34}>
              <boxGeometry args={[1.16, 0.09, 0.03]} />
              <meshStandardMaterial color="#3a2111" roughness={0.8} />
            </mesh>
            {/* hanging «ВХОД» board */}
            <mesh position={[0, 0.6, 0.3]}>
              <planeGeometry args={[0.74, 0.22]} />
              <meshBasicMaterial map={getEntranceSignTexture()} transparent toneMapped={false} />
            </mesh>
            {/* warm porch lanterns */}
            {[-0.55, 0.55].map((x) => (
              <group key={`lantern-${x}`} position={[x, 0.6, 0.34]}>
                <mesh>
                  <sphereGeometry args={[0.055, 10, 8]} />
                  <meshBasicMaterial color="#ffd27a" toneMapped={false} />
                </mesh>
                <mesh position={[0, 0.07, 0]}>
                  <cylinderGeometry args={[0.045, 0.06, 0.03, 8]} />
                  <meshStandardMaterial color="#1d1b18" metalness={0.7} roughness={0.45} />
                </mesh>
              </group>
            ))}
          </group>
        )}
      </group>
      {/* roof panels */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * (width / 4 + 0.04), height + roofH / 2, 0]}
            rotation-z={side === -1 ? angle : -angle}
          >
            <boxGeometry args={[roofLen, 0.18, depth + 0.8]} />
            <meshStandardMaterial color={roof} roughness={0.8} />
          </mesh>
          <mesh
            position={[side * (width / 4 + 0.04), height + roofH / 2 + 0.13, 0]}
            rotation-z={side === -1 ? angle : -angle}
          >
            <boxGeometry args={[roofLen * 0.97, 0.13, depth + 0.86]} />
            <meshStandardMaterial color="#e4eefb" roughness={0.88} />
          </mesh>
        </group>
      ))}
      {/* chimney */}
      <mesh position={[width * 0.24, height + roofH * 0.62, -depth * 0.1]}>
        <boxGeometry args={[0.46, 1.35, 0.46]} />
        <meshStandardMaterial color="#7c4534" roughness={0.9} />
      </mesh>
      <mesh position={[width * 0.24, height + roofH * 0.62 + 0.72, -depth * 0.1]}>
        <boxGeometry args={[0.56, 0.1, 0.56]} />
        <meshStandardMaterial color="#e4eefb" roughness={0.88} />
      </mesh>
      <ChimneySmoke position={[width * 0.24, height + roofH * 0.62 + 0.85, -depth * 0.1]} />
      {/* icicles */}
      {[-width * 0.38, -width * 0.12, width * 0.14, width * 0.4].map((x, i) => (
        <mesh key={i} position={[x, height - 0.14, depth / 2 + 0.42]} rotation-x={Math.PI}>
          <coneGeometry args={[0.045, 0.24 + (i % 2) * 0.12, 8]} />
          <meshBasicMaterial color="#d6e7fb" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function BarSign({ onEnter }: { onEnter?: () => void }) {
  return (
    <group position={[-7.58, 0, -7.02]} rotation-y={0.1}>
      {/* timber signboard mounted on the tavern facade */}
      <mesh position={[0, 2.42, 0.22]}>
        <boxGeometry args={[1.44, 0.77, 0.08]} />
        <meshStandardMaterial color="#24150c" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.42, 0.27]}>
        <planeGeometry args={[1.4, 0.729]} />
        <meshBasicMaterial map={getBarSignTexture()} transparent toneMapped={false} />
      </mesh>
      {/* wrought iron clamps and wall lanterns */}
      {[-0.75, 0.75].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.42, 0.16]}>
            <boxGeometry args={[0.06, 0.5, 0.06]} />
            <meshStandardMaterial color="#1d1b18" metalness={0.7} roughness={0.45} />
          </mesh>
          <mesh position={[x, 2.72, 0.22]}>
            <sphereGeometry args={[0.065, 10, 8]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 2.4, 1.0]} color="#ffbf66" intensity={6} distance={5} decay={2} />
      <sprite position={[0, 2.42, 0.32]} scale={[1.9, 1.25, 1]} raycast={() => null}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffcf7a"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      {onEnter && (
        <mesh
          position={[0, 2.42, 0.4]}
          onClick={(e) => {
            e.stopPropagation();
            onEnter();
          }}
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
          <boxGeometry args={[1.66, 0.86, 0.3]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

function TownTower() {
  // Moscow has been UTC+3 year-round since 2014, so real MSK time is UTC+3.
  const hourRef = useRef<THREE.Group>(null);
  const minuteRef = useRef<THREE.Group>(null);
  const secondRef = useRef<THREE.Group>(null);
  useFrame(() => {
    const msk = new Date(Date.now() + 3 * 3600 * 1000);
    const h = msk.getUTCHours() % 12;
    const m = msk.getUTCMinutes();
    const s = msk.getUTCSeconds() + msk.getUTCMilliseconds() / 1000;
    const secTurn = s / 60;
    const minTurn = (m + secTurn) / 60;
    const hourTurn = (h + minTurn) / 12;
    if (hourRef.current) hourRef.current.rotation.z = -hourTurn * Math.PI * 2;
    if (minuteRef.current) minuteRef.current.rotation.z = -minTurn * Math.PI * 2;
    if (secondRef.current) secondRef.current.rotation.z = -secTurn * Math.PI * 2;
  });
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
      <mesh position={[0, 4.2, 0]}>
        <boxGeometry args={[3.0, 8.4, 3.0]} />
        <meshStandardMaterial color="#c9b28c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 4.2, 1.52]}>
        <boxGeometry args={[0.26, 8.4, 0.1]} />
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
      <mesh position={[0, 8.75, 0]}>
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
      <mesh position={[0, 13.2, 0]}>
        <coneGeometry args={[2.1, 3.4, 4]} />
        <meshStandardMaterial color="#3a465c" roughness={0.7} />
      </mesh>
      <mesh position={[0, 13.3, 0]}>
        <coneGeometry args={[1.45, 2.3, 4]} />
        <meshStandardMaterial color="#dce8f7" roughness={0.85} />
      </mesh>
      <mesh position={[0, 15.1, 0]}>
        <sphereGeometry args={[0.16, 12, 10]} />
        <meshStandardMaterial color="#f0c04e" metalness={0.9} roughness={0.22} emissive="#7a4a10" emissiveIntensity={0.4} />
      </mesh>
      {/* tower banners */}
      <group position={[-0.9, 8.2, 1.63]}>
        <mesh>
          <planeGeometry args={[0.62, 1.5]} />
          <meshStandardMaterial color="#8e1c2a" roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.14, 0.02]}>
          <planeGeometry args={[0.42, 0.42]} />
          <CrestBadgeMaterial />
        </mesh>
      </group>
      <group position={[0.9, 8.2, 1.63]}>
        <mesh>
          <planeGeometry args={[0.62, 1.5]} />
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

function CrestBadgeMaterial() {
  const tex = useTexture('/clan/ornament-festive.webp');
  return (
    <meshStandardMaterial
      map={tex}
      transparent
      alphaTest={0.35}
      roughness={0.5}
      emissive="#ffffff"
      emissiveMap={tex}
      emissiveIntensity={0.3}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Banners, stalls, lanterns, king, knights                            */
/* ------------------------------------------------------------------ */

function CrestBanner({
  position,
  rotationY = 0,
  scale = 1,
  cloth = '#8e1c2a',
  crest = '/clan/ornament-festive.webp',
  wallMount = false,
}: {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  cloth?: string;
  crest?: string;
  wallMount?: boolean;
}) {
  const tex = useTexture(crest);
  const clothGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.62, 0);
    shape.lineTo(0.62, 0);
    shape.lineTo(0.62, -1.9);
    shape.lineTo(0, -1.55);
    shape.lineTo(-0.62, -1.9);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false });
    geo.translate(0, 0, -0.02);
    return geo;
  }, []);
  const crestMat = (
    <meshStandardMaterial
      map={tex}
      transparent
      alphaTest={0.35}
      roughness={0.45}
      emissive="#ffffff"
      emissiveMap={tex}
      emissiveIntensity={0.28}
    />
  );
  if (wallMount) {
    return (
      <group position={position} rotation-y={rotationY} scale={scale}>
        {/* wall brackets + rod */}
        {[-0.72, 0.72].map((x) => (
          <mesh key={x} position={[x, 0.03, 0.0]}>
            <boxGeometry args={[0.075, 0.11, 0.16]} />
            <meshStandardMaterial color="#2f2620" metalness={0.45} roughness={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 0.03, 0.04]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.035, 0.035, 1.58, 10]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* cloth hangs in front of the rod; hem bar clamps the top edge */}
        <mesh position={[0, -0.01, 0.07]} geometry={clothGeo}>
          <meshStandardMaterial color={cloth} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.02, 0.1]}>
          <boxGeometry args={[1.3, 0.07, 0.05]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* crest floats a clear margin in front of the cloth (no z-fight, no poke-through) */}
        <mesh position={[0, -0.66, 0.125]}>
          <circleGeometry args={[0.43, 36]} />
          {crestMat}
        </mesh>
      </group>
    );
  }
  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      {/* pole sits behind the cloth so it never cuts through the crest */}
      <mesh position={[0, 2.0, -0.1]}>
        <cylinderGeometry args={[0.055, 0.075, 4.0, 12]} />
        <meshStandardMaterial color="#3a2413" roughness={0.75} />
      </mesh>
      <mesh position={[0, 4.04, -0.1]}>
        <sphereGeometry args={[0.12, 14, 12]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 3.96, -0.03]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.035, 0.035, 1.6, 10]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.9, 0]} geometry={clothGeo}>
        <meshStandardMaterial color={cloth} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 3.9, 0.045]}>
        <boxGeometry args={[1.3, 0.08, 0.05]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.25, 0.045]}>
        <circleGeometry args={[0.43, 36]} />
        {crestMat}
      </mesh>
    </group>
  );
}

function MarketStall({
  position,
  rotationY = 0,
  accent = '#b8323f',
  stripeColor = '#f2e6d0',
  goods = 0,
  scale = 1,
}: {
  position: [number, number, number];
  rotationY?: number;
  accent?: string;
  stripeColor?: string;
  goods?: number;
  scale?: number;
}) {
  const stripeTex = useMemo(() => makeStripeTexture(accent, stripeColor), [accent, stripeColor]);
  const goodsColors = ['#f6c453', '#e7575d', '#8fd8ff', '#3ddc97', '#ff9ee0', '#b98cff'];
  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      {/* posts */}
      {[
        [-1.25, 0.95, 0.55],
        [1.25, 0.95, 0.55],
        [-1.25, 0.95, -0.55],
        [1.25, 0.95, -0.55],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.14, 1.9, 0.14]} />
          <meshStandardMaterial color="#4a2a15" roughness={0.75} />
        </mesh>
      ))}
      {/* counter */}
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[2.55, 0.92, 1.0]} />
        <meshStandardMaterial color="#5a3419" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.98, 0.06]}>
        <boxGeometry args={[2.7, 0.1, 1.12]} />
        <meshStandardMaterial color="#6d4223" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.45, -0.5]}>
        <boxGeometry args={[2.5, 0.9, 0.1]} />
        <meshStandardMaterial color="#4a2a15" roughness={0.75} />
      </mesh>
      {/* awning */}
      <mesh position={[0, 2.16, 0.05]} rotation-x={0.3}>
        <boxGeometry args={[2.95, 0.08, 1.8]} />
        <meshStandardMaterial map={stripeTex} roughness={0.75} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.96, 0.86]}>
        <boxGeometry args={[2.95, 0.28, 0.06]} />
        <meshStandardMaterial map={stripeTex} roughness={0.75} />
      </mesh>
      {/* goods: baubles on the shelf */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={`s-${i}`} position={[-0.95 + i * 0.235, 1.2 + (i % 2) * 0.1 + goods * 0.01, -0.38]}>
          <sphereGeometry args={[0.105 + (i % 3) * 0.018, 18, 14]} />
          <meshStandardMaterial
            color={goodsColors[(i + goods) % goodsColors.length]}
            roughness={0.2}
            metalness={0.4}
            emissive={goodsColors[(i + goods) % goodsColors.length]}
            emissiveIntensity={0.22}
          />
        </mesh>
      ))}
      {/* goods: small gifts & toys on the counter */}
      {[
        [-0.8, 0.28, 0.18],
        [-0.32, 0.24, 0.22],
        [0.2, 0.26, 0.2],
        [0.72, 0.3, 0.16],
      ].map(([x, s, z], i) => (
        <group key={`g-${i}`} position={[x, 1.03 + s / 2, z]} rotation-y={i * 0.4}>
          <mesh>
            <boxGeometry args={[s * 1.1, s, s * 1.1]} />
            <meshStandardMaterial color={goodsColors[(i + 1) % goodsColors.length]} roughness={0.55} />
          </mesh>
          <mesh>
            <boxGeometry args={[s * 0.22, s + 0.01, s * 1.12]} />
            <meshStandardMaterial color="#f6c453" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh>
            <boxGeometry args={[s * 1.12, s + 0.01, s * 0.22]} />
            <meshStandardMaterial color="#f6c453" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* hanging lantern */}
      <mesh position={[0, 1.84, 0.88]}>
        <cylinderGeometry args={[0.12, 0.16, 0.24, 10]} />
        <meshBasicMaterial color="#ffd98a" toneMapped={false} />
      </mesh>
      <sprite position={[0, 1.84, 0.95]} scale={[1.3, 1.3, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc46b"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <pointLight position={[0, 1.8, 1.1]} color="#ffcf8a" intensity={10} distance={9} decay={2} />
    </group>
  );
}

function LanternPost({ position, intensity = 11 }: { position: [number, number, number]; intensity?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.055, 0.09, 3.6, 12]} />
        <meshStandardMaterial color="#1c1c24" metalness={0.65} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.18, 0.24, 0.24, 14]} />
        <meshStandardMaterial color="#1c1c24" metalness={0.65} roughness={0.45} />
      </mesh>
      <mesh position={[0, 3.62, 0]}>
        <boxGeometry args={[0.34, 0.08, 0.34]} />
        <meshStandardMaterial color="#1c1c24" metalness={0.65} roughness={0.45} />
      </mesh>
      <mesh position={[0, 3.86, 0]}>
        <coneGeometry args={[0.3, 0.4, 4]} />
        <meshStandardMaterial color="#1c1c24" metalness={0.65} roughness={0.45} />
      </mesh>
      <mesh position={[0, 3.44, 0]}>
        <boxGeometry args={[0.28, 0.34, 0.28]} />
        <meshBasicMaterial color="#ffe3a1" toneMapped={false} />
      </mesh>
      {[
        [-0.14, 3.44, 0.14],
        [0.14, 3.44, 0.14],
        [-0.14, 3.44, -0.14],
        [0.14, 3.44, -0.14],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.035, 0.38, 0.035]} />
          <meshStandardMaterial color="#1c1c24" metalness={0.65} roughness={0.45} />
        </mesh>
      ))}
      <sprite position={[0, 3.44, 0.05]} scale={[1.9, 1.9, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc46b"
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <pointLight position={[0, 3.42, 0.25]} color="#ffc57c" intensity={intensity} distance={11} decay={2} />
    </group>
  );
}

function Limb({
  a,
  b,
  r0,
  r1,
  children,
}: {
  a: [number, number, number];
  b: [number, number, number];
  r0: number;
  r1: number;
  children: ReactNode;
}) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const pos = va.clone().add(vb).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    return { pos, quat, len };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r0, r1, len, 16]} />
      {children}
    </mesh>
  );
}

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function roundedFrameShape(
  w: number,
  h: number,
  r: number,
  iw: number,
  ih: number,
  ir: number,
): THREE.Shape {
  const s = roundedRectShape(w, h, r);
  const hole = new THREE.Path();
  const x = -iw / 2;
  const y = -ih / 2;
  hole.moveTo(x + ir, y);
  hole.lineTo(x + iw - ir, y);
  hole.quadraticCurveTo(x + iw, y, x + iw, y + ir);
  hole.lineTo(x + iw, y + ih - ir);
  hole.quadraticCurveTo(x + iw, y + ih, x + iw - ir, y + ih);
  hole.lineTo(x + ir, y + ih);
  hole.quadraticCurveTo(x, y + ih, x, y + ih - ir);
  hole.lineTo(x, y + ir);
  hole.quadraticCurveTo(x, y, x + ir, y);
  s.holes.push(hole);
  return s;
}

function extrudeRelief(shape: THREE.Shape, depth: number, bevel = 0.0026): THREE.ExtrudeGeometry {
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 10,
  });
}

/** Leaf-shaped heraldic crown point: base w wide at y=0, tip at y=h. */
function crownPointShape(w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  const b = w / 2;
  s.moveTo(-b, 0);
  s.bezierCurveTo(-b * 1.55, h * 0.32, -b * 1.0, h * 0.76, 0, h);
  s.bezierCurveTo(b * 1.0, h * 0.76, b * 1.55, h * 0.32, b, 0);
  s.closePath();
  return s;
}

/** Cross pattée: unused placeholder removed. */

const CROWN_GOLD = {
  color: '#f5c64a',
  metalness: 0.9,
  roughness: 0.22,
  emissive: '#6b3f07',
  emissiveIntensity: 0.22,
  clearcoat: 0.5,
  clearcoatRoughness: 0.25,
} as const;

/** Gilt heraldic crown: beveled band, five leaf points with pearls, three cabochon rubies. */
function CrownEmblem({
  position,
  scale = 1,
  rotationZ = 0,
}: {
  position: [number, number, number];
  scale?: number;
  rotationZ?: number;
}) {
  const parts = useMemo(() => {
    const band = extrudeRelief(roundedRectShape(0.176, 0.036, 0.008), 0.011);
    band.translate(0, 0.018, 0);
    const points: Array<[number, number, number]> = [
      [-0.068, 0.034, 0.032],
      [-0.034, 0.052, 0.052],
      [0, 0.072, 0.068],
      [0.034, 0.052, 0.052],
      [0.068, 0.034, 0.032],
    ];
    const spikes = points.map(([x, y, h]) => {
      const g = extrudeRelief(crownPointShape(0.03, h), 0.008, 0.0022);
      g.translate(x, y, 0);
      return g;
    });
    return { band, points, spikes };
  }, []);
  useEffect(
    () => () => {
      parts.band.dispose();
      parts.spikes.forEach((g) => g.dispose());
    },
    [parts],
  );
  return (
    <group position={position} scale={scale} rotation-z={rotationZ}>
      <mesh geometry={parts.band}>
        <meshPhysicalMaterial {...CROWN_GOLD} />
      </mesh>
      {parts.spikes.map((g, i) => (
        <mesh key={`spike-${i}`} geometry={g}>
          <meshPhysicalMaterial {...CROWN_GOLD} />
        </mesh>
      ))}
      {parts.points.map(([x, y, h], i) => (
        <mesh key={`pearl-${i}`} position={[x, y + h + 0.006, 0.006]}>
          <sphereGeometry args={[i === 2 ? 0.0115 : 0.0095, 14, 10]} />
          <meshPhysicalMaterial {...CROWN_GOLD} />
        </mesh>
      ))}
      {[-0.054, 0, 0.054].map((x, i) => (
        <group key={`gem-${i}`} position={[x, 0.018, 0]}>
          <mesh position={[0, 0, 0.016]} scale={[1, 1, 0.6]}>
            <sphereGeometry args={[i === 1 ? 0.013 : 0.011, 14, 10]} />
            <meshPhysicalMaterial {...CROWN_GOLD} />
          </mesh>
          <mesh position={[0, 0, 0.0195]} scale={[1, 1, 0.62]}>
            <sphereGeometry args={[i === 1 ? 0.0096 : 0.0082, 14, 10]} />
            <meshPhysicalMaterial
              color="#c01f33"
              roughness={0.18}
              metalness={0.15}
              clearcoat={0.8}
              clearcoatRoughness={0.12}
              emissive="#3a0610"
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Painted front of the tsar's tabard, faithfully after the Chivalry 2 reference: a dark
 *  double-headed eagle embroidered on the upper chest, the white square-notch neckline trim
 *  cutting across below it, and a gilt crown over two crossed sabres painted on the cloth.
 *  Canvas 720x1200 maps the plane of 0.36 x 0.60 world units at the tabard front. */
let cachedTsarChest: THREE.CanvasTexture | null = null;
function getTsarChestTexture(): THREE.CanvasTexture {
  return (cachedTsarChest ??= makeCanvasTexture(720, 1200, (ctx, w) => {
    const cx = w / 2;
    const gold = '#d9a844';
    const goldDeep = '#9c6c26';
    const goldLite = '#f1cf6f';
    const EAGLE_RIM = '#c99b42';

    // ---- double-headed eagle (absorbs cloth: dark body with gold rim, red wing hides) ----
    const feather = (len: number, wid: number, ang: number, fill: string) => {
      ctx.save();
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.45, -wid * 0.8, len, 0);
      ctx.quadraticCurveTo(len * 0.5, wid * 0.75, 0, wid * 0.3);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = EAGLE_RIM;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(len * 0.14, 0);
      ctx.quadraticCurveTo(len * 0.5, -wid * 0.18, len * 0.9, -2);
      ctx.strokeStyle = 'rgba(241,207,111,0.6)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    };
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(cx, 330);
      ctx.scale(s, 1);
      // red wing hide behind the feathers
      ctx.beginPath();
      ctx.moveTo(18, -24);
      ctx.quadraticCurveTo(150, -118, 272, -56);
      ctx.quadraticCurveTo(212, 96, 66, 122);
      ctx.closePath();
      ctx.fillStyle = '#7c2019';
      ctx.fill();
      // primaries: long outer fan
      ctx.save();
      ctx.translate(40, -18);
      const prim: Array<[number, number]> = [
        [-0.82, 232],
        [-0.64, 258],
        [-0.46, 276],
        [-0.28, 284],
        [-0.1, 278],
        [0.08, 258],
        [0.26, 228],
        [0.44, 196],
      ];
      for (let i = prim.length - 1; i >= 0; i--) {
        feather(prim[i][1], 58, prim[i][0], i % 2 ? '#33201a' : '#2a1812');
      }
      ctx.restore();
      // secondaries
      ctx.save();
      ctx.translate(42, 26);
      for (const [ang, len] of [
        [0.16, 152],
        [0.38, 158],
        [0.6, 150],
        [0.82, 132],
        [1.04, 106],
      ] as Array<[number, number]>) {
        feather(len, 50, ang, '#3a251d');
      }
      ctx.restore();
      // coverts near the shoulder
      ctx.save();
      ctx.translate(28, 68);
      for (const [ang, len] of [
        [0.35, 90],
        [0.62, 88],
        [0.9, 76],
      ] as Array<[number, number]>) {
        feather(len, 40, ang, '#2f1c15');
      }
      ctx.restore();
      // neck and head facing outward
      ctx.beginPath();
      ctx.moveTo(8, -14);
      ctx.quadraticCurveTo(44, -64, 52, -118);
      ctx.quadraticCurveTo(60, -146, 78, -150);
      ctx.quadraticCurveTo(58, -168, 34, -150);
      ctx.quadraticCurveTo(4, -116, -10, -30);
      ctx.closePath();
      ctx.fillStyle = '#2e1b14';
      ctx.fill();
      ctx.strokeStyle = EAGLE_RIM;
      ctx.lineWidth = 4;
      ctx.stroke();
      // head
      ctx.beginPath();
      ctx.arc(62, -136, 21, 0, Math.PI * 2);
      ctx.fillStyle = '#2e1b14';
      ctx.fill();
      ctx.strokeStyle = EAGLE_RIM;
      ctx.lineWidth = 4;
      ctx.stroke();
      // hooked beak
      ctx.beginPath();
      ctx.moveTo(78, -146);
      ctx.quadraticCurveTo(104, -146, 112, -122);
      ctx.quadraticCurveTo(96, -128, 78, -124);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = goldDeep;
      ctx.lineWidth = 2;
      ctx.stroke();
      // eyes and small crownlets above both heads
      ctx.beginPath();
      ctx.arc(68, -142, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = goldLite;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(38, -162);
      ctx.lineTo(44, -188);
      ctx.lineTo(54, -172);
      ctx.lineTo(64, -192);
      ctx.lineTo(72, -172);
      ctx.lineTo(84, -188);
      ctx.lineTo(86, -160);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.restore();
    }
    // body, shield-heart and tail feathers
    ctx.save();
    ctx.translate(cx, 330);
    ctx.beginPath();
    ctx.moveTo(-26, -10);
    ctx.quadraticCurveTo(-38, 70, -16, 138);
    ctx.lineTo(16, 138);
    ctx.quadraticCurveTo(38, 70, 26, -10);
    ctx.closePath();
    ctx.fillStyle = '#2e1b14';
    ctx.fill();
    ctx.strokeStyle = EAGLE_RIM;
    ctx.lineWidth = 4;
    ctx.stroke();
    // red breast shield
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(22, 14, 22, 34);
    ctx.quadraticCurveTo(20, 66, 0, 82);
    ctx.quadraticCurveTo(-20, 66, -22, 34);
    ctx.quadraticCurveTo(-22, 14, 0, 6);
    ctx.closePath();
    ctx.fillStyle = '#8c231b';
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.stroke();
    // tail fan inside the neckline notch
    for (const [ax, ay, ang, len] of [
      [-10, 130, 1.92, 90],
      [0, 134, 1.57, 104],
      [10, 130, 1.22, 90],
    ] as Array<[number, number, number, number]>) {
      ctx.save();
      ctx.translate(ax, ay);
      feather(len, 34, ang, '#2a1812');
      ctx.restore();
    }
    ctx.restore();

    // ---- white square-notch neckline trim ----
    const trim = (width: number, color: string, dy: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'miter';
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(58, 386 + dy);
      ctx.lineTo(240, 386 + dy);
      ctx.lineTo(240, 570 + dy);
      ctx.lineTo(480, 570 + dy);
      ctx.lineTo(480, 386 + dy);
      ctx.lineTo(662, 386 + dy);
      ctx.stroke();
    };
    trim(36, 'rgba(28,12,9,0.4)', 5);
    trim(33, '#d9d3c5', 0);
    trim(29, '#eae4d6', 0);
    trim(9, '#f8f3e7', 0);

    // ---- gilt crown ----
    const crownGrad = ctx.createLinearGradient(0, 790, 0, 1000);
    crownGrad.addColorStop(0, goldLite);
    crownGrad.addColorStop(0.5, '#d7a43d');
    crownGrad.addColorStop(1, '#a8772a');
    const bandY = 900;
    const point = (bx: number, topY: number, hb: number, lean: number) => {
      ctx.beginPath();
      ctx.moveTo(bx - hb, bandY);
      ctx.quadraticCurveTo(bx - hb * 0.18 + lean * 0.4, (bandY + topY) / 2, bx + lean, topY);
      ctx.quadraticCurveTo(bx + hb * 0.18 + lean * 0.4, (bandY + topY) / 2, bx + hb, bandY);
      ctx.closePath();
      ctx.fill();
    };
    ctx.fillStyle = crownGrad;
    ctx.strokeStyle = 'rgba(120,82,28,0.85)';
    ctx.lineWidth = 2.5;
    const points: Array<[number, number, number, number]> = [
      [250, 852, 16, -26],
      [296, 822, 21, -12],
      [360, 790, 26, 0],
      [424, 822, 21, 12],
      [470, 852, 16, 26],
    ];
    for (const [bx, ty, hb, ln] of points) {
      point(bx, ty, hb, ln);
      ctx.stroke();
    }
    // band
    const rr = (x: number, y: number, ww: number, hh: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + ww - r, y);
      ctx.quadraticCurveTo(x + ww, y, x + ww, y + r);
      ctx.lineTo(x + ww, y + hh - r);
      ctx.quadraticCurveTo(x + ww, y + hh, x + ww - r, y + hh);
      ctx.lineTo(x + r, y + hh);
      ctx.quadraticCurveTo(x, y + hh, x, y + hh - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };
    ctx.fillStyle = crownGrad;
    rr(250, 898, 220, 54, 9);
    ctx.fill();
    ctx.stroke();
    // curved lower rim below the band
    ctx.beginPath();
    ctx.moveTo(272, 960);
    ctx.quadraticCurveTo(360, 1012, 448, 960);
    ctx.lineTo(448, 980);
    ctx.quadraticCurveTo(360, 1032, 272, 980);
    ctx.closePath();
    ctx.fillStyle = '#c8942f';
    ctx.fill();
    ctx.stroke();

    // ---- crossed sabres ----
    const sword = (
      hx: number,
      hy: number,
      gx: number,
      gy: number,
      tx: number,
      ty: number,
      bow: number,
    ) => {
      const dx = gx - hx;
      const dy = gy - hy;
      const dl = Math.hypot(dx, dy);
      const ux = dx / dl;
      const uy = dy / dl;
      // grip
      ctx.lineCap = 'round';
      ctx.strokeStyle = goldDeep;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(gx, gy);
      ctx.stroke();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(gx, gy);
      ctx.stroke();
      // pommel
      ctx.beginPath();
      ctx.arc(hx, hy, 12, 0, Math.PI * 2);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = goldDeep;
      ctx.lineWidth = 3;
      ctx.stroke();
      // crossguard
      const px = -uy;
      const py = ux;
      ctx.strokeStyle = gold;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(gx - px * 28, gy - py * 28);
      ctx.lineTo(gx + px * 28, gy + py * 28);
      ctx.stroke();
      // curved blade tapering to the tip
      const bx = tx - gx;
      const by = ty - gy;
      const bl = Math.hypot(bx, by);
      const nx = -by / bl;
      const ny = bx / bl;
      const mx = (gx + tx) / 2 + nx * bow;
      const my = (gy + ty) / 2 + ny * bow;
      ctx.beginPath();
      ctx.moveTo(gx + nx * 9, gy + ny * 9);
      ctx.quadraticCurveTo(mx + nx * 9, my + ny * 9, tx, ty);
      ctx.quadraticCurveTo(mx - nx * 8, my - ny * 8, gx - nx * 8, gy - ny * 8);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = goldDeep;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    };
    sword(142, 972, 218, 990, 555, 1078, -16);
    sword(182, 1122, 254, 1092, 572, 962, -16);

    // ---- worn paint: let the red cloth show through the gilt and the white piping ----
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(122,36,28,0.34)';
    let seed = 1337;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 260; i++) {
      const x = 40 + rnd() * 640;
      const y = 140 + rnd() * 1000;
      ctx.beginPath();
      ctx.arc(x, y, 1 + rnd() * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }));
}

// The king's helm from the Chivalry 2 reference: a pointed hounskull bascinet with the visor
// raised. Profile (radius, height) digitised from the screenshots: narrow jaw, widest at the
// temples/brow, then a smooth convex ogive up to a sharp point at 2.152. Monotone cubic Hermite
// interpolation keeps the silhouette free of polygonal kinks.
const HELM_ZC = -0.01;
const HELM_PROFILE: Array<[number, number]> = [
  [0.186, 1.5],
  [0.192, 1.56],
  [0.199, 1.63],
  [0.205, 1.7],
  [0.2085, 1.745],
  [0.209, 1.77],
  [0.2078, 1.8],
  [0.203, 1.845],
  [0.194, 1.9],
  [0.18, 1.955],
  [0.161, 2.008],
  [0.137, 2.055],
  [0.108, 2.095],
  [0.072, 2.126],
  [0.036, 2.144],
  [0.0, 2.152],
];
function hermiteSlopes(p: Array<[number, number]>): number[] {
  const n = p.length;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][0] - p[i][0]) / (p[i + 1][1] - p[i][1]));
  const m = new Array<number>(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const h0 = p[i][1] - p[i - 1][1];
      const h1 = p[i + 1][1] - p[i][1];
      const w1 = 2 * h1 + h0;
      const w2 = h1 + 2 * h0;
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return m;
}
const HELM_SLOPES = hermiteSlopes(HELM_PROFILE);
function helmRadiusAt(y: number): number {
  const p = HELM_PROFILE;
  if (y <= p[0][1]) return p[0][0];
  if (y >= p[p.length - 1][1]) return 0;
  let i = 1;
  while (i < p.length - 1 && y > p[i][1]) i++;
  const y0 = p[i - 1][1];
  const y1 = p[i][1];
  const h = y1 - y0;
  const t = (y - y0) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * p[i - 1][0] +
    (t3 - 2 * t2 + t) * h * HELM_SLOPES[i - 1] +
    (-2 * t3 + 3 * t2) * p[i][0] +
    (t3 - t2) * h * HELM_SLOPES[i]
  );
}
// half-angle of the face opening cut out of the skull: widest at the brow, pinching in at the jaw
function faceOpenAt(y: number): number {
  const t = Math.min(1, Math.max(0, (y - 1.5) / 0.3));
  return 0.62 + 0.16 * t ** 0.85;
}

// Skull: one lathe-like shell around the head with a face cut-out below the brow and a pointed
// crown that runs just inside the raised visor.
function buildSkull(): THREE.BufferGeometry {
  const N = 72;
  const rows: Array<{ y: number; r: number; open: number }> = [];
  for (let i = 0; i <= 16; i++) {
    const y = 1.5 + ((1.8 - 1.5) * i) / 16;
    rows.push({ y, r: helmRadiusAt(y), open: faceOpenAt(y) });
  }
  for (let i = 1; i <= 32; i++) {
    const y = 1.8 + ((2.15 - 1.8) * i) / 32;
    rows.push({ y, r: Math.max(0.0004, helmRadiusAt(y) - 0.007), open: 0 });
  }
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < rows.length; i++) {
    const { y, r, open } = rows[i];
    const a0 = open;
    const a1 = Math.PI * 2 - open;
    for (let j = 0; j <= N; j++) {
      const phi = a0 + ((a1 - a0) * j) / N;
      positions.push(Math.sin(phi) * r, y, Math.cos(phi) * r + HELM_ZC);
    }
  }
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < N; j++) {
      const a = i * (N + 1) + j;
      const b = a + 1;
      const c = a + N + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Raised visor: a pointed hood lying on the front of the skull. Its lower edge is a chevron whose
// point hangs over the nose bridge, the arms climb to the temple hinges; the shell then sweeps up
// the dome to a peak just below the skull point. A sharp keel and two raised ribs per side run
// rim → peak; the panels between them hold the breathing holes.
const VISOR_HALF = 1.22;
const VISOR_APEX_Y = 2.1;
function visorRimY(u: number): number {
  return 1.806 - 0.042 * Math.max(0, 1 - Math.abs(u)) ** 1.6;
}
function visorPoint(u: number, t: number): THREE.Vector3 {
  const au = Math.abs(u);
  const yRim = visorRimY(u);
  const y = yRim + (VISOR_APEX_Y - yRim) * t;
  const phi = u * VISOR_HALF * (1 - t) ** 0.85;
  const base = helmRadiusAt(y) + 0.008;
  const tent = (c: number, w: number) => Math.max(0, 1 - Math.abs(au - c) / w);
  const fade =
    Math.min(1, Math.max(0, (t - 0.02) / 0.12)) * Math.min(1, Math.max(0, (1 - t) / 0.2));
  const bump = 0.055 * tent(0, 0.05) + 0.036 * tent(0.46, 0.05) + 0.026 * tent(0.84, 0.045);
  // the brow point juts forward-down over the nose
  const beak = 0.018 * Math.max(0, 1 - Math.abs(phi) / 0.5) ** 1.6 * (1 - t) ** 2.5;
  const r = base * (1 + bump * fade) + beak;
  return new THREE.Vector3(Math.sin(phi) * r, y, Math.cos(phi) * r + HELM_ZC);
}
function visorLifted(u: number, t: number, lift: number): THREE.Vector3 {
  const p = visorPoint(u, t);
  const radial = 1 + lift / Math.max(0.02, Math.hypot(p.x, p.z - HELM_ZC));
  return new THREE.Vector3(p.x * radial, p.y, (p.z - HELM_ZC) * radial + HELM_ZC);
}
function buildVisor() {
  const NU = 56;
  const NT = 26;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= NT; i++) {
    const t = i / NT;
    for (let j = 0; j <= NU; j++) {
      const u = -1 + (2 * j) / NU;
      const p = visorPoint(u, t);
      positions.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < NT; i++) {
    for (let j = 0; j < NU; j++) {
      const a = i * (NU + 1) + j;
      const b = a + 1;
      const c = a + NU + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const edge = (pts: THREE.Vector3[], r: number) =>
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, r, 6, false);
  // raised ribs running rim → peak along the ruled lines
  const ribs: THREE.BufferGeometry[] = [];
  for (const u0 of [-0.84, -0.46, 0, 0.46, 0.84]) {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 16; k++) {
      pts.push(visorLifted(u0, 0.02 + (0.95 * k) / 16, u0 === 0 ? 0.007 : 0.0056));
    }
    ribs.push(edge(pts, u0 === 0 ? 0.006 : Math.abs(u0) < 0.6 ? 0.0048 : 0.0044));
  }
  // rolled chevron rim from hinge to hinge and the two side edges up to the peak
  const rimPts: THREE.Vector3[] = [];
  for (let k = 0; k <= 32; k++) rimPts.push(visorLifted(-1 + (2 * k) / 32, 0, 0.005));
  ribs.push(edge(rimPts, 0.0088));
  for (const s of [1, -1]) {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 16; k++) pts.push(visorLifted(s, (0.96 * k) / 16, 0.002));
    ribs.push(edge(pts, 0.0058));
  }

  // rivets holding the brow rim
  const rivets: Array<[number, number, number]> = [-0.72, -0.36, 0, 0.36, 0.72].map((u) => {
    const p = visorLifted(u, 0.045, 0.0125);
    return [p.x, p.y, p.z] as [number, number, number];
  });

  // breathing holes: 4 rows x 5 columns per side, on both panels beside the keel
  const holes: Array<[number, number, number]> = [];
  for (const u of [0.14, 0.26, 0.38, 0.58, 0.7]) {
    for (const t of [0.26, 0.4, 0.54, 0.68]) {
      for (const s of [1, -1]) {
        const p = visorLifted(s * u, t, 0.0008);
        holes.push([p.x, p.y, p.z]);
      }
    }
  }
  return { geo, ribs, holes, rivets };
}

// Rolled steel rim framing the open face: up the left cheek, under the chin and back up the
// right cheek to the temples.
function buildFaceFrame(): THREE.TubeGeometry {
  const rimPoint = (phi: number, y: number) => {
    const r = helmRadiusAt(y) + 0.003;
    return new THREE.Vector3(Math.sin(phi) * r, y, Math.cos(phi) * r + HELM_ZC);
  };
  const pts: THREE.Vector3[] = [];
  const sideYs = [1.83, 1.8, 1.74, 1.67, 1.6, 1.555, 1.52, 1.5];
  for (const y of sideYs) pts.push(rimPoint(-Math.min(0.8, faceOpenAt(y)), y));
  for (const phi of [-0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45]) pts.push(rimPoint(phi, 1.5));
  for (const y of [...sideYs].reverse()) pts.push(rimPoint(Math.min(0.8, faceOpenAt(y)), y));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.0072, 8, false);
}

function TsarDais() {
  const STEEL = { color: '#aeb9c7', roughness: 0.3, metalness: 0.83, clearcoat: 0.4, clearcoatRoughness: 0.2 } as const;
  const STEEL_DARK = { color: '#6e7a8b', roughness: 0.4, metalness: 0.76 } as const;
  const STEEL_BRIGHT = { color: '#c7d1de', roughness: 0.24, metalness: 0.88 } as const;
  const MAIL = { color: '#59616e', roughness: 0.72, metalness: 0.45 } as const;
  const RED = { color: '#a5202d', roughness: 0.88, metalness: 0.02 } as const;
  const RED_DARK = { color: '#7d1520', roughness: 0.9, metalness: 0.02 } as const;
  const GOLD = { color: '#f0bf4e', roughness: 0.24, metalness: 0.86, emissive: '#7a4a10', emissiveIntensity: 0.3 } as const;
  const WOOD = { color: '#4a2a14', roughness: 0.72 } as const;
  const LEATHER = { color: '#4a2b15', roughness: 0.8 } as const;
  const SKIN = { color: '#dda77f', roughness: 0.6 } as const;

  const axeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.015, 0.16);
    shape.lineTo(0.25, 0.25);
    shape.quadraticCurveTo(0.37, 0.05, 0.27, -0.17);
    shape.lineTo(0.02, -0.1);
    shape.lineTo(0.015, 0.16);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 1,
    });
    geo.translate(0, 0, -0.0225);
    return geo;
  }, []);
  useEffect(() => () => axeGeo.dispose(), [axeGeo]);

  // pointed bascinet skull with the face cut-out, the raised visor and the rolled face rim
  const skullGeo = useMemo(() => buildSkull(), []);
  useEffect(() => () => skullGeo.dispose(), [skullGeo]);

  const visor = useMemo(() => buildVisor(), []);
  useEffect(
    () => () => {
      visor.geo.dispose();
      visor.ribs.forEach((g) => g.dispose());
    },
    [visor],
  );

  const faceFrameGeo = useMemo(() => buildFaceFrame(), []);
  useEffect(() => () => faceFrameGeo.dispose(), [faceFrameGeo]);

  // bevelled gold buckle frame on the belt over the tabard
  const buckleGeo = useMemo(
    () => extrudeRelief(roundedFrameShape(0.115, 0.1, 0.022, 0.07, 0.056, 0.014), 0.014, 0.0024),
    [],
  );
  useEffect(() => () => buckleGeo.dispose(), [buckleGeo]);

  const mailTex = useMemo(() => getMailTexture(), []);
  const chestTex = useMemo(() => getTsarChestTexture(), []);

  return (
    <group position={[-5.25, 0, -5.55]} rotation-y={0.2} scale={1.16}>
      {/* dais + steps + red carpet */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[2.55, 0.28, 2.05]} />
        <meshStandardMaterial color="#3b2010" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.08, 1.25]}>
        <boxGeometry args={[2.3, 0.16, 0.55]} />
        <meshStandardMaterial color="#3b2010" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.292, 0.2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.45, 1.85]} />
        <meshStandardMaterial color="#8e1c2a" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.297, 0.2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.3, 1.7]} />
        <meshStandardMaterial color="#761622" roughness={0.86} />
      </mesh>
      {[-0.72, 0.72].map((x) => (
        <mesh key={x} position={[x, 0.3, 1.36]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.09, 1.9]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}

      {/* canopy poles, crown drape and tassels */}
      {[-1.28, 1.28].map((x) => (
        <group key={x} position={[x, 0, -0.6]}>
          <mesh position={[0, 2.0, 0]}>
            <cylinderGeometry args={[0.065, 0.08, 3.85, 14]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.14, 0.18, 0.24, 14]} />
            <meshStandardMaterial {...WOOD} />
          </mesh>
          <mesh position={[0, 3.98, 0]}>
            <sphereGeometry args={[0.12, 16, 12]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.82, -0.6]}>
        <boxGeometry args={[2.75, 0.2, 0.8]} />
        <meshStandardMaterial {...RED} />
      </mesh>
      <mesh position={[0, 3.62, 0.42]} rotation-x={0.18}>
        <boxGeometry args={[2.62, 0.06, 2.08]} />
        <meshStandardMaterial color="#8e1c2a" roughness={0.82} side={THREE.DoubleSide} />
      </mesh>
      {/* scalloped canopy valance */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-1.28 + i * 0.32, 3.4, 1.42]}>
          <sphereGeometry args={[0.17, 12, 10]} />
          <meshStandardMaterial color="#9b2030" roughness={0.84} />
        </mesh>
      ))}
      {[-1.1, -0.55, 0, 0.55, 1.1].map((x, i) => (
        <mesh key={i} position={[x, 3.16, 1.47]}>
          <coneGeometry args={[0.055, 0.24, 8]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}

      {/* throne + seated tsar (reference: red tabard with golden sun, plate armour, kettle helmet, poleaxe) */}
      <group position={[0, 0.28, -0.08]}>
        {/* throne base */}
        {[-0.48, 0.48].map((x) => (
          <mesh key={x} position={[x, 0.18, 0.3]}>
            <boxGeometry args={[0.18, 0.45, 0.16]} />
            <meshStandardMaterial {...WOOD} />
          </mesh>
        ))}
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[1.18, 0.2, 0.9]} />
          <meshStandardMaterial {...WOOD} />
        </mesh>
        <mesh position={[0, 0.5, 0.01]}>
          <boxGeometry args={[1.22, 0.05, 0.94]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0.57, 0.02]}>
          <boxGeometry args={[0.9, 0.1, 0.72]} />
          <meshStandardMaterial {...RED} />
        </mesh>
        {/* tall back */}
        <mesh position={[0, 1.36, -0.46]}>
          <boxGeometry args={[1.18, 1.86, 0.18]} />
          <meshStandardMaterial {...WOOD} />
        </mesh>
        <mesh position={[0, 1.36, -0.355]}>
          <boxGeometry args={[0.86, 1.38, 0.05]} />
          <meshStandardMaterial {...RED_DARK} />
        </mesh>
        {/* gilt frame strips on back */}
        {[
          [0, 2.26, 1.22, 0.1],
          [0, 0.46, 1.22, 0.1],
          [-0.57, 1.36, 0.1, 1.86],
          [0.57, 1.36, 0.1, 1.86],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, -0.31]}>
            <boxGeometry args={[w, h, 0.07]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}
        {/* gilt crown crest above the throne */}
        <CrownEmblem position={[0, 2.5, -0.36]} scale={2.15} />
        {/* armrests */}
        {[-0.64, 0.64].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.78, 0]}>
              <boxGeometry args={[0.16, 0.72, 0.92]} />
              <meshStandardMaterial {...WOOD} />
            </mesh>
            <mesh position={[x, 1.16, 0.02]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.1, 0.1, 0.98, 18]} />
              <meshStandardMaterial {...RED} />
            </mesh>
            <mesh position={[x, 1.16, 0.51]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.075, 0.014, 8, 22]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
            <mesh position={[x, 0.58, 0.37]}>
              <sphereGeometry args={[0.052, 14, 12]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
          </group>
        ))}
        {/* red royal mantle draped behind the shoulders */}
        <mesh position={[0, 1.05, -0.3]}>
          <boxGeometry args={[0.72, 0.85, 0.05]} />
          <meshStandardMaterial {...RED_DARK} />
        </mesh>

        {/* plate thighs (seated) */}
        {[-0.19, 0.19].map((x) => (
          <group key={x}>
            <Limb a={[x, 0.78, -0.04]} b={[x + (x > 0 ? 0.02 : -0.02), 0.75, 0.45]} r0={0.14} r1={0.12}>
              <meshPhysicalMaterial {...STEEL_DARK} />
            </Limb>
            <mesh position={[x + (x > 0 ? 0.02 : -0.02), 0.75, 0.44]}>
              <sphereGeometry args={[0.125, 16, 14]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <Limb a={[x + (x > 0 ? 0.02 : -0.02), 0.72, 0.45]} b={[x + (x > 0 ? 0.02 : -0.02), 0.3, 0.5]} r0={0.11} r1={0.092}>
              <meshPhysicalMaterial {...STEEL} />
            </Limb>
            <mesh position={[x + (x > 0 ? 0.02 : -0.02), 0.24, 0.56]}>
              <boxGeometry args={[0.18, 0.13, 0.32]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh position={[x + (x > 0 ? 0.02 : -0.02), 0.78, 0.44]}>
              <sphereGeometry args={[0.14, 16, 12]} />
              <meshPhysicalMaterial color="#526074" roughness={0.42} metalness={0.75} />
            </mesh>
          </group>
        ))}
        {/* long red tattered surcoat skirt over the lap and down the shins */}
        <mesh position={[0, 0.86, 0.15]} rotation-x={0.04}>
          <boxGeometry args={[0.38, 0.07, 0.66]} />
          <meshStandardMaterial {...RED} />
        </mesh>
        <mesh position={[0, 0.56, 0.53]}>
          <boxGeometry args={[0.36, 0.72, 0.045]} />
          <meshStandardMaterial {...RED} />
        </mesh>
        <mesh position={[0.12, 0.55, 0.545]} rotation-z={0.05}>
          <boxGeometry args={[0.1, 0.72, 0.042]} />
          <meshStandardMaterial {...RED_DARK} />
        </mesh>
        {[-0.23, 0.23].map((x) => (
          <mesh key={x} position={[x, 0.54, 0.39]} rotation-y={x > 0 ? -0.32 : 0.32}>
            <boxGeometry args={[0.14, 0.68, 0.042]} />
            <meshStandardMaterial {...RED_DARK} />
          </mesh>
        ))}
        <mesh position={[0, 0.54, -0.33]}>
          <boxGeometry args={[0.38, 0.66, 0.04]} />
          <meshStandardMaterial {...RED_DARK} />
        </mesh>
        {[-0.14, -0.08, -0.025, 0.03, 0.085, 0.14].map((x, i) => (
          <mesh key={i} position={[x, 0.2 - (i % 2) * 0.02, 0.545]}>
            <boxGeometry args={[0.035, 0.14 + (i % 2) * 0.06, 0.03]} />
            <meshStandardMaterial color="#c99632" roughness={0.6} metalness={0.25} />
          </mesh>
        ))}
        {/* sword in a scabbard at the hip */}
        <group position={[-0.36, 0.98, 0.06]} rotation-z={-0.38} rotation-x={0.12}>
          <mesh position={[0, -0.32, 0]}>
            <boxGeometry args={[0.07, 0.68, 0.045]} />
            <meshStandardMaterial color="#3a2414" roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.67, 0]}>
            <sphereGeometry args={[0.045, 12, 10]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.28, 0.048, 0.06]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <cylinderGeometry args={[0.024, 0.028, 0.17, 10]} />
            <meshStandardMaterial {...LEATHER} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <sphereGeometry args={[0.048, 12, 10]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        </group>

        {/* cuirass (kept behind the tabard face so it never pokes through the cloth) */}
        <mesh position={[0, 1.23, -0.07]}>
          <cylinderGeometry args={[0.24, 0.284, 0.58, 24]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 1.42, -0.05]} scale={[1.12, 0.72, 0.86]}>
          <sphereGeometry args={[0.27, 22, 18]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 1.53, -0.04]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.155, 0.04, 10, 28]} />
          <meshPhysicalMaterial {...STEEL_DARK} />
        </mesh>
        {/* leather belt over the tabard + bevelled gold buckle */}
        <mesh position={[0, 0.94, -0.04]}>
          <cylinderGeometry args={[0.305, 0.315, 0.1, 22]} />
          <meshStandardMaterial {...LEATHER} />
        </mesh>
        <mesh position={[0, 0.94, 0.263]}>
          <boxGeometry args={[0.36, 0.095, 0.024]} />
          <meshStandardMaterial {...LEATHER} />
        </mesh>
        <mesh geometry={buckleGeo} position={[0, 0.94, 0.278]}>
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh position={[0.012, 0.94, 0.299]} rotation-z={-0.06}>
          <boxGeometry args={[0.062, 0.012, 0.012]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        {/* red tabard with gold trim, the golden crown and the silver cross at the collar */}
        <mesh position={[0, 1.22, 0.235]}>
          <boxGeometry args={[0.35, 0.64, 0.04]} />
          <meshStandardMaterial {...RED} />
        </mesh>
        {[-0.16, 0.16].map((x) => (
          <mesh key={x} position={[x, 1.22, 0.258]}>
            <boxGeometry args={[0.025, 0.64, 0.03]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}
        {/* painted tabard front (Chivalry 2 reference): embroidered double-headed eagle,
            white square-notch neckline trim, gilt crown over crossed sabres */}
        <mesh position={[0, 1.25, 0.2565]} renderOrder={1}>
          <planeGeometry args={[0.36, 0.6]} />
          <meshStandardMaterial
            map={chestTex}
            transparent
            depthWrite={false}
            roughness={0.86}
            metalness={0.06}
            emissive="#ffffff"
            emissiveIntensity={0.14}
            emissiveMap={chestTex}
          />
        </mesh>

        {/* pauldrons */}
        {[-0.36, 0.36].map((x) => (
          <group key={x}>
            <mesh position={[x, 1.48, -0.04]} scale={[1.18, 0.8, 1.08]}>
              <sphereGeometry args={[0.165, 20, 16]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={[x * 1.12, 1.36, -0.04]} scale={[1.1, 0.5, 1.05]}>
              <sphereGeometry args={[0.16, 18, 14]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh position={[x * 1.12, 1.31, -0.04]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.115, 0.022, 8, 24]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
          </group>
        ))}

        {/* left arm resting on the armrest */}
        <Limb a={[-0.35, 1.44, -0.03]} b={[-0.44, 1.18, 0.1]} r0={0.095} r1={0.082}>
          <meshPhysicalMaterial {...STEEL_DARK} />
        </Limb>
        <mesh position={[-0.44, 1.18, 0.1]}>
          <sphereGeometry args={[0.095, 14, 12]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <Limb a={[-0.44, 1.18, 0.1]} b={[-0.56, 1.27, 0.34]} r0={0.088} r1={0.075}>
          <meshPhysicalMaterial {...STEEL} />
        </Limb>
        {/* articulated gauntlet resting on top of the armrest */}
        <group position={[-0.56, 1.29, 0.36]}>
          <mesh scale={[1, 0.72, 1.15]}>
            <sphereGeometry args={[0.084, 16, 12]} />
            <meshPhysicalMaterial color="#9aa6b6" roughness={0.34} metalness={0.78} />
          </mesh>
          {[-0.046, -0.015, 0.016, 0.046].map((dx, i) => (
            <mesh key={i} position={[dx * (i === 0 || i === 3 ? 0.86 : 1), -0.035, 0.085 - Math.abs(dx) * 0.25]} rotation-x={0.62}>
              <boxGeometry args={[0.026, 0.038, 0.105]} />
              <meshPhysicalMaterial color="#aab5c3" roughness={0.32} metalness={0.8} />
            </mesh>
          ))}
          <mesh position={[0.078, -0.01, 0.015]} rotation-z={-0.55}>
            <boxGeometry args={[0.03, 0.042, 0.1]} />
            <meshPhysicalMaterial color="#aab5c3" roughness={0.32} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.045, -0.025]} rotation-x={-0.25}>
            <boxGeometry args={[0.17, 0.026, 0.16]} />
            <meshPhysicalMaterial {...STEEL} />
          </mesh>
        </group>

        {/* right arm holding the poleaxe */}
        <Limb a={[0.35, 1.44, -0.03]} b={[0.44, 1.2, 0.1]} r0={0.095} r1={0.082}>
          <meshPhysicalMaterial {...STEEL_DARK} />
        </Limb>
        <mesh position={[0.44, 1.2, 0.1]}>
          <sphereGeometry args={[0.095, 14, 12]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <Limb a={[0.44, 1.2, 0.1]} b={[0.78, 1.14, 0.48]} r0={0.088} r1={0.075}>
          <meshPhysicalMaterial {...STEEL} />
        </Limb>
        {/* armed gauntlet gripping the spear shaft */}
        <group position={[0.805, 1.13, 0.54]}>
          <mesh scale={[1, 0.85, 1.05]}>
            <sphereGeometry args={[0.082, 16, 12]} />
            <meshPhysicalMaterial color="#9aa6b6" roughness={0.34} metalness={0.78} />
          </mesh>
          {[-0.042, -0.012, 0.018, 0.048].map((dx, i) => (
            <mesh key={i} position={[dx, 0, 0.062]} rotation-y={0.35}>
              <boxGeometry args={[0.026, 0.062, 0.088]} />
              <meshPhysicalMaterial color="#aab5c3" roughness={0.32} metalness={0.8} />
            </mesh>
          ))}
          <mesh position={[-0.058, 0.015, 0.01]} rotation-z={0.55}>
            <boxGeometry args={[0.03, 0.042, 0.092]} />
            <meshPhysicalMaterial color="#aab5c3" roughness={0.32} metalness={0.8} />
          </mesh>
        </group>
        {/* long red-pronged partisan spear planted beside the throne (like the reference) */}
        <group position={[0.84, 0, 0.54]} rotation-z={0.04}>
          <mesh position={[0, 1.34, 0]}>
            <cylinderGeometry args={[0.028, 0.036, 2.68, 12]} />
            <meshStandardMaterial color="#9a6a42" roughness={0.68} />
          </mesh>
          {[0.62, 0.9, 1.94, 2.45].map((y, i) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.044, 0.044, 0.075, 14]} />
              <meshPhysicalMaterial {...(i === 3 ? GOLD : STEEL_DARK)} />
            </mesh>
          ))}
          <mesh position={[0, 1.16, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.22, 12]} />
            <meshStandardMaterial color="#7e1a22" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <coneGeometry args={[0.045, 0.18, 8]} />
            <meshPhysicalMaterial color="#8f242b" metalness={0.55} roughness={0.36} />
          </mesh>
          {/* ornate red-pronged head */}
          <mesh position={[0, 2.78, 0]}>
            <coneGeometry args={[0.055, 0.62, 8]} />
            <meshPhysicalMaterial color="#93242c" metalness={0.6} roughness={0.34} />
          </mesh>
          <mesh position={[0, 2.48, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.09, 0.022, 8, 20]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.095, 2.5, 0]} rotation-z={side * -0.52}>
              <mesh scale={[0.55, 1.0, 0.3]}>
                <octahedronGeometry args={[0.24, 0]} />
                <meshPhysicalMaterial color="#8f232b" metalness={0.58} roughness={0.35} />
              </mesh>
              <mesh position={[side * 0.035, 0.05, 0]} rotation-z={side * 0.35}>
                <coneGeometry args={[0.035, 0.22, 6]} />
                <meshPhysicalMaterial color="#a52c34" metalness={0.55} roughness={0.35} />
              </mesh>
            </group>
          ))}
          <mesh position={[0.035, 2.4, 0.03]}>
            <boxGeometry args={[0.06, 0.24, 0.025]} />
            <meshStandardMaterial {...RED} />
          </mesh>
        </group>

        {/* mail coif, weathered face, hounskull bascinet with raised visor (Chivalry 2 reference) */}
        <mesh position={[0, 1.55, -0.035]}>
          <cylinderGeometry args={[0.135, 0.19, 0.24, 24]} />
          <meshStandardMaterial
            map={mailTex}
            bumpMap={mailTex}
            bumpScale={0.018}
            color="#c5cedb"
            roughness={0.56}
            metalness={0.52}
          />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.155, 1.6, 0.0]} rotation-z={side * 0.16} scale={[0.62, 1.1, 0.82]}>
            <sphereGeometry args={[0.12, 16, 12]} />
            <meshStandardMaterial
              map={mailTex}
              bumpMap={mailTex}
              bumpScale={0.018}
              color="#c5cedb"
              roughness={0.56}
              metalness={0.52}
            />
          </mesh>
        ))}
        <mesh position={[0, 1.55, 0.0]}>
          <cylinderGeometry args={[0.075, 0.095, 0.16, 14]} />
          <meshStandardMaterial color="#c98f6c" roughness={0.65} />
        </mesh>
        {/* weathered face of the old king */}
        <mesh position={[0, 1.7, 0.035]} scale={[1, 1.1, 0.95]}>
          <sphereGeometry args={[0.155, 32, 26]} />
          <meshStandardMaterial color="#d39a76" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.615, 0.07]} scale={[0.9, 0.78, 0.82]}>
          <sphereGeometry args={[0.125, 24, 18]} />
          <meshStandardMaterial color="#cc9070" roughness={0.62} />
        </mesh>
        {[-0.092, 0.092].map((x) => (
          <mesh key={x} position={[x, 1.705, 0.115]} scale={[0.7, 0.55, 0.5]}>
            <sphereGeometry args={[0.06, 14, 12]} />
            <meshStandardMaterial color="#d8a17e" roughness={0.58} />
          </mesh>
        ))}
        <mesh position={[0, 1.775, 0.155]} scale={[1.15, 0.28, 0.55]}>
          <sphereGeometry args={[0.09, 18, 12]} />
          <meshStandardMaterial color="#d7a07a" roughness={0.58} />
        </mesh>
        {[-0.16, 0.16].map((x) => (
          <mesh key={x} position={[x, 1.695, 0.02]} scale={[0.45, 0.95, 0.75]}>
            <sphereGeometry args={[0.06, 14, 12]} />
            <meshStandardMaterial color="#cc9070" roughness={0.64} />
          </mesh>
        ))}
        {/* eyes: whites, blue-grey irises, pupils, catchlights, eyelids and bags */}
        {[-0.058, 0.058].map((x) => {
          const inward = x > 0 ? -1 : 1;
          return (
            <group key={x} position={[x, 1.735, 0.143]}>
              <mesh scale={[1.1, 0.62, 0.55]}>
                <sphereGeometry args={[0.031, 18, 14]} />
                <meshStandardMaterial color="#efe6d8" roughness={0.38} />
              </mesh>
              <mesh position={[inward * 0.003, -0.004, 0.014]}>
                <sphereGeometry args={[0.0155, 16, 14]} />
                <meshStandardMaterial color="#5b7f96" roughness={0.3} />
              </mesh>
              <mesh position={[inward * 0.003, -0.004, 0.024]}>
                <sphereGeometry args={[0.0085, 14, 12]} />
                <meshStandardMaterial color="#101418" roughness={0.2} />
              </mesh>
              <mesh position={[inward * 0.008, -0.009, 0.031]}>
                <sphereGeometry args={[0.0032, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0, 0.014, 0.014]} rotation-x={0.15} scale={[1.15, 0.3, 0.55]}>
                <sphereGeometry args={[0.032, 14, 12]} />
                <meshStandardMaterial color="#c88b69" roughness={0.6} />
              </mesh>
              <mesh position={[0, -0.026, 0.012]} scale={[1, 0.35, 0.45]}>
                <sphereGeometry args={[0.029, 12, 10]} />
                <meshStandardMaterial color="#c48766" roughness={0.66} />
              </mesh>
            </group>
          );
        })}
        {[-0.062, 0.062].map((x) => (
          <mesh key={x} position={[x, 1.778, 0.168]} rotation-z={x > 0 ? -0.24 : 0.24}>
            <boxGeometry args={[0.082, 0.026, 0.03]} />
            <meshStandardMaterial color="#5b4330" roughness={0.86} />
          </mesh>
        ))}
        {/* strong nose with bridge, tip and nostrils */}
        <mesh position={[0, 1.725, 0.175]} rotation-x={-0.12}>
          <boxGeometry args={[0.044, 0.13, 0.06]} />
          <meshStandardMaterial color="#cf9572" roughness={0.58} />
        </mesh>
        <mesh position={[0, 1.682, 0.208]} scale={[1.05, 0.9, 0.95]}>
          <sphereGeometry args={[0.036, 16, 12]} />
          <meshStandardMaterial color="#d09674" roughness={0.6} />
        </mesh>
        {[-0.03, 0.03].map((x) => (
          <mesh key={x} position={[x, 1.665, 0.188]} scale={[0.95, 0.55, 0.7]}>
            <sphereGeometry args={[0.018, 10, 8]} />
            <meshStandardMaterial color="#b97c5e" roughness={0.68} />
          </mesh>
        ))}
        {[-0.09, 0.09].map((x) => (
          <mesh key={x} position={[x, 1.692, 0.135]} scale={[0.8, 0.55, 0.3]}>
            <sphereGeometry args={[0.045, 12, 10]} />
            <meshStandardMaterial color="#c27f6b" roughness={0.72} transparent opacity={0.55} />
          </mesh>
        ))}
        {/* mouth */}
        <mesh position={[0, 1.623, 0.158]} scale={[1.35, 0.32, 0.45]}>
          <sphereGeometry args={[0.037, 14, 10]} />
          <meshStandardMaterial color="#8f4c48" roughness={0.68} />
        </mesh>
        <mesh position={[0, 1.642, 0.168]} rotation-x={0.2} scale={[1.2, 0.28, 0.4]}>
          <sphereGeometry args={[0.032, 12, 8]} />
          <meshStandardMaterial color="#b87866" roughness={0.7} />
        </mesh>
        {/* moustache, goatee and short beard with grey locks */}
        {[-0.058, 0.058].map((x) => (
          <mesh key={x} position={[x, 1.653, 0.182]} rotation-z={x > 0 ? -0.36 : 0.36} scale={[1.45, 0.44, 0.55]}>
            <sphereGeometry args={[0.047, 14, 12]} />
            <meshStandardMaterial color="#66503c" roughness={0.88} />
          </mesh>
        ))}
        {[-0.04, 0, 0.04].map((x, i) => (
          <mesh key={i} position={[x, 1.575, 0.158 - Math.abs(x) * 0.35]} rotation-z={x > 0 ? 0.2 : x < 0 ? -0.2 : 0} scale={[0.6, 1.35, 0.55]}>
            <sphereGeometry args={[0.047, 14, 12]} />
            <meshStandardMaterial color={i === 1 ? '#7b6450' : '#63503d'} roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 1.522, 0.12]} scale={[0.72, 1.15, 0.62]}>
          <sphereGeometry args={[0.062, 16, 12]} />
          <meshStandardMaterial color="#5d4735" roughness={0.9} />
        </mesh>
        {[-0.148, 0.148].map((x) => (
          <mesh key={x} position={[x, 1.69, -0.035]} scale={[0.58, 1.22, 0.82]}>
            <sphereGeometry args={[0.08, 16, 12]} />
            <meshStandardMaterial color="#544130" roughness={0.9} />
          </mesh>
        ))}
        {/* royal hounskull-bascinet (Chivalry 2 reference): pointed skull with a face cut-out,
            raised ribbed visor on temple hinges, rolled face rim and a dark linen coif inside */}
        <mesh position={[0, 1.7, 0.0]} scale={[0.186, 0.196, 0.165]}>
          <sphereGeometry args={[1, 24, 18]} />
          <meshStandardMaterial color="#211f24" roughness={0.95} />
        </mesh>
        <mesh geometry={skullGeo}>
          <meshPhysicalMaterial {...STEEL} side={THREE.DoubleSide} />
        </mesh>
        <mesh geometry={faceFrameGeo}>
          <meshPhysicalMaterial {...STEEL_BRIGHT} />
        </mesh>
        {/* raised ribbed visor: chevron brow edge dipping over the nose, sharp apex */}
        <mesh geometry={visor.geo}>
          <meshPhysicalMaterial {...STEEL_BRIGHT} side={THREE.DoubleSide} />
        </mesh>
        {visor.ribs.map((g, i) => (
          <mesh key={`visor-rib-${i}`} geometry={g}>
            <meshPhysicalMaterial {...STEEL_BRIGHT} />
          </mesh>
        ))}
        {visor.holes.map(([x, y, z], i) => (
          <mesh key={`visor-hole-${i}`} position={[x, y, z]}>
            <sphereGeometry args={[0.0038, 8, 6]} />
            <meshStandardMaterial color="#141920" roughness={0.72} metalness={0.3} />
          </mesh>
        ))}
        {visor.rivets.map(([x, y, z], i) => (
          <mesh key={`visor-rivet-${i}`} position={[x, y, z]}>
            <sphereGeometry args={[0.0046, 10, 8]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}
        {/* visor hinges on the temples: brass rosette with a steel pin */}
        {[1, -1].map((side) => {
          const phi = side * VISOR_HALF;
          const r = helmRadiusAt(visorRimY(1)) + 0.011;
          return (
            <group
              key={`visor-hinge-${side}`}
              position={[Math.sin(phi) * r, visorRimY(1), Math.cos(phi) * r + HELM_ZC]}
              rotation-y={side * VISOR_HALF - Math.PI / 2}
            >
              <mesh position={[0.004, 0, 0]} rotation-z={-Math.PI / 2}>
                <cylinderGeometry args={[0.026, 0.03, 0.016, 18]} />
                <meshPhysicalMaterial {...GOLD} />
              </mesh>
              <mesh position={[0.016, 0, 0]}>
                <sphereGeometry args={[0.013, 12, 10]} />
                <meshPhysicalMaterial {...GOLD} />
              </mesh>
              <mesh position={[0.027, 0, 0]} rotation-z={-Math.PI / 2}>
                <cylinderGeometry args={[0.006, 0.006, 0.012, 8]} />
                <meshPhysicalMaterial {...STEEL_DARK} />
              </mesh>
            </group>
          );
        })}
        {/* mail collar closing the opening under the beard */}
        <mesh position={[0, 1.4, -0.008]}>
          <cylinderGeometry args={[0.197, 0.224, 0.1, 18, 1, true, -0.52, 1.04]} />
          <meshStandardMaterial
            map={mailTex}
            bumpMap={mailTex}
            bumpScale={0.012}
            roughness={0.5}
            metalness={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* steel chin plate (bevor) closing the jaw under the beard, with brass rivets */}
        <mesh position={[0, 1.51, -0.006]}>
          <cylinderGeometry args={[0.204, 0.226, 0.095, 28, 1, true, -1.25, 2.5]} />
          <meshPhysicalMaterial {...STEEL} side={THREE.DoubleSide} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const a = -0.95 + i * 0.38;
          return (
            <mesh key={`bevor-rivet-${i}`} position={[Math.sin(a) * 0.215, 1.532, Math.cos(a) * 0.215 - 0.006]}>
              <sphereGeometry args={[0.0105, 8, 6]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
          );
        })}
        {/* riveted steel gorget over the mail: two overlapping plates with brass rivets */}
        <mesh position={[0, 1.46, -0.008]}>
          <cylinderGeometry args={[0.226, 0.244, 0.06, 32, 1, true]} />
          <meshPhysicalMaterial {...STEEL} side={THREE.DoubleSide} />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => {
          const a = -1.1 + i * (2.2 / 6);
          return (
            <mesh key={`gorget-rivet-a-${i}`} position={[Math.sin(a) * 0.236, 1.462, Math.cos(a) * 0.236 - 0.008]}>
              <sphereGeometry args={[0.0105, 8, 6]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
          );
        })}
        <mesh position={[0, 1.4, -0.008]}>
          <cylinderGeometry args={[0.245, 0.265, 0.06, 32, 1, true]} />
          <meshPhysicalMaterial {...STEEL} side={THREE.DoubleSide} />
        </mesh>
        {Array.from({ length: 5 }, (_, i) => {
          const a = -0.85 + i * 0.425;
          return (
            <mesh key={`gorget-rivet-b-${i}`} position={[Math.sin(a) * 0.256, 1.402, Math.cos(a) * 0.256 - 0.008]}>
              <sphereGeometry args={[0.01, 8, 6]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
          );
        })}
      </group>

      <pointLight position={[0, 2.4, 1.4]} color="#ffcf8a" intensity={14} distance={9} decay={2} />
    </group>
  );
}

function ShieldFace({ crest, radius = 0.27 }: { crest: string; radius?: number }) {
  const tex = useTexture(crest);
  return (
    <mesh position={[0, 0, 0.041]}>
      <circleGeometry args={[radius, 36]} />
      <meshStandardMaterial
        map={tex}
        transparent
        alphaTest={0.35}
        roughness={0.42}
        metalness={0.12}
        emissive="#ffffff"
        emissiveMap={tex}
        emissiveIntensity={0.24}
      />
    </mesh>
  );
}

/* Shared circular patrol: all knights loop endlessly around the tree in one column.
   Evenly spaced phases keep them apart and the radius clears the dais, gifts, Tsar,
   stalls, lanterns, barrels and banners, so nobody clips through an object. */
const PATROL_RADIUS = 5.25;
const PATROL_OMEGA = 0.14;
type KnightWeapon = 'poleaxe' | 'sword' | 'mace' | 'halberd';

/** Midpoint, Euler and length of a Y-axis cylinder stretched from a to b. */
function limbLink(a: [number, number, number], b: [number, number, number]) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const euler = new THREE.Euler().setFromQuaternion(quat);
  return {
    pos: [mid.x, mid.y, mid.z] as [number, number, number],
    rot: [euler.x, euler.y, euler.z] as [number, number, number],
    len,
  };
}

function Knight({
  phase,
  weapon,
  cloth,
  accent,
  plume,
  crest = '/clan/ornament-crest.webp',
  scale = 1.22,
}: {
  phase: number;
  weapon: KnightWeapon;
  cloth: string;
  accent: string;
  plume?: string;
  crest?: string;
  scale?: number;
}) {
  const group = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);

  const axeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.015, 0.15);
    shape.lineTo(0.24, 0.24);
    shape.quadraticCurveTo(0.35, 0.05, 0.26, -0.16);
    shape.lineTo(0.02, -0.09);
    shape.lineTo(0.015, 0.15);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 1,
    });
    geo.translate(0, 0, -0.02);
    return geo;
  }, []);
  useEffect(() => () => axeGeo.dispose(), [axeGeo]);

  useFrame(({ clock }) => {
    const theta = clock.elapsedTime * PATROL_OMEGA + phase;
    const x = Math.cos(theta) * PATROL_RADIUS;
    const z = Math.sin(theta) * PATROL_RADIUS;
    const tx = -Math.sin(theta);
    const tz = Math.cos(theta);
    const stride = clock.elapsedTime * 4.4 + phase * 2.3;
    if (group.current) {
      group.current.position.set(x, 0.03 + Math.abs(Math.sin(stride)) * 0.04, z);
      group.current.rotation.y = Math.atan2(tx, tz);
    }
    const swing = Math.sin(stride) * 0.52;
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
    if (torso.current) torso.current.rotation.z = Math.sin(stride) * 0.02;
    if (armL.current) armL.current.rotation.x = Math.sin(stride + 0.6) * 0.14;
  });

  const STEEL = { color: '#aab5c3', roughness: 0.33, metalness: 0.8, clearcoat: 0.3, clearcoatRoughness: 0.24 } as const;
  const STEEL_DARK = { color: '#6b7686', roughness: 0.44, metalness: 0.72 } as const;
  const STEEL_BRIGHT = { color: '#c8d2df', roughness: 0.24, metalness: 0.88 } as const;
  const MAIL = { color: '#59616e', roughness: 0.72, metalness: 0.45 } as const;
  const CLOTH = { color: cloth, roughness: 0.86, metalness: 0.03 } as const;
  const CLOTH_DARK = { color: accent, roughness: 0.8, metalness: 0.05 } as const;
  const TRIM = { color: accent, roughness: 0.32, metalness: 0.7 } as const;
  const LEATHER = { color: '#4a2b15', roughness: 0.8 } as const;
  const SKIN = { color: '#dca67e', roughness: 0.62 } as const;
  const PLUME = { color: plume ?? accent, roughness: 0.72, metalness: 0.02 } as const;

  const isPolearm = weapon === 'poleaxe' || weapon === 'halberd';

  // Right gauntlet closes on the actual shaft of whichever weapon is equipped.
  const grip: [number, number, number] = isPolearm ? [0.571, 1.02, 0.36] : weapon === 'mace' ? [0.5, 1.0, 0.36] : [0.5, 1.02, 0.36];
  const weaponRx = isPolearm ? 0 : weapon === 'mace' ? -0.1 : -0.12;
  const weaponRz = isPolearm ? -0.07 : weapon === 'mace' ? -0.34 : -0.24;
  const armRShoulder: [number, number, number] = [0.36, 1.18, 0.02];
  const armRElbow: [number, number, number] = [0.47, 0.9, 0.1];
  const toGrip = new THREE.Vector3(...armRElbow).sub(new THREE.Vector3(...grip)).normalize();
  const armRWrist: [number, number, number] = [
    grip[0] + toGrip.x * 0.09,
    grip[1] + toGrip.y * 0.09,
    grip[2] + toGrip.z * 0.09,
  ];
  const upperR = limbLink(armRShoulder, armRElbow);
  const foreR = limbLink(armRElbow, armRWrist);
  const cuffR = limbLink(armRWrist, grip);
  // Left arm hangs free, relative to its shoulder pivot so it can swing in useFrame.
  const elbowLRel: [number, number, number] = [-0.1, -0.22, 0.04];
  const wristLRel: [number, number, number] = [-0.05, -0.44, 0.1];
  const handLRel: [number, number, number] = [-0.04, -0.53, 0.13];
  const upperL = limbLink([0, 0, 0], elbowLRel);
  const foreL = limbLink(elbowLRel, wristLRel);
  const cuffL = limbLink(wristLRel, handLRel);

  return (
    <group ref={group} scale={scale} userData={{ noMerge: true }}>
      {/* plate legs */}
      {[
        { ref: legL, x: -0.14 },
        { ref: legR, x: 0.14 },
      ].map(({ ref, x }, i) => (
        <group key={i} ref={ref} position={[x, 0.74, 0]}>
          <StaticMerge>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.1, 0.085, 0.38, 14]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh position={[0, -0.38, 0.035]}>
              <sphereGeometry args={[0.105, 14, 12]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={[0, -0.57, 0]}>
              <cylinderGeometry args={[0.085, 0.072, 0.36, 14]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={[0, -0.75, 0.07]}>
              <boxGeometry args={[0.16, 0.12, 0.3]} />
              <meshPhysicalMaterial color="#8f9aa9" roughness={0.38} metalness={0.78} />
            </mesh>
          </StaticMerge>
        </group>
      ))}

      <group ref={torso}>
        <StaticMerge>
        {/* cuirass */}
        <mesh position={[0, 1.03, 0]}>
          <cylinderGeometry args={[0.245, 0.285, 0.56, 20]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 1.2, 0.01]} scale={[1.08, 0.72, 0.9]}>
          <sphereGeometry args={[0.26, 20, 16]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 1.3, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.15, 0.035, 10, 24]} />
          <meshPhysicalMaterial {...STEEL_DARK} />
        </mesh>
        {/* leather belt and buckle */}
        <mesh position={[0, 0.76, 0]}>
          <cylinderGeometry args={[0.295, 0.3, 0.095, 20]} />
          <meshStandardMaterial {...LEATHER} />
        </mesh>
        <mesh position={[0, 0.76, 0.295]}>
          <boxGeometry args={[0.1, 0.1, 0.04]} />
          <meshPhysicalMaterial {...TRIM} />
        </mesh>
        {/* tattered cloth skirt */}
        <mesh position={[0, 0.48, 0.24]}>
          <boxGeometry args={[0.3, 0.6, 0.035]} />
          <meshStandardMaterial {...CLOTH} />
        </mesh>
        <mesh position={[-0.21, 0.55, 0.11]} rotation-y={0.65}>
          <boxGeometry args={[0.17, 0.46, 0.03]} />
          <meshStandardMaterial {...CLOTH_DARK} />
        </mesh>
        <mesh position={[0.21, 0.55, 0.11]} rotation-y={-0.65}>
          <boxGeometry args={[0.17, 0.46, 0.03]} />
          <meshStandardMaterial {...CLOTH_DARK} />
        </mesh>
        <mesh position={[0, 0.48, -0.24]}>
          <boxGeometry args={[0.32, 0.58, 0.035]} />
          <meshStandardMaterial {...CLOTH_DARK} />
        </mesh>
        {[-0.16, -0.08, 0, 0.08, 0.16].map((x, i) => (
          <mesh key={i} position={[x, 0.15 - (i % 2) * 0.025, 0.24]}>
            <boxGeometry args={[0.045, 0.16 + (i % 2) * 0.06, 0.03]} />
            <meshStandardMaterial color={accent} roughness={0.6} metalness={0.25} />
          </mesh>
        ))}
        {/* tabard */}
        <mesh position={[0, 1.03, 0.235]}>
          <boxGeometry args={[0.34, 0.58, 0.045]} />
          <meshStandardMaterial {...CLOTH} />
        </mesh>
        {[-0.155, 0.155].map((x) => (
          <mesh key={x} position={[x, 1.03, 0.26]}>
            <boxGeometry args={[0.024, 0.58, 0.03]} />
            <meshPhysicalMaterial {...TRIM} />
          </mesh>
        ))}
        {/* tsar's golden crown coat of arms on the chest */}
        <CrownEmblem position={[0, 1.07, 0.265]} scale={0.6} />

        {/* pauldrons */}
        {[-0.34, 0.34].map((x) => (
          <group key={x}>
            <mesh position={[x, 1.23, 0]} scale={[1.15, 0.78, 1.05]}>
              <sphereGeometry args={[0.155, 18, 14]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={[x * 1.12, 1.12, 0]} scale={[1.1, 0.5, 1.05]}>
              <sphereGeometry args={[0.155, 16, 12]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
          </group>
        ))}

        {/* left arm (free hand): sleeve → couter → vambrace → flared gauntlet */}
        <group ref={armL} position={[-0.36, 1.18, 0.02]} userData={{ noMerge: true }}>
          <StaticMerge>
            <mesh position={upperL.pos} rotation={upperL.rot}>
              <cylinderGeometry args={[0.072, 0.066, upperL.len + 0.04, 12]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh position={elbowLRel}>
              <sphereGeometry args={[0.082, 14, 12]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={foreL.pos} rotation={foreL.rot}>
              <cylinderGeometry args={[0.068, 0.062, foreL.len, 12]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={cuffL.pos} rotation={cuffL.rot}>
              <cylinderGeometry args={[0.062, 0.088, cuffL.len, 12]} />
              <meshPhysicalMaterial color="#7c8797" roughness={0.4} metalness={0.72} />
            </mesh>
            <mesh position={handLRel} rotation={cuffL.rot}>
              <cylinderGeometry args={[0.086, 0.078, 0.12, 12]} />
              <meshPhysicalMaterial color="#7c8797" roughness={0.4} metalness={0.72} />
            </mesh>
            <mesh position={[handLRel[0], handLRel[1] - 0.055, handLRel[2] + 0.005]} rotation={cuffL.rot}>
              <boxGeometry args={[0.14, 0.055, 0.1]} />
              <meshPhysicalMaterial color="#6c7787" roughness={0.42} metalness={0.7} />
            </mesh>
          </StaticMerge>
        </group>

        {/* right arm: shoulder → couter → vambrace → gauntlet locked on the weapon shaft */}
        <mesh position={upperR.pos} rotation={upperR.rot}>
          <cylinderGeometry args={[0.072, 0.066, upperR.len + 0.04, 12]} />
          <meshPhysicalMaterial {...STEEL_DARK} />
        </mesh>
        <mesh position={armRElbow}>
          <sphereGeometry args={[0.09, 16, 12]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={foreR.pos} rotation={foreR.rot}>
          <cylinderGeometry args={[0.068, 0.06, foreR.len, 12]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={cuffR.pos} rotation={cuffR.rot}>
          <cylinderGeometry args={[0.06, 0.086, cuffR.len, 12]} />
          <meshPhysicalMaterial color="#7c8797" roughness={0.4} metalness={0.72} />
        </mesh>
        <group position={grip} rotation={[weaponRx, 0, weaponRz]}>
          <mesh>
            <cylinderGeometry args={[0.088, 0.092, 0.16, 14]} />
            <meshPhysicalMaterial color="#7c8797" roughness={0.38} metalness={0.74} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.075, 0.03, 10, 18]} />
            <meshPhysicalMaterial color="#6c7787" roughness={0.42} metalness={0.7} />
          </mesh>
          <mesh position={[-0.07, 0.045, 0.04]} rotation={[0.5, 0, 0.5]}>
            <capsuleGeometry args={[0.028, 0.07, 4, 8]} />
            <meshPhysicalMaterial color="#7c8797" roughness={0.4} metalness={0.72} />
          </mesh>
        </group>

        {/* weapon */}
        {isPolearm && (
          <group position={[0.5, 0, 0.36]} rotation-z={-0.07}>
            <mesh position={[0, 1.22, 0]}>
              <cylinderGeometry args={[0.027, 0.032, 2.36, 12]} />
              <meshStandardMaterial color="#a87b4b" roughness={0.72} />
            </mesh>
            {[0.68, 0.92, 1.82].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <cylinderGeometry args={[0.037, 0.037, 0.06, 12]} />
                <meshPhysicalMaterial {...STEEL_DARK} />
              </mesh>
            ))}
            <mesh position={[0, 0.03, 0]}>
              <coneGeometry args={[0.036, 0.14, 8]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh
              position={[0, 2.12, 0]}
              rotation-y={weapon === 'halberd' ? Math.PI : 0}
              geometry={axeGeo}
            >
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={[0, 2.14, 0]}>
              <coneGeometry args={[0.055, 0.36, 8]} />
              <meshPhysicalMaterial {...STEEL_BRIGHT} />
            </mesh>
            <mesh position={[-0.12, 2.08, 0]} rotation-z={Math.PI / 2}>
              <coneGeometry args={[0.04, 0.2, 8]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh position={[0.06, 2.27, 0.02]}>
              <boxGeometry args={[0.06, 0.22, 0.025]} />
              <meshStandardMaterial color={accent} roughness={0.8} />
            </mesh>
          </group>
        )}

        {weapon === 'sword' && (
          <group position={[0.5, 1.02, 0.36]} rotation-z={-0.24} rotation-x={-0.12}>
            <mesh position={[0, 0.7, 0]}>
              <boxGeometry args={[0.085, 1.14, 0.03]} />
              <meshPhysicalMaterial {...STEEL_BRIGHT} />
            </mesh>
            <mesh position={[0, 0.11, 0]} rotation-y={Math.PI / 4}>
              <boxGeometry args={[0.075, 1.18, 0.034]} />
              <meshPhysicalMaterial {...STEEL_BRIGHT} />
            </mesh>
            <mesh position={[0, 1.31, 0]} rotation-y={Math.PI / 4}>
              <coneGeometry args={[0.062, 0.2, 4]} />
              <meshPhysicalMaterial {...STEEL_BRIGHT} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[0.35, 0.055, 0.075]} />
              <meshPhysicalMaterial {...TRIM} />
            </mesh>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.034, 0.038, 0.25, 10]} />
              <meshStandardMaterial {...LEATHER} />
            </mesh>
            <mesh position={[0, -0.21, 0]}>
              <sphereGeometry args={[0.062, 12, 10]} />
              <meshPhysicalMaterial {...TRIM} />
            </mesh>
          </group>
        )}

        {weapon === 'mace' && (
          <group position={[0.5, 1.0, 0.36]} rotation-z={-0.34} rotation-x={-0.1}>
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.036, 0.042, 1.0, 12]} />
              <meshStandardMaterial color="#5a3a22" roughness={0.7} />
            </mesh>
            {[0.08, 0.9].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.07, 12]} />
                <meshPhysicalMaterial {...TRIM} />
              </mesh>
            ))}
            <mesh position={[0, -0.12, 0]}>
              <sphereGeometry args={[0.065, 12, 10]} />
              <meshPhysicalMaterial {...TRIM} />
            </mesh>
            {/* heavy flanged mace head */}
            <group position={[0, 1.05, 0]}>
              <mesh>
                <sphereGeometry args={[0.15, 20, 16]} />
                <meshPhysicalMaterial color="#4f5866" roughness={0.36} metalness={0.82} />
              </mesh>
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return (
                  <mesh key={i} position={[Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17]} rotation-y={-a}>
                    <boxGeometry args={[0.11, 0.36, 0.055]} />
                    <meshPhysicalMaterial color="#5c6675" roughness={0.34} metalness={0.84} />
                  </mesh>
                );
              })}
              <mesh position={[0, 0.23, 0]}>
                <coneGeometry args={[0.075, 0.24, 8]} />
                <meshPhysicalMaterial {...STEEL_BRIGHT} />
              </mesh>
              <mesh position={[0, -0.2, 0]}>
                <sphereGeometry args={[0.075, 12, 10]} />
                <meshPhysicalMaterial {...TRIM} />
              </mesh>
            </group>
          </group>
        )}

        {/* head */}
        <mesh position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.12, 0.15, 0.18, 16]} />
          <meshStandardMaterial {...MAIL} />
        </mesh>
        <mesh position={[0, 1.54, 0.025]}>
          <sphereGeometry args={[0.148, 24, 20]} />
          <meshStandardMaterial {...SKIN} />
        </mesh>
        {[-0.055, 0.055].map((x) => (
          <mesh key={x} position={[x, 1.57, 0.155]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial color="#1b1714" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 1.52, 0.17]}>
          <sphereGeometry args={[0.024, 10, 8]} />
          <meshStandardMaterial color="#c98c68" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.47, 0.14]}>
          <boxGeometry args={[0.11, 0.035, 0.04]} />
          <meshStandardMaterial color="#4b2c19" roughness={0.8} />
        </mesh>
        {/* kettle helmet + coloured plume */}
        <mesh position={[0, 1.665, 0.015]}>
          <cylinderGeometry args={[0.275, 0.29, 0.035, 32]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 1.7, 0.015]} scale={[1, 0.82, 1]}>
          <sphereGeometry args={[0.17, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 1.84, -0.02]} rotation-x={-0.35} scale={[0.55, 1.0, 0.75]}>
          <coneGeometry args={[0.085, 0.34, 10]} />
          <meshStandardMaterial {...PLUME} />
        </mesh>
        </StaticMerge>
      </group>
    </group>
  );
}

function NightSky() {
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

function LightGarlands() {
  const swags = useMemo(
    () => [
      [
        new THREE.Vector3(-9.2, 7.4, -5.2),
        new THREE.Vector3(-4.6, 6.4, -4.6),
        new THREE.Vector3(0, 6.1, -4.4),
        new THREE.Vector3(4.6, 6.4, -4.6),
        new THREE.Vector3(9.2, 7.4, -5.2),
      ],
      [
        new THREE.Vector3(-8.8, 5.2, -3.4),
        new THREE.Vector3(-4.4, 4.6, -3.2),
        new THREE.Vector3(0, 4.4, -3.4),
        new THREE.Vector3(4.4, 4.6, -3.2),
        new THREE.Vector3(8.8, 5.2, -3.4),
      ],
    ],
    [],
  );
  const colors = ['#ffd27a', '#ff8b8b', '#8fe4ff', '#b6ff9e', '#ff9ee0'];
  return (
    <group>
      {swags.map((points, si) => {
        const curve = new THREE.CatmullRomCurve3(points);
        const bulbCount = 22;
        return (
          <group key={si}>
            <mesh>
              <tubeGeometry args={[curve, 48, 0.03, 6, false]} />
              <meshStandardMaterial color="#2b1c12" roughness={0.8} />
            </mesh>
            {Array.from({ length: bulbCount }, (_, i) => {
              const t = (i + 0.5) / bulbCount;
              const p = curve.getPoint(t);
              const color = colors[(i + si * 2) % colors.length];
              return (
                <group key={i}>
                  <mesh position={[p.x, p.y - 0.13, p.z]}>
                    <sphereGeometry args={[0.075, 10, 8]} />
                    <meshBasicMaterial color={color} toneMapped={false} />
                  </mesh>
                  <sprite position={[p.x, p.y - 0.13, p.z + 0.02]} scale={[0.55, 0.55, 1]}>
                    <spriteMaterial
                      map={glowTexture()}
                      color={color}
                      transparent
                      opacity={0.55}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                      toneMapped={false}
                    />
                  </sprite>
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

function SquareGround() {
  const cobble = useMemo(getCobbleTexture, []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -2]}>
        <planeGeometry args={[46, 42]} />
        <meshStandardMaterial map={cobble} roughness={0.86} metalness={0.04} />
      </mesh>
      {/* organic snow patches (clusters of uneven drifts, not perfect ovals) */}
      {[
        // left lamp snow patch (lamp stands at its center)
        [-7.8, -0.2, 2.6, 2.2, 0.85],
        [-8.8, -0.22, 2.05, 1.25, 0.55],
        [-6.85, -0.22, 3.15, 1.3, 0.5],
        [-7.15, -0.21, 1.85, 0.95, 0.42],
        [-7.3, -0.23, 3.6, 0.7, 0.3],
        // right lamp snow patch
        [7.9, -0.2, 2.4, 2.1, 0.8],
        [9.0, -0.22, 1.85, 1.2, 0.52],
        [6.95, -0.22, 3.0, 1.25, 0.5],
        [7.2, -0.21, 1.7, 0.92, 0.42],
        [7.35, -0.23, 3.45, 0.68, 0.3],
        // snow near the houses
        [-8.4, -0.24, -6.0, 2.1, 0.9],
        [-9.15, -0.26, -6.8, 1.3, 0.55],
        [8.4, -0.24, -6.2, 2.0, 0.85],
        [9.2, -0.26, -6.9, 1.25, 0.5],
        [0.4, -0.22, -7.2, 3.4, 0.7],
        [-1.6, -0.24, -7.5, 2.1, 0.5],
        [2.5, -0.24, -7.45, 1.8, 0.45],
        [-11.5, -0.24, -1.5, 1.8, 0.8],
        [-11.2, -0.26, -0.3, 1.1, 0.45],
        [11.6, -0.24, -1.4, 1.8, 0.78],
        [11.3, -0.26, -0.2, 1.1, 0.45],
      ].map(([x, y, z, rx, ry], i) => (
        <mesh key={i} position={[x, y, z]} rotation-y={i * 1.31} scale={[rx, 0.42, ry * 1.55]}>
          <sphereGeometry args={[1, 28, 16]} />
          <meshStandardMaterial color="#c9d9ef" roughness={0.92} />
        </mesh>
      ))}
      {/* circular stone dais under the main tree */}
      <mesh position={[0, 0.012, 0]}>
        <cylinderGeometry args={[4.05, 4.15, 0.04, 72]} />
        <meshStandardMaterial color="#59657a" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.032, 0]}>
        <cylinderGeometry args={[3.72, 3.78, 0.04, 72]} />
        <meshStandardMaterial color="#6c778b" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.056, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.9, 1.06, 72]} />
        <meshStandardMaterial color="#d2a74a" metalness={0.55} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Church() {
  const roseTex = useMemo(
    () =>
      makeCanvasTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#111a2c';
        ctx.fillRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        ctx.fillStyle = '#24365c';
        ctx.beginPath();
        ctx.arc(cx, cy, w / 2 - 6, 0, Math.PI * 2);
        ctx.fill();
        const petalColors = ['#e2b04a', '#b6383e', '#3c7fc0', '#e2b04a', '#d65d7a', '#3c7fc0', '#e2b04a', '#b6383e'];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(a);
          ctx.fillStyle = petalColors[i % petalColors.length];
          ctx.beginPath();
          ctx.ellipse(0, -w * 0.24, w * 0.095, w * 0.17, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,244,210,0.55)';
          ctx.beginPath();
          ctx.arc(0, -w * 0.3, w * 0.04, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#f6d68a';
        ctx.beginPath();
        ctx.arc(cx, cy, w * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#263349';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, w * 0.48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 5;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * w * 0.12, cy + Math.sin(a) * w * 0.12);
          ctx.lineTo(cx + Math.cos(a) * w * 0.48, cy + Math.sin(a) * w * 0.48);
          ctx.stroke();
        }
      }),
    [],
  );
  const width = 4.4;
  const height = 5.4;
  const depth = 6.2;
  const roofH = 2.15;
  const roofLen = Math.sqrt((width / 2 + 0.3) ** 2 + (roofH + 0.12) ** 2);
  const angle = Math.atan2(roofH, width / 2 + 0.22);
  const gable = useMemo(() => gableGeometry(width, roofH, 0.28), []);
  return (
    <group position={[-5.9, 0, -13.4]} rotation-y={0.1}>
      {/* nave */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color="#b8ad99" roughness={0.9} />
      </mesh>
      {/* stone buttresses */}
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} position={[x, height / 2, depth / 2 + 0.12]}>
          <boxGeometry args={[0.42, height - 0.6, 0.34]} />
          <meshStandardMaterial color="#9d927f" roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[0, height, depth / 2 - 0.14]} geometry={gable}>
        <meshStandardMaterial color="#b8ad99" roughness={0.9} />
      </mesh>
      {/* slate roof with snow */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * (width / 4 + 0.03), height + roofH / 2, 0]}
            rotation-z={side === -1 ? angle : -angle}
          >
            <boxGeometry args={[roofLen, 0.2, depth + 0.7]} />
            <meshStandardMaterial color="#3d4a5e" roughness={0.78} />
          </mesh>
          <mesh
            position={[side * (width / 4 + 0.03), height + roofH / 2 + 0.14, 0]}
            rotation-z={side === -1 ? angle : -angle}
          >
            <boxGeometry args={[roofLen * 0.96, 0.14, depth + 0.76]} />
            <meshStandardMaterial color="#e4eefb" roughness={0.88} />
          </mesh>
        </group>
      ))}
      {/* rose window above entrance */}
      <mesh position={[0, height + roofH * 0.4, depth / 2 + 0.05]}>
        <circleGeometry args={[0.78, 44]} />
        <meshBasicMaterial map={roseTex} toneMapped={false} />
      </mesh>
      <mesh position={[0, height + roofH * 0.4, depth / 2 + 0.03]}>
        <torusGeometry args={[0.8, 0.09, 12, 40]} />
        <meshStandardMaterial color="#8f8676" roughness={0.85} />
      </mesh>
      {/* pointed portal */}
      <mesh position={[0, 1.35, depth / 2 + 0.04]}>
        <boxGeometry args={[1.25, 2.7, 0.16]} />
        <meshStandardMaterial color="#4a2d1a" roughness={0.78} />
      </mesh>
      <mesh position={[0, 2.72, depth / 2 + 0.1]} rotation-z={Math.PI / 4}>
        <boxGeometry args={[0.92, 0.92, 0.16]} />
        <meshStandardMaterial color="#4a2d1a" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.35, depth / 2 + 0.135]}>
        <boxGeometry args={[0.07, 2.55, 0.05]} />
        <meshStandardMaterial color="#2a1a0d" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.24, depth / 2 + 0.4]}>
        <boxGeometry args={[2.2, 0.16, 0.7]} />
        <meshStandardMaterial color="#9b9180" roughness={0.9} />
      </mesh>
      {/* lancet windows on facade and sides */}
      <LitWindow position={[-1.25, 2.6, depth / 2 + 0.06]} w={0.52} h={1.55} />
      <LitWindow position={[1.25, 2.6, depth / 2 + 0.06]} w={0.52} h={1.55} />
      {[1.8, 3.0, 4.2].map((z) => (
        <group key={z} rotation-y={Math.PI / 2} position={[width / 2 + 0.055, 0, z - 0.2]}>
          <LitWindow position={[0, 3.1, 0]} w={0.5} h={2.0} />
        </group>
      ))}
      {/* bell tower with spire and cross */}
      <mesh position={[-3.25, 3.9, 1.0]}>
        <boxGeometry args={[2.05, 7.8, 2.05]} />
        <meshStandardMaterial color="#b1a590" roughness={0.9} />
      </mesh>
      {[1.0, 2.6, 4.4, 6.8].map((y) => (
        <mesh key={y} position={[-3.25, y, 1.0]}>
          <boxGeometry args={[2.14, 0.13, 2.14]} />
          <meshStandardMaterial color="#8f8676" roughness={0.85} />
        </mesh>
      ))}
      <LitWindow position={[-3.25, 4.95, 2.0]} w={0.44} h={1.45} />
      <LitWindow position={[-3.25, 2.65, 2.0]} w={0.44} h={1.25} />
      {/* belfry opening */}
      <mesh position={[-3.25, 7.0, 2.0]}>
        <boxGeometry args={[0.72, 1.05, 0.08]} />
        <meshBasicMaterial color="#ffc76e" toneMapped={false} />
      </mesh>
      <mesh position={[-3.25, 7.0, 2.05]}>
        <boxGeometry args={[0.12, 1.1, 0.06]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.7} />
      </mesh>
      {/* spire: regular octagonal slate roof with a fitted snow cap and golden cross */}
      <mesh position={[-3.25, 7.92, 1.0]}>
        <boxGeometry args={[2.28, 0.16, 2.28]} />
        <meshStandardMaterial color="#8f8676" roughness={0.85} />
      </mesh>
      <mesh position={[-3.25, 9.4, 1.0]}>
        <coneGeometry args={[1.65, 3.2, 8]} />
        <meshStandardMaterial color="#37455b" roughness={0.68} />
      </mesh>
      <mesh position={[-3.25, 10.2, 1.0]}>
        <coneGeometry args={[0.87, 1.65, 8]} />
        <meshStandardMaterial color="#e4eefb" roughness={0.86} />
      </mesh>
      <mesh position={[-3.25, 11.15, 1.0]}>
        <boxGeometry args={[0.085, 0.72, 0.085]} />
        <meshStandardMaterial color="#f0c04e" metalness={0.85} roughness={0.25} emissive="#7a4a10" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[-3.25, 11.28, 1.0]}>
        <boxGeometry args={[0.42, 0.085, 0.085]} />
        <meshStandardMaterial color="#f0c04e" metalness={0.85} roughness={0.25} emissive="#7a4a10" emissiveIntensity={0.4} />
      </mesh>
      <pointLight position={[0, 3.0, depth / 2 + 1.2]} color="#ffcf8a" intensity={9} distance={11} decay={2} />
    </group>
  );
}

function Castle() {
  return (
    <group position={[-2.8, 1.0, -18.2]} scale={0.86}>
      {/* snowy rocky plinth */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[8.4, 9.6, 1.6, 14]} />
        <meshStandardMaterial color="#4a5260" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.62, 0]}>
        <cylinderGeometry args={[8.35, 8.4, 0.16, 14]} />
        <meshStandardMaterial color="#cdd9ea" roughness={0.92} />
      </mesh>
      {/* curtain wall */}
      <mesh position={[0, 3.4, 0]}>
        <boxGeometry args={[11.5, 4.0, 1.3]} />
        <meshStandardMaterial color="#7c8290" roughness={0.92} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} position={[-4.8 + i * 1.2, 5.75, 0.25]}>
          <mesh>
            <boxGeometry args={[0.72, 0.75, 1.1]} />
            <meshStandardMaterial color="#858b99" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[0.8, 0.12, 1.2]} />
            <meshStandardMaterial color="#dfe9f7" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* gatehouse */}
      <mesh position={[0, 2.4, 0.76]}>
        <boxGeometry args={[2.4, 4.8, 0.3]} />
        <meshStandardMaterial color="#8d909b" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.6, 0.95]}>
        <boxGeometry args={[1.15, 2.5, 0.12]} />
        <meshStandardMaterial color="#141821" roughness={0.8} />
      </mesh>
      {[-0.36, -0.12, 0.12, 0.36].map((x) => (
        <mesh key={x} position={[x, 1.6, 1.03]}>
          <boxGeometry args={[0.055, 2.35, 0.05]} />
          <meshStandardMaterial color="#3b404b" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
      {/* side towers */}
      {[-5.4, 5.4].map((x) => (
        <group key={x} position={[x, 0, 0.5]}>
          <mesh position={[0, 4.7, 0]}>
            <cylinderGeometry args={[1.5, 1.65, 8.2, 20]} />
            <meshStandardMaterial color="#777d8c" roughness={0.92} />
          </mesh>
          <mesh position={[0, 8.8, 0]}>
            <cylinderGeometry args={[1.75, 1.75, 0.35, 20]} />
            <meshStandardMaterial color="#8e93a0" roughness={0.88} />
          </mesh>
          <mesh position={[0, 10.2, 0]}>
            <coneGeometry args={[1.95, 2.6, 20]} />
            <meshStandardMaterial color="#3a4456" roughness={0.72} />
          </mesh>
          <mesh position={[0, 10.35, 0]}>
            <coneGeometry args={[1.42, 1.85, 20]} />
            <meshStandardMaterial color="#dfe9f7" roughness={0.88} />
          </mesh>
          <LitWindow position={[0, 5.4, 1.5]} w={0.4} h={0.95} />
          <LitWindow position={[0, 7.4, 1.5]} w={0.4} h={0.9} />
          <mesh position={[0.85, 5.4, 1.35]}>
            <boxGeometry args={[0.32, 0.7, 0.09]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} />
          </mesh>
          {/* flag on tower */}
          <mesh position={[0, 12.1, 0]}>
            <cylinderGeometry args={[0.035, 0.04, 1.3, 8]} />
            <meshStandardMaterial color="#3a2a1a" roughness={0.7} />
          </mesh>
          <mesh position={[0.37, 12.5, 0]}>
            <boxGeometry args={[0.74, 0.44, 0.04]} />
            <meshStandardMaterial color="#8e1c2a" roughness={0.82} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {/* central keep */}
      <mesh position={[-1.0, 7.7, -0.4]}>
        <boxGeometry args={[3.1, 9.4, 3.1]} />
        <meshStandardMaterial color="#747987" roughness={0.92} />
      </mesh>
      {[-2.45, -1.4, -0.35, 0.45].map((x) => (
        <mesh key={x} position={[x, 12.75, -0.4]}>
          <boxGeometry args={[0.6, 0.8, 3.0]} />
          <meshStandardMaterial color="#878c99" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[-1.0, 13.25, -0.4]}>
        <boxGeometry args={[3.25, 0.12, 3.25]} />
        <meshStandardMaterial color="#dfe9f7" roughness={0.9} />
      </mesh>
      <LitWindow position={[-1.0, 8.1, 1.18]} w={0.55} h={1.15} />
      <LitWindow position={[-1.0, 5.2, 1.18]} w={0.55} h={1.05} />
      <CrestBanner position={[-1.0, 12.12, 1.19]} scale={0.55} cloth="#8e1c2a" wallMount />
      <pointLight position={[0, 6.5, 3.0]} color="#ffcf8a" intensity={10} distance={12} decay={2} />
    </group>
  );
}

function SnowPine({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.18, 0.25, 1.1, 10]} />
        <meshStandardMaterial color="#3a2514" roughness={0.9} />
      </mesh>
      {[
        [1.2, 1.6, 1.0],
        [2.1, 1.35, 0.82],
        [2.9, 1.05, 0.62],
      ].map(([y, r, h], i) => (
        <group key={i}>
          <mesh position={[0, y + h / 2, 0]}>
            <coneGeometry args={[r, h, 10]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#174b38' : '#1d5a44'} roughness={0.88} />
          </mesh>
          <mesh position={[0, y + h * 0.62, 0]}>
            <coneGeometry args={[r * 0.72, h * 0.6, 10]} />
            <meshStandardMaterial color="#dbe7f6" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Barrel({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.32, 0.35, 0.9, 16]} />
        <meshStandardMaterial color="#6a4526" roughness={0.82} />
      </mesh>
      {[0.18, 0.45, 0.72].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.365, 0.365, 0.06, 20]} />
          <meshStandardMaterial color="#3a3a42" metalness={0.7} roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[0.3, 0.32, 0.08, 16]} />
        <meshStandardMaterial color="#e2ecf9" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Crate({ position, size = 0.6, rotationY = 0 }: { position: [number, number, number]; size?: number; rotationY?: number }) {
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position={[0, size / 2, 0]}>
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial color="#7a5632" roughness={0.85} />
      </mesh>
      <mesh position={[0, size + 0.03, 0]}>
        <boxGeometry args={[size * 0.95, 0.07, size * 0.95]} />
        <meshStandardMaterial color="#e2ecf9" roughness={0.9} />
      </mesh>
      {[-0.3, 0.3].map((k) => (
        <mesh key={k} position={[0, size / 2, k * size]}>
          <boxGeometry args={[size + 0.02, 0.08, 0.06]} />
          <meshStandardMaterial color="#4c311a" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function SquareProps() {
  return (
    <group>
      <Barrel position={[-9.15, 0, -0.2]} scale={1.0} />
      <Barrel position={[-9.55, 0, -0.85]} scale={0.86} />
      <Crate position={[-8.75, 0, 0.45]} size={0.62} rotationY={0.35} />
      <Barrel position={[8.1, 0, 0.5]} />
      <Crate position={[7.5, 0, 0.95]} size={0.55} rotationY={-0.3} />
      <Crate position={[8.75, 0, 0.35]} size={0.48} rotationY={0.5} />
      <SnowPine position={[-15.3, 0, 2.2]} scale={1.25} />
      <SnowPine position={[15.4, 0, 2.1]} scale={1.15} />
      <SnowPine position={[-15.8, 0, -10.6]} scale={1.55} />
      <SnowPine position={[16.0, 0, -10.5]} scale={1.45} />
    </group>
  );
}

export default function MedievalSquare({
  onEnterRoom,
  onEnterBar,
}: {
  onEnterRoom?: () => void;
  onEnterBar?: () => void;
}) {
  return (
    <StaticMerge>
      <group>
        <NightSky />
      <SquareGround />
      <Church />
      <Castle />
      <TownTower />
      <MedievalHouse position={[-7.4, 0, -8.7]} rotationY={0.1} width={3.7} height={4.4} plaster="#d3bc96" roof="#542823" doorAction={onEnterBar} doorX={-0.35} canopy />
      <MedievalHouse position={[-3.95, 0, -9.7]} rotationY={0.04} width={3.25} height={4.9} plaster="#dcc7a2" roof="#4b2a28" />
      <MedievalHouse position={[-0.35, 0, -10.3]} rotationY={-0.03} width={3.4} height={4.5} plaster="#cdb58e" roof="#5d2e24" />
      <MedievalHouse position={[3.1, 0, -9.8]} rotationY={-0.06} width={3.15} height={4.9} plaster="#d8c29b" roof="#4d2826" />
      <MedievalHouse position={[6.2, 0, -9.0]} rotationY={-0.12} width={2.8} height={4.3} plaster="#d0b890" roof="#592b23" doorAction={onEnterRoom} />
      {/* continuous left and right street walls so the square feels enclosed and never empty */}
      <MedievalHouse position={[-11.4, 0, -6.6]} rotationY={1.12} width={3.2} height={5.0} plaster="#d3bc96" roof="#542823" />
      <MedievalHouse position={[-11.8, 0, -3.0]} rotationY={1.38} width={3.0} height={4.7} plaster="#d9c29c" roof="#4c2926" />
      <MedievalHouse position={[-12.0, 0, 0.5]} rotationY={1.48} width={3.1} height={4.9} plaster="#cbb28a" roof="#5a2d24" />
      <MedievalHouse position={[-12.2, 0, 3.9]} rotationY={1.55} width={2.8} height={4.4} plaster="#d4bd97" roof="#512823" />
      <MedievalHouse position={[11.5, 0, -6.5]} rotationY={-1.12} width={3.2} height={5.1} plaster="#d7c19b" roof="#552a24" />
      <MedievalHouse position={[11.9, 0, -2.9]} rotationY={-1.38} width={3.0} height={4.8} plaster="#cdb68f" roof="#4d2a27" />
      <MedievalHouse position={[12.1, 0, 0.6]} rotationY={-1.48} width={3.1} height={5.0} plaster="#d5bf99" roof="#592c24" />
      <MedievalHouse position={[12.3, 0, 4.0]} rotationY={-1.55} width={2.8} height={4.4} plaster="#cfb891" roof="#512823" />
      <MedievalHouse position={[-15.6, 0, -8.8]} rotationY={0.55} width={3.1} height={5.6} plaster="#d5bf99" roof="#4f2a26" />
      <MedievalHouse position={[15.8, 0, -8.6]} rotationY={-0.55} width={3.1} height={5.4} plaster="#cfb891" roof="#572c24" />
      <MarketStall position={[7.9, 0, -0.85]} rotationY={-0.55} accent="#1f6a4b" goods={2} scale={0.82} />
      <BarSign onEnter={onEnterBar} />
      <TsarDais />
      <CrestBanner position={[-8.95, 0, -3.25]} rotationY={0.35} scale={1.05} cloth="#8e1c2a" />
      <CrestBanner position={[8.4, 0, -1.4]} rotationY={-0.35} scale={1.1} cloth="#1f5a45" crest="/clan/ornament-crest.webp" />
      <LanternPost position={[-7.8, 0, 2.6]} intensity={12} />
      <LanternPost position={[7.9, 0, 2.4]} intensity={12} />
      <LanternPost position={[-3.7, 0, -5.6]} intensity={9} />
      <LanternPost position={[3.8, 0, -5.7]} intensity={9} />
      <LightGarlands />
      <SquareProps />
      <Knight phase={0.55} weapon="poleaxe" cloth="#2b5d9c" accent="#e2b04a" plume="#2b5d9c" crest="/clan/ornament-festive.webp" scale={1.22} />
      <Knight phase={0.55 + Math.PI / 2} weapon="sword" cloth="#2e6b4f" accent="#e2b04a" plume="#e8e0cc" crest="/clan/ornament-crest.webp" scale={1.2} />
      <Knight phase={0.55 + Math.PI} weapon="mace" cloth="#6d3b32" accent="#cfd6e0" plume="#cfd6e0" crest="/clan/ornament-festive.webp" scale={1.24} />
      <Knight phase={0.55 + (3 * Math.PI) / 2} weapon="halberd" cloth="#5b3f7d" accent="#e2b04a" plume="#5b3f7d" crest="/clan/ornament-crest.webp" scale={1.18} />
      <group userData={{ noMerge: true }}>
        <PetKnight position={[7.2, 0.03, -3.5]} rotationY={-0.42} scale={1.16} />
      </group>
    </group>
    </StaticMerge>
  );
}
