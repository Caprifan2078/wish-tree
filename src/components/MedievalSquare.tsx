import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { glowTexture } from './TreeScene';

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
}: {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
  depth?: number;
  plaster?: string;
  roof?: string;
  floors?: number;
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
          fi === 0 && wi === 1 ? null : (
            <LitWindow key={`${fi}-${wi}`} position={[x, y, depth / 2 + 0.05]} w={0.55} h={floorH * 0.48} />
          ),
        ),
      )}
      {height > 5.4 && <LitWindow position={[0, height + roofH * 0.36, depth / 2 + 0.06]} w={0.44} h={0.55} />}
      {/* door */}
      <group position={[width * 0.24, 0.7, depth / 2 + 0.06]}>
        <mesh>
          <boxGeometry args={[0.62, 1.32, 0.1]} />
          <meshStandardMaterial color="#4a2a14" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.68, 0.02]}>
          <cylinderGeometry args={[0.31, 0.31, 0.1, 20, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#4a2a14" roughness={0.7} />
        </mesh>
        <mesh position={[0.18, 0, 0.08]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.7, 0.27]}>
          <boxGeometry args={[0.95, 0.1, 0.55]} />
          <meshStandardMaterial color="#6b3f23" roughness={0.75} />
        </mesh>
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

function TownTower() {
  const clockTex = useMemo(
    () =>
      makeCanvasTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#f1e5c8';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5a3a1d';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w / 2 - 10, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.fillStyle = '#3a2412';
          ctx.beginPath();
          ctx.arc(w / 2 + Math.cos(a) * (w / 2 - 34), h / 2 + Math.sin(a) * (w / 2 - 34), 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = '#2a1a10';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w / 2, h / 2);
        ctx.lineTo(w / 2 + 32, h / 2 - 46);
        ctx.moveTo(w / 2, h / 2);
        ctx.lineTo(w / 2 - 44, h / 2 + 18);
        ctx.stroke();
        ctx.fillStyle = '#e2b04a';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 12, 0, Math.PI * 2);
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
}: {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  cloth?: string;
  crest?: string;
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
  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      <mesh position={[0, 2.0, 0]}>
        <cylinderGeometry args={[0.055, 0.075, 4.0, 12]} />
        <meshStandardMaterial color="#3a2413" roughness={0.75} />
      </mesh>
      <mesh position={[0, 4.04, 0]}>
        <sphereGeometry args={[0.12, 14, 12]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 3.94, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.035, 0.035, 1.6, 10]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.9, 0.02]} geometry={clothGeo}>
        <meshStandardMaterial color={cloth} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 3.25, 0.055]}>
        <circleGeometry args={[0.43, 36]} />
        <meshStandardMaterial
          map={tex}
          transparent
          alphaTest={0.35}
          roughness={0.45}
          emissive="#ffffff"
          emissiveMap={tex}
          emissiveIntensity={0.28}
        />
      </mesh>
      <mesh position={[0, 3.9, 0.06]}>
        <boxGeometry args={[1.3, 0.08, 0.07]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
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

function TsarDais() {
  return (
    <group position={[-4.25, 0, -4.25]} rotation-y={0.2} scale={1.12}>
      {/* dais + steps */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[2.35, 0.28, 1.9]} />
        <meshStandardMaterial color="#3b2010" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.08, 1.15]}>
        <boxGeometry args={[2.1, 0.16, 0.5]} />
        <meshStandardMaterial color="#3b2010" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.291, 0.15]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.3, 1.7]} />
        <meshStandardMaterial color="#8e1c2a" roughness={0.85} />
      </mesh>
      {/* throne */}
      <group position={[0, 0.28, -0.2]}>
        <mesh position={[0, 1.25, -0.34]}>
          <boxGeometry args={[0.98, 1.45, 0.14]} />
          <meshStandardMaterial color="#c99532" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.98, -0.34]}>
          <sphereGeometry args={[0.2, 14, 12]} />
          <meshStandardMaterial color="#f0c04e" metalness={0.8} roughness={0.25} emissive="#7a4a10" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[-0.5, 1.48, -0.34]}>
          <coneGeometry args={[0.09, 0.32, 10]} />
          <meshStandardMaterial color="#f0c04e" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.5, 1.48, -0.34]}>
          <coneGeometry args={[0.09, 0.32, 10]} />
          <meshStandardMaterial color="#f0c04e" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.62, -0.02]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.78, 1.2]} />
          <meshStandardMaterial color="#6f1621" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.4, 0.1]}>
          <boxGeometry args={[0.92, 0.16, 0.78]} />
          <meshStandardMaterial color="#c99532" metalness={0.55} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.52, 0.08]}>
          <boxGeometry args={[0.76, 0.12, 0.66]} />
          <meshStandardMaterial color="#8e1c2a" roughness={0.7} />
        </mesh>
        {[-0.52, 0.52].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.85, 0.05]}>
              <boxGeometry args={[0.14, 0.9, 0.74]} />
              <meshStandardMaterial color="#b8862c" metalness={0.55} roughness={0.4} />
            </mesh>
            <mesh position={[x, 1.32, 0.05]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.09, 0.09, 0.78, 14]} />
              <meshStandardMaterial color="#d8a53a" metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
      {/* the tsar */}
      <group position={[0, 0.86, 0.0]}>
        {/* robe */}
        <mesh position={[0, 0.55, 0]}>
          <coneGeometry args={[0.5, 1.25, 24]} />
          <meshPhysicalMaterial color="#9f1f32" roughness={0.38} metalness={0.05} clearcoat={0.7} clearcoatRoughness={0.25} />
        </mesh>
        {/* fur trim */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.49, 0.0, Math.sin(a) * 0.49]}>
              <sphereGeometry args={[0.095, 12, 10]} />
              <meshStandardMaterial color="#f5efe0" roughness={0.85} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.56, 0.35]} rotation-x={-0.15}>
          <boxGeometry args={[0.2, 0.9, 0.06]} />
          <meshStandardMaterial color="#f3ede0" roughness={0.85} />
        </mesh>
        {/* fur collar */}
        <mesh position={[0, 1.08, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.3, 0.12, 12, 32]} />
          <meshStandardMaterial color="#f5efe0" roughness={0.85} />
        </mesh>
        {/* head */}
        <mesh position={[0, 1.42, 0.03]}>
          <sphereGeometry args={[0.19, 24, 20]} />
          <meshPhysicalMaterial color="#f0c9a4" roughness={0.5} clearcoat={0.4} />
        </mesh>
        {/* beard */}
        <mesh position={[0, 1.27, 0.15]} scale={[0.9, 1.25, 0.7]}>
          <sphereGeometry args={[0.17, 20, 16]} />
          <meshStandardMaterial color="#f4f1e8" roughness={0.85} />
        </mesh>
        {/* eyes */}
        {[-0.07, 0.07].map((x) => (
          <mesh key={x} position={[x, 1.47, 0.195]}>
            <sphereGeometry args={[0.022, 10, 8]} />
            <meshStandardMaterial color="#1a1410" roughness={0.4} />
          </mesh>
        ))}
        {/* crown */}
        <group position={[0, 1.63, 0.02]}>
          <mesh>
            <cylinderGeometry args={[0.19, 0.21, 0.16, 24]} />
            <meshStandardMaterial color="#f0c04e" metalness={0.88} roughness={0.22} emissive="#7a4a10" emissiveIntensity={0.35} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.18, 0.14, Math.sin(a) * 0.18]}>
                <coneGeometry args={[0.055, 0.2, 8]} />
                <meshStandardMaterial color="#f0c04e" metalness={0.88} roughness={0.22} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.06, 0.21]}>
            <sphereGeometry args={[0.045, 12, 10]} />
            <meshStandardMaterial color="#d92d3f" roughness={0.2} emissive="#d92d3f" emissiveIntensity={0.4} />
          </mesh>
        </group>
        {/* sceptre */}
        <group position={[0.48, 0.7, 0.3]} rotation-z={-0.18}>
          <mesh>
            <cylinderGeometry args={[0.03, 0.035, 1.35, 12]} />
            <meshStandardMaterial color="#f0c04e" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.74, 0]}>
            <sphereGeometry args={[0.095, 16, 14]} />
            <meshStandardMaterial color="#f0c04e" metalness={0.88} roughness={0.22} emissive="#7a4a10" emissiveIntensity={0.35} />
          </mesh>
        </group>
      </group>
      {/* canopy poles + drape */}
      {[-1.15, 1.15].map((x) => (
        <mesh key={x} position={[x, 2.0, -0.55]}>
          <cylinderGeometry args={[0.06, 0.075, 3.8, 12]} />
          <meshStandardMaterial color="#d8a53a" metalness={0.75} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 3.75, -0.55]}>
        <boxGeometry args={[2.55, 0.22, 0.75]} />
        <meshStandardMaterial color="#8e1c2a" roughness={0.82} />
      </mesh>
      <mesh position={[0, 3.55, 0.45]}>
        <boxGeometry args={[2.55, 0.06, 2.15]} />
        <meshStandardMaterial color="#8e1c2a" roughness={0.82} side={THREE.DoubleSide} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-0.8 + i * 0.8, 3.43, 0.85]}>
          <coneGeometry args={[0.09, 0.26, 8]} />
          <meshStandardMaterial color="#f0c04e" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
      <pointLight position={[0, 2.4, 1.3]} color="#ffcf8a" intensity={12} distance={8} decay={2} />
    </group>
  );
}

function ShieldFace({ crest, radius = 0.27 }: { crest: string; radius?: number }) {
  const tex = useTexture(crest);
  return (
    <mesh position={[0, 0, 0.045]}>
      <circleGeometry args={[radius, 32]} />
      <meshStandardMaterial
        map={tex}
        transparent
        alphaTest={0.35}
        roughness={0.4}
        metalness={0.15}
        emissive="#ffffff"
        emissiveMap={tex}
        emissiveIntensity={0.24}
      />
    </mesh>
  );
}

function Knight({
  phase,
  radiusX = 4.9,
  radiusZ = 1.8,
  centerZ = -1.7,
  speed = 0.2,
  scale = 1.25,
  crest = '/clan/ornament-crest.webp',
  tunic = '#8e1c2a',
}: {
  phase: number;
  radiusX?: number;
  radiusZ?: number;
  centerZ?: number;
  speed?: number;
  scale?: number;
  crest?: string;
  tunic?: string;
}) {
  const group = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase;
    const x = Math.cos(t) * radiusX;
    const z = centerZ + Math.sin(t) * radiusZ;
    const dx = -Math.sin(t) * radiusX;
    const dz = Math.cos(t) * radiusZ;
    const stride = clock.elapsedTime * 4.4 + phase * 3;
    if (group.current) {
      group.current.position.set(x, 0.03 + Math.abs(Math.sin(stride)) * 0.045, z);
      group.current.rotation.y = Math.atan2(dx, dz);
    }
    const swing = Math.sin(stride) * 0.55;
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
    if (armL.current) armL.current.rotation.x = -swing * 0.35;
    if (armR.current) armR.current.rotation.x = swing * 0.25;
  });

  const armor = {
    color: '#9aa7b8',
    roughness: 0.3,
    metalness: 0.78,
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
  } as const;
  const darkArmor = { color: '#566272', roughness: 0.42, metalness: 0.7 } as const;

  return (
    <group ref={group} scale={scale}>
      {/* legs */}
      <group ref={legL} position={[-0.14, 0.72, 0]}>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.09, 0.075, 0.48, 12]} />
          <meshPhysicalMaterial {...darkArmor} />
        </mesh>
        <mesh position={[0, -0.58, 0.05]}>
          <boxGeometry args={[0.16, 0.14, 0.28]} />
          <meshStandardMaterial color="#2a2622" roughness={0.7} />
        </mesh>
      </group>
      <group ref={legR} position={[0.14, 0.72, 0]}>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.09, 0.075, 0.48, 12]} />
          <meshPhysicalMaterial {...darkArmor} />
        </mesh>
        <mesh position={[0, -0.58, 0.05]}>
          <boxGeometry args={[0.16, 0.14, 0.28]} />
          <meshStandardMaterial color="#2a2622" roughness={0.7} />
        </mesh>
      </group>
      {/* torso */}
      <mesh position={[0, 0.94, 0]}>
        <cylinderGeometry args={[0.25, 0.3, 0.62, 16]} />
        <meshPhysicalMaterial {...armor} />
      </mesh>
      {/* tabard */}
      <mesh position={[0, 0.92, 0.27]}>
        <boxGeometry args={[0.28, 0.64, 0.05]} />
        <meshStandardMaterial color={tunic} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.07, 0.3]}>
        <boxGeometry args={[0.16, 0.16, 0.03]} />
        <meshStandardMaterial color="#f0c04e" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* belt */}
      <mesh position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.305, 0.305, 0.1, 16]} />
        <meshStandardMaterial color="#4a2c15" roughness={0.7} />
      </mesh>
      {/* shoulders */}
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x, 1.19, 0]} scale={[1.15, 0.75, 1.05]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <meshPhysicalMaterial {...armor} />
        </mesh>
      ))}
      {/* arms */}
      <group ref={armL} position={[-0.38, 1.12, 0]}>
        <mesh position={[0, -0.27, 0.02]}>
          <cylinderGeometry args={[0.08, 0.07, 0.46, 12]} />
          <meshPhysicalMaterial {...darkArmor} />
        </mesh>
        <mesh position={[0, -0.54, 0.05]}>
          <sphereGeometry args={[0.085, 12, 10]} />
          <meshStandardMaterial color="#2a2622" roughness={0.7} />
        </mesh>
      </group>
      <group ref={armR} position={[0.38, 1.12, 0]}>
        <mesh position={[0, -0.27, 0.04]}>
          <cylinderGeometry args={[0.08, 0.07, 0.46, 12]} />
          <meshPhysicalMaterial {...darkArmor} />
        </mesh>
        <mesh position={[0, -0.54, 0.07]}>
          <sphereGeometry args={[0.085, 12, 10]} />
          <meshStandardMaterial color="#2a2622" roughness={0.7} />
        </mesh>
      </group>
      {/* head + helmet */}
      <mesh position={[0, 1.48, 0]}>
        <sphereGeometry args={[0.185, 20, 16]} />
        <meshPhysicalMaterial {...armor} />
      </mesh>
      <mesh position={[0, 1.48, 0.16]}>
        <boxGeometry args={[0.26, 0.075, 0.08]} />
        <meshStandardMaterial color="#15161c" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.67, -0.02]} rotation-x={-0.25}>
        <coneGeometry args={[0.055, 0.28, 10]} />
        <meshStandardMaterial color="#d9283c" roughness={0.6} />
      </mesh>
      {/* round shield on the left arm */}
      <group position={[-0.42, 0.91, 0.31]} rotation-y={0.28}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.33, 0.33, 0.07, 32]} />
          <meshPhysicalMaterial color="#334a6a" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.335, 0.035, 10, 36]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.82} roughness={0.28} />
        </mesh>
        <ShieldFace crest={crest} radius={0.28} />
      </group>
      {/* spear with pennant */}
      <group position={[0.48, 1.2, 0.18]} rotation-z={-0.06}>
        <mesh>
          <cylinderGeometry args={[0.027, 0.032, 2.25, 10]} />
          <meshStandardMaterial color="#4a2f19" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.24, 0]}>
          <coneGeometry args={[0.075, 0.32, 8]} />
          <meshStandardMaterial color="#c4cedd" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.22, 0.95, 0]}>
          <boxGeometry args={[0.44, 0.06, 0.05]} />
          <meshStandardMaterial color={tunic} roughness={0.8} />
        </mesh>
        <mesh position={[0.4, 0.85, 0]}>
          <coneGeometry args={[0.09, 0.26, 4]} />
          <meshStandardMaterial color={tunic} roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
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
  const cobble = useMemo(makeCobbleTexture, []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -2]}>
        <planeGeometry args={[46, 42]} />
        <meshStandardMaterial map={cobble} roughness={0.86} metalness={0.04} />
      </mesh>
      {/* snow banks around the edges */}
      {[
        [-8.4, -0.3, -6.0, 3.2, 1.2],
        [8.4, -0.25, -6.2, 3.0, 1.1],
        [-7.8, -0.2, 2.6, 2.6, 0.9],
        [7.9, -0.2, 2.4, 2.7, 1.0],
        [0.4, -0.2, -7.2, 5.0, 0.75],
        [-11.5, -0.2, -1.5, 2.4, 1.0],
        [11.6, -0.2, -1.4, 2.4, 1.0],
      ].map(([x, y, z, rx, ry], i) => (
        <mesh key={i} position={[x, y, z]} scale={[rx, .45, ry * 1.6]}>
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
      {/* celebratory green ring with baubles around the dais */}
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const r = 4.02;
        return (
          <group key={i} position={[Math.cos(a) * r, 0.1, Math.sin(a) * r]}>
            <mesh>
              <sphereGeometry args={[0.17, 10, 8]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#154c34' : '#1c5d40'} roughness={0.85} />
            </mesh>
            {i % 3 === 0 && (
              <mesh position={[0, 0.1, 0]}>
                <sphereGeometry args={[0.09, 12, 10]} />
                <meshStandardMaterial
                  color={i % 6 === 0 ? '#e13a45' : '#f6c453'}
                  roughness={0.22}
                  metalness={0.4}
                  emissive={i % 6 === 0 ? '#e13a45' : '#f6c453'}
                  emissiveIntensity={0.35}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

export default function MedievalSquare() {
  return (
    <group>
      <NightSky />
      <SquareGround />
      <TownTower />
      <MedievalHouse position={[-7.4, 0, -8.7]} rotationY={0.1} width={3.7} height={5.3} plaster="#d3bc96" roof="#542823" />
      <MedievalHouse position={[-3.95, 0, -9.7]} rotationY={0.04} width={3.25} height={6.1} plaster="#dcc7a2" roof="#4b2a28" />
      <MedievalHouse position={[-0.35, 0, -10.3]} rotationY={-0.03} width={3.4} height={5.5} plaster="#cdb58e" roof="#5d2e24" />
      <MedievalHouse position={[3.1, 0, -9.8]} rotationY={-0.06} width={3.15} height={6.3} plaster="#d8c29b" roof="#4d2826" />
      <MedievalHouse position={[6.2, 0, -9.0]} rotationY={-0.12} width={2.8} height={5.1} plaster="#d0b890" roof="#592b23" />
      <MedievalHouse position={[-11.0, 0, -4.8]} rotationY={0.95} width={3.2} height={5.4} plaster="#d2ba93" roof="#532824" />
      <MedievalHouse position={[11.2, 0, -4.6]} rotationY={-0.95} width={3.2} height={5.4} plaster="#d6be98" roof="#542923" />
      <MarketStall position={[-6.95, 0, -1.35]} rotationY={0.5} accent="#b8323f" goods={0} scale={0.86} />
      <MarketStall position={[6.95, 0, -1.25]} rotationY={-0.5} accent="#1f6a4b" goods={2} scale={0.86} />
      <TsarDais />
      <CrestBanner position={[-8.3, 0, -1.6]} rotationY={0.35} scale={1.05} cloth="#8e1c2a" />
      <CrestBanner position={[8.4, 0, -1.4]} rotationY={-0.35} scale={1.1} cloth="#1f5a45" crest="/clan/ornament-crest.webp" />
      <LanternPost position={[-7.2, 0, 2.1]} intensity={12} />
      <LanternPost position={[7.3, 0, 2.0]} intensity={12} />
      <LanternPost position={[-3.7, 0, -5.6]} intensity={9} />
      <LanternPost position={[3.8, 0, -5.7]} intensity={9} />
      <LightGarlands />
      <Knight phase={0.4} radiusX={4.35} radiusZ={1.35} centerZ={-1.5} crest="/clan/ornament-crest.webp" tunic="#8e1c2a" />
      <Knight phase={2.5} radiusX={4.55} radiusZ={1.25} centerZ={-1.8} speed={0.17} scale={1.18} crest="/clan/ornament-festive.webp" tunic="#1f4f8a" />
      <Knight phase={4.5} radiusX={4.25} radiusZ={1.4} centerZ={-1.2} speed={0.19} scale={1.15} crest="/clan/ornament-festive.webp" tunic="#2d6a4a" />
    </group>
  );
}
