import { useEffect, useMemo, useRef, type ReactNode } from 'react';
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
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  return texture;
}

function makeWoodWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    for (let i = 0; i < rows; i++) {
      const y = (i / rows) * h;
      const rh = h / rows;
      ctx.fillStyle = i % 2 === 0 ? '#422a1b' : '#3a2417';
      ctx.fillRect(0, y, w, rh - 2);
      ctx.fillStyle = 'rgba(16,8,4,0.55)';
      ctx.fillRect(0, y + rh - 2, w, 3);
      for (let g = 0; g < 5; g++) {
        ctx.strokeStyle = `rgba(20,10,5,${0.08 + (g % 3) * 0.04})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const gy = y + 6 + g * (rh / 6);
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(w * 0.3, gy + 3, w * 0.6, gy - 3, w, gy + 1);
        ctx.stroke();
      }
    }
  }, [3, 2]);
}

function makeBrickTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2f231e';
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * 0.5;
      const cols = 4;
      for (let c = -1; c <= cols; c++) {
        const bw = w / cols;
        const x = (c + offset) * bw;
        const shade = 92 + ((r * 7 + c * 13) % 4) * 9;
        ctx.fillStyle = `rgb(${shade + 16}, ${Math.floor(shade * 0.62)}, ${Math.floor(shade * 0.44)})`;
        ctx.fillRect(x + 2, r * rh + 2, bw - 4, rh - 4);
      }
    }
  }, [2, 3]);
}

function makeRugTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w / 2);
    g.addColorStop(0, '#72212c');
    g.addColorStop(0.62, '#5a1822');
    g.addColorStop(0.82, '#7a1f2a');
    g.addColorStop(1, '#3a0e15');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f6e3b4';
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.39, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#1f5a3d';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const x = cx + Math.cos(a) * w * 0.415;
      const y = cy + Math.sin(a) * w * 0.415;
      ctx.fillStyle = i % 2 === 0 ? '#f6c453' : '#e7d4a4';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // central snowflake-star
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, w * 0.22);
      ctx.moveTo(0, w * 0.12);
      ctx.lineTo(w * 0.04, w * 0.16);
      ctx.moveTo(0, w * 0.12);
      ctx.lineTo(-w * 0.04, w * 0.16);
      ctx.stroke();
    }
    ctx.restore();
  });
}

function makeWindowTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 640, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#071128');
    g.addColorStop(0.55, '#1a3568');
    g.addColorStop(1, '#3e6095');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // stars
    let seed = 421;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = `rgba(235,244,255,${0.35 + rnd() * 0.6})`;
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h * 0.55, 1 + rnd() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // moon
    const mg = ctx.createRadialGradient(w * 0.72, h * 0.2, 2, w * 0.72, h * 0.2, 70);
    mg.addColorStop(0, 'rgba(220,235,255,0.85)');
    mg.addColorStop(1, 'rgba(220,235,255,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e9f2ff';
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.2, 26, 0, Math.PI * 2);
    ctx.fill();
    // far hills
    ctx.fillStyle = '#2c4a7b';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.76);
    ctx.quadraticCurveTo(w * 0.3, h * 0.64, w * 0.56, h * 0.76);
    ctx.quadraticCurveTo(w * 0.8, h * 0.68, w, h * 0.78);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    // trees
    const drawPine = (x: number, base: number, ht: number) => {
      ctx.fillStyle = '#0b2230';
      ctx.beginPath();
      ctx.moveTo(x, base - ht);
      ctx.lineTo(x + ht * 0.3, base - ht * 0.45);
      ctx.lineTo(x + ht * 0.18, base - ht * 0.45);
      ctx.lineTo(x + ht * 0.42, base);
      ctx.lineTo(x - ht * 0.42, base);
      ctx.lineTo(x - ht * 0.18, base - ht * 0.45);
      ctx.lineTo(x - ht * 0.3, base - ht * 0.45);
      ctx.closePath();
      ctx.fill();
    };
    drawPine(w * 0.18, h * 0.88, 190);
    drawPine(w * 0.36, h * 0.9, 140);
    drawPine(w * 0.86, h * 0.9, 170);
    // snow
    ctx.fillStyle = '#dce9fb';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.86);
    ctx.quadraticCurveTo(w * 0.5, h * 0.78, w, h * 0.88);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 45; i++) {
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h, 1 + rnd() * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

let cachedFlameTex: THREE.CanvasTexture | null = null;

function flameTexture(): THREE.CanvasTexture {
  if (cachedFlameTex) return cachedFlameTex;
  cachedFlameTex = makeCanvasTexture(128, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, 'rgba(255, 235, 150, 1)');
    grad.addColorStop(0.32, 'rgba(255, 168, 54, 0.96)');
    grad.addColorStop(0.72, 'rgba(255, 96, 24, 0.78)');
    grad.addColorStop(1, 'rgba(255, 55, 10, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.03);
    ctx.bezierCurveTo(w * 0.64, h * 0.24, w * 0.88, h * 0.42, w * 0.83, h * 0.7);
    ctx.bezierCurveTo(w * 0.8, h * 0.92, w * 0.63, h * 0.98, w * 0.5, h * 0.98);
    ctx.bezierCurveTo(w * 0.36, h * 0.98, w * 0.16, h * 0.9, w * 0.18, h * 0.66);
    ctx.bezierCurveTo(w * 0.2, h * 0.45, w * 0.4, h * 0.3, w * 0.5, h * 0.03);
    ctx.closePath();
    ctx.fill();
    const core = ctx.createLinearGradient(0, h * 0.9, 0, h * 0.32);
    core.addColorStop(0, 'rgba(255, 250, 220, 0.95)');
    core.addColorStop(0.6, 'rgba(255, 210, 105, 0.55)');
    core.addColorStop(1, 'rgba(255, 165, 45, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.34);
    ctx.bezierCurveTo(w * 0.62, h * 0.57, w * 0.71, h * 0.72, w * 0.68, h * 0.86);
    ctx.bezierCurveTo(w * 0.66, h * 0.94, w * 0.56, h * 0.96, w * 0.5, h * 0.96);
    ctx.bezierCurveTo(w * 0.42, h * 0.96, w * 0.33, h * 0.92, w * 0.32, h * 0.82);
    ctx.bezierCurveTo(w * 0.32, h * 0.68, w * 0.42, h * 0.52, w * 0.5, h * 0.34);
    ctx.closePath();
    ctx.fill();
  });
  return cachedFlameTex;
}

/* ------------------------------------------------------------------ */
/* Fireplace                                                           */
/* ------------------------------------------------------------------ */

function Stocking({ x, color }: { x: number; color: string }) {
  return (
    <group position={[x, 2.92, 0.62]}>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[0.3, 0.13, 0.07]} />
        <meshStandardMaterial color="#f5efe2" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.32, 0]}>
        <boxGeometry args={[0.24, 0.44, 0.07]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh position={[0.08, -0.56, 0]}>
        <boxGeometry args={[0.42, 0.2, 0.08]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh position={[0.27, -0.57, 0]}>
        <sphereGeometry args={[0.11, 12, 10]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh position={[-0.07, 0.06, 0]}>
        <torusGeometry args={[0.035, 0.011, 8, 16]} />
        <meshStandardMaterial color="#f6c453" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

function makeTeardropGeometry(stops: Array<[number, string]>): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.13, 0.035),
    new THREE.Vector2(0.19, 0.14),
    new THREE.Vector2(0.185, 0.28),
    new THREE.Vector2(0.15, 0.45),
    new THREE.Vector2(0.1, 0.62),
    new THREE.Vector2(0.048, 0.8),
    new THREE.Vector2(0.0, 1.0),
  ];
  const geo = new THREE.LatheGeometry(pts, 14);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp(pos.getY(i), 0, 1);
    let k = 0;
    while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
    const [t0, c0] = stops[k];
    const [t1, c1] = stops[k + 1];
    c.set(c0);
    tmp.set(c1);
    c.lerp(tmp, THREE.MathUtils.clamp((t - t0) / Math.max(0.0001, t1 - t0), 0, 1));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function FireFlames() {
  const outerGeo = useMemo(
    () =>
      makeTeardropGeometry([
        [0.0, '#ffd35a'],
        [0.22, '#ff9a23'],
        [0.6, '#ff5508'],
        [1.0, '#d92505'],
      ]),
    [],
  );
  const innerGeo = useMemo(
    () =>
      makeTeardropGeometry([
        [0.0, '#fffad4'],
        [0.35, '#ffe680'],
        [0.75, '#ffb133'],
        [1.0, '#ff7412'],
      ]),
    [],
  );
  useEffect(
    () => () => {
      outerGeo.dispose();
      innerGeo.dispose();
    },
    [outerGeo, innerGeo],
  );
  const ref = useRef<THREE.Group>(null);
  const defs = useMemo(
    () => [
      { x: -0.37, z: 0.08, sx: 0.64, sy: 0.86, ry: -0.45, phase: 0.3, kind: 'o' },
      { x: -0.18, z: 0.06, sx: 0.86, sy: 1.22, ry: -0.2, phase: 1.7, kind: 'o' },
      { x: 0.02, z: 0.05, sx: 0.98, sy: 1.52, ry: 0.05, phase: 2.9, kind: 'o' },
      { x: 0.22, z: 0.06, sx: 0.82, sy: 1.16, ry: 0.25, phase: 4.1, kind: 'o' },
      { x: 0.4, z: 0.08, sx: 0.58, sy: 0.86, ry: 0.5, phase: 5.5, kind: 'o' },
      { x: -0.26, z: 0.11, sx: 0.42, sy: 0.68, ry: -0.3, phase: 1.1, kind: 'i' },
      { x: -0.06, z: 0.1, sx: 0.54, sy: 0.98, ry: -0.05, phase: 2.3, kind: 'i' },
      { x: 0.14, z: 0.1, sx: 0.5, sy: 1.02, ry: 0.15, phase: 3.6, kind: 'i' },
      { x: 0.3, z: 0.11, sx: 0.4, sy: 0.68, ry: 0.35, phase: 4.9, kind: 'i' },
    ],
    [],
  );
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.children.forEach((child, i) => {
      const d = defs[i];
      const sway = 0.86 + 0.24 * Math.sin(t * (5.4 + i * 0.35) + d.phase);
      child.scale.set(
        d.sx * (1 + 0.06 * Math.sin(t * 4.3 + d.phase)),
        d.sy * sway,
        d.sx * (1 + 0.05 * Math.sin(t * 3.7 + d.phase)),
      );
      child.position.x = d.x + Math.sin(t * (2.6 + i * 0.17) + d.phase) * 0.035;
      child.rotation.z = Math.sin(t * (3.1 + i * 0.2) + d.phase) * 0.14;
      child.rotation.y += 0.004;
    });
  });
  return (
    <group ref={ref} position={[0, 0.36, 0.67]}>
      {defs.map((d, i) => (
        <mesh
          key={i}
          position={[d.x, 0, d.z]}
          rotation-y={d.ry}
          scale={[d.sx, d.sy, d.sx]}
          geometry={d.kind === 'o' ? outerGeo : innerGeo}
        >
          <meshBasicMaterial
            color={d.kind === 'o' ? '#ff5a08' : '#ffd35a'}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

function Fireplace() {
  const brick = useMemo(makeBrickTexture, []);
  const fireLight = useRef<THREE.PointLight>(null);
  const glowRef = useRef<THREE.SpriteMaterial>(null);
  const sparksRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (fireLight.current) {
      fireLight.current.intensity = 22 + Math.sin(t * 9.3) * 4 + Math.sin(t * 17.7) * 2.5;
    }
    if (glowRef.current) glowRef.current.opacity = 0.12 + Math.sin(t * 8.1) * 0.03;
    if (sparksRef.current) {
      sparksRef.current.children.forEach((child, i) => {
        const cyc = (t * (0.32 + (i % 4) * 0.06) + i * 0.37) % 1;
        child.position.y = 0.6 + cyc * 1.3;
        child.position.x = [-0.28, -0.1, 0.08, 0.25, 0.0, -0.2, 0.16, 0.3, -0.16, 0.12][i % 10] + Math.sin(t * 4 + i) * 0.07;
        child.position.z = 0.62 + Math.cos(t * 3.1 + i * 1.7) * 0.05;
        const sc = Math.sin(Math.PI * Math.min(1, cyc * 1.05));
        child.scale.setScalar(Math.max(0.001, sc * 1.6));
      });
    }
  });

  return (
    <group position={[4.75, 0, -6.95]}>
      {/* chimney breast + pillars */}
      <mesh position={[0, 6.15, 0.22]}>
        <boxGeometry args={[2.45, 6.1, 0.48]} />
        <meshStandardMaterial map={brick} roughness={0.92} metalness={0.02} />
      </mesh>
      {[-0.98, 0.98].map((x) => (
        <mesh key={x} position={[x, 1.5, 0.36]}>
          <boxGeometry args={[0.56, 3.0, 0.72]} />
          <meshStandardMaterial map={brick} roughness={0.92} metalness={0.02} />
        </mesh>
      ))}
      <mesh position={[0, 1.45, 0.14]}>
        <boxGeometry args={[1.5, 2.5, 0.3]} />
        <meshBasicMaterial color="#0b0705" />
      </mesh>
      {/* mantel */}
      <mesh position={[0, 3.08, 0.48]}>
        <boxGeometry args={[3.15, 0.26, 1.02]} />
        <meshStandardMaterial color="#4b2c18" roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, 2.88, 0.44]}>
        <boxGeometry args={[2.75, 0.14, 0.88]} />
        <meshStandardMaterial color="#321b0e" roughness={0.6} />
      </mesh>
      {/* hearth */}
      <mesh position={[0, 0.09, 0.85]}>
        <boxGeometry args={[3.5, 0.18, 1.85]} />
        <meshStandardMaterial color="#5a554e" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.2, 0.85]}>
        <boxGeometry args={[2.5, 0.06, 1.2]} />
        <meshStandardMaterial color="#2b2622" roughness={0.9} />
      </mesh>
      {/* logs */}
      {[
        [-0.08, 0.36, 0.55, 0.08],
        [0.05, 0.48, 0.58, 0.07],
        [0.02, 0.31, 0.64, 0.06],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation-z={Math.PI / 2} rotation-y={i * 0.25}>
          <cylinderGeometry args={[r, r, 1.0, 10]} />
          <meshStandardMaterial color={i === 1 ? '#4a2c16' : '#38200f'} roughness={0.95} />
        </mesh>
      ))}
      {/* embers */}
      {[-0.3, -0.1, 0.14, 0.32].map((x, i) => (
        <mesh key={i} position={[x, 0.26, 0.62]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color={i % 2 === 0 ? '#ff9a3c' : '#ffcf6a'} toneMapped={false} />
        </mesh>
      ))}
      {/* decorative tile border around the firebox */}
      {Array.from({ length: 8 }, (_, i) => {
        const colors = ['#b6383e', '#efd9b0', '#7c2b28', '#f0dfbd'];
        return [-0.69, 0.69].map((x) => (
          <mesh key={`${x}-${i}`} position={[x, 0.3 + i * 0.285, 0.655]}>
            <boxGeometry args={[0.14, 0.27, 0.055]} />
            <meshStandardMaterial color={colors[(i + (x > 0 ? 1 : 0)) % colors.length]} roughness={0.45} metalness={0.08} />
          </mesh>
        ));
      })}
      {[-0.45, -0.15, 0.15, 0.45].map((x, i) => (
        <mesh key={i} position={[x, 2.58, 0.655]}>
          <boxGeometry args={[0.28, 0.18, 0.06]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#efd9b0' : '#b6383e'} roughness={0.45} />
        </mesh>
      ))}
      {/* iron fire grate */}
      {[-0.36, -0.12, 0.12, 0.36].map((x) => (
        <mesh key={x} position={[x, 0.52, 0.76]}>
          <cylinderGeometry args={[0.017, 0.017, 0.62, 8]} />
          <meshStandardMaterial color="#1b1714" metalness={0.75} roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 0.34, 0.76]}>
        <boxGeometry args={[0.92, 0.045, 0.045]} />
        <meshStandardMaterial color="#1b1714" metalness={0.75} roughness={0.45} />
      </mesh>
      {/* mantel clock */}
      <group position={[0, 3.21, 0.36]}>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[0.46, 0.14, 0.2]} />
          <meshStandardMaterial color="#3a1f0f" roughness={0.55} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.36, 0.38, 0.16]} />
          <meshStandardMaterial color="#4a2712" roughness={0.5} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.37, 0.09]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.13, 0.13, 0.025, 32]} />
          <meshStandardMaterial color="#f4e7ca" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.37, 0.1]}>
          <torusGeometry args={[0.135, 0.018, 10, 32]} />
          <meshStandardMaterial color="#f0bf4e" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.41, 0.11]}>
          <boxGeometry args={[0.014, 0.11, 0.01]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.5} />
        </mesh>
        <mesh position={[0.04, 0.36, 0.11]} rotation-z={-1.1}>
          <boxGeometry args={[0.012, 0.085, 0.01]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.59, 0]}>
          <sphereGeometry args={[0.055, 14, 12]} />
          <meshStandardMaterial color="#f0bf4e" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[-0.18, 0.56, 0]}>
          <coneGeometry args={[0.035, 0.1, 10]} />
          <meshStandardMaterial color="#f0bf4e" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0.18, 0.56, 0]}>
          <coneGeometry args={[0.035, 0.1, 10]} />
          <meshStandardMaterial color="#f0bf4e" metalness={0.88} roughness={0.22} />
        </mesh>
      </group>
      {/* sparks */}
      <group ref={sparksRef}>
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} position={[0, 0.7, 0.62]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#ffb347' : '#ffe08a'} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* spare firewood */}
      <group position={[-1.95, 0, 0.35]}>
        {[
          [0, 0.12, 0],
          [0.19, 0.12, 0.02],
          [-0.17, 0.12, -0.02],
          [0.09, 0.31, 0],
          [-0.08, 0.31, 0.02],
          [0.01, 0.5, 0],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} rotation-z={Math.PI / 2} rotation-y={0.15 * (i % 3)}>
            <cylinderGeometry args={[0.085, 0.085, 0.52, 12]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#5a3a22' : '#6b482b'} roughness={0.9} />
          </mesh>
        ))}
      </group>
      {/* glow + flames */}
      <sprite position={[0, 0.95, 0.75]} scale={[1.4, 1.4, 1]}>
        <spriteMaterial
          ref={glowRef}
          map={glowTexture()}
          color="#ff7a2a"
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <FireFlames />
      <pointLight
        ref={fireLight}
        position={[0, 1.15, 1.15]}
        color="#ff8f3c"
        intensity={22}
        distance={14}
        decay={2}
      />
      {/* mantel garland */}
      {Array.from({ length: 15 }, (_, i) => {
        const t = i / 14;
        const x = -1.3 + t * 2.6;
        const y = 3.24 - Math.sin(t * Math.PI) * 0.16 + Math.sin(t * Math.PI * 5) * 0.03;
        return (
          <mesh key={i} position={[x, y, 0.9 - Math.sin(t * Math.PI) * 0.08]}>
            <sphereGeometry args={[0.11 - Math.abs(t - 0.5) * 0.045, 8, 7]} />
            <meshStandardMaterial color={i % 3 === 0 ? '#1c5a3c' : '#12452d'} roughness={0.85} />
          </mesh>
        );
      })}
      {[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map((x, i) => (
        <group key={i} position={[x, 3.26 - Math.cos((x / 1.3) * 1.2) * 0.03, 1.0]}>
          <mesh>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial
              color={['#d93c45', '#f6c453', '#3cb8e6', '#d93c45', '#f6c453', '#3cb8e6'][i]}
              roughness={0.22}
              metalness={0.45}
              emissive={['#d93c45', '#f6c453', '#3cb8e6'][i % 3]}
              emissiveIntensity={0.35}
            />
          </mesh>
        </group>
      ))}
      {/* stockings */}
      <Stocking x={-0.72} color="#b52e3a" />
      <Stocking x={0} color="#1f6a4b" />
      <Stocking x={0.72} color="#c73d49" />
      {/* candles on mantel */}
      {[-1.35, 1.35].map((x, i) => (
        <group key={i} position={[x, 3.33, 0.55]}>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.055, 0.07, 0.18, 12]} />
            <meshStandardMaterial color="#f2e3c2" roughness={0.7} />
          </mesh>
          <sprite position={[0, 0.25, 0]} scale={[0.5, 0.5, 1]}>
            <spriteMaterial
              map={glowTexture()}
              color="#ffc46b"
              transparent
              opacity={0.8}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
          <mesh position={[0, 0.22, 0]}>
            <coneGeometry args={[0.022, 0.09, 6]} />
            <meshBasicMaterial color="#ffd37a" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* framed royal crest above mantel */}
      <group position={[0, 5.55, 0.5]}>
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[1.95, 1.95, 0.12]} />
          <meshStandardMaterial color="#3a200f" roughness={0.5} metalness={0.2} />
        </mesh>
        {[
          [0, 0.93, 1.9, 0.13],
          [0, -0.93, 1.9, 0.13],
          [-0.9, 0, 0.13, 1.75],
          [0.9, 0, 0.13, 1.75],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.05]}>
            <boxGeometry args={[w, h, 0.1]} />
            <meshStandardMaterial
              color="#e2b04a"
              metalness={0.85}
              roughness={0.28}
              emissive="#6b4510"
              emissiveIntensity={0.35}
            />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[1.68, 1.68]} />
          <CrestPainting />
        </mesh>
        {/* corner rosettes */}
        {[
          [-0.9, 0.93],
          [0.9, 0.93],
          [-0.9, -0.93],
          [0.9, -0.93],
        ].map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.09]}>
            <sphereGeometry args={[0.095, 12, 10]} />
            <meshStandardMaterial color="#f6c453" metalness={0.9} roughness={0.22} />
          </mesh>
        ))}
      </group>
      {/* nutcracker toy on the hearth */}
      <Nutcracker position={[-1.32, 0.2, 1.18]} rotationY={0.15} />
      {/* wall sconces around crest */}
      {[-1.45, 1.45].map((x, i) => (
        <group key={i} position={[x, 5.5, 0.45]}>
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[0.12, 0.34, 0.08]} />
            <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.22, 0.16]}>
            <cylinderGeometry args={[0.045, 0.06, 0.18, 10]} />
            <meshStandardMaterial color="#f3e6ca" roughness={0.7} />
          </mesh>
          <sprite position={[0, 0.38, 0.18]} scale={[0.8, 0.8, 1]}>
            <spriteMaterial
              map={glowTexture()}
              color="#ffca7a"
              transparent
              opacity={0.75}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
          <pointLight position={[0, 0.4, 0.4]} color="#ffcf8a" intensity={9} distance={6} decay={2} />
        </group>
      ))}
    </group>
  );
}

function CrestPainting() {
  const texture = useTexture('/clan/crest-festive.webp');
  return (
    <meshStandardMaterial
      map={texture}
      roughness={0.5}
      metalness={0.15}
      emissive="#ffffff"
      emissiveMap={texture}
      emissiveIntensity={0.22}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Window, walls, toys, mini tree                                      */
/* ------------------------------------------------------------------ */

function WindowView() {
  const viewTexture = useMemo(makeWindowTexture, []);
  return (
    <group position={[-4.95, 6.15, -6.94]}>
      <mesh>
        <planeGeometry args={[2.2, 3.25]} />
        <meshBasicMaterial map={viewTexture} toneMapped={false} />
      </mesh>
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

function Nutcracker({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation-y={rotationY} scale={1.15}>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[0.13, 0.16, 0.11]} />
        <meshStandardMaterial color="#1e2b52" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.24, 12]} />
        <meshStandardMaterial color="#b32c38" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.28, 0.06]}>
        <boxGeometry args={[0.11, 0.16, 0.1]} />
        <meshStandardMaterial color="#e0b24c" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <sphereGeometry args={[0.1, 14, 12]} />
        <meshStandardMaterial color="#f1c9a5" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.45, 0.09]}>
        <sphereGeometry args={[0.034, 8, 8]} />
        <meshStandardMaterial color="#d33a45" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.57, 0]}>
        <cylinderGeometry args={[0.075, 0.095, 0.18, 12]} />
        <meshStandardMaterial color="#151a35" roughness={0.6} />
      </mesh>
      <mesh position={[0.13, 0.34, 0]} rotation-z={-0.5}>
        <boxGeometry args={[0.045, 0.22, 0.045]} />
        <meshStandardMaterial color="#b32c38" roughness={0.6} />
      </mesh>
      <mesh position={[-0.13, 0.34, 0]} rotation-z={0.5}>
        <boxGeometry args={[0.045, 0.22, 0.045]} />
        <meshStandardMaterial color="#b32c38" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color="#f6c453" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

function ToyTrain({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation-y={rotationY} scale={1.05}>
      {/* engine */}
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[0.36, 0.16, 0.18]} />
        <meshStandardMaterial color="#1f5c9e" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh position={[-0.09, 0.3, 0]}>
        <boxGeometry args={[0.17, 0.17, 0.17]} />
        <meshStandardMaterial color="#b32c38" roughness={0.45} />
      </mesh>
      <mesh position={[0.11, 0.3, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.16, 10]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.7} roughness={0.3} />
      </mesh>
      {[-0.12, 0.1].map((x) => (
        <mesh key={x} position={[x, 0.07, 0.09]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.055, 0.055, 0.035, 12]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      {/* wagon with gift */}
      <mesh position={[0.42, 0.14, 0]}>
        <boxGeometry args={[0.28, 0.12, 0.17]} />
        <meshStandardMaterial color="#1f7a5a" roughness={0.5} />
      </mesh>
      <mesh position={[0.42, 0.2, 0.08]}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 16]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0.42, 0.25, 0]}>
        <boxGeometry args={[0.14, 0.12, 0.14]} />
        <meshStandardMaterial color="#c73d49" roughness={0.5} />
      </mesh>
      {[0.34, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.07, 0.09]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.04, 0.04, 0.03, 10]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function ToyDoll({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.11, 0]}>
        <sphereGeometry args={[0.11, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.075, 14, 12]} />
        <meshStandardMaterial color="#f2d2b6" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <sphereGeometry args={[0.075, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#e2b04a" roughness={0.5} metalness={0.3} />
      </mesh>
    </group>
  );
}

function SideShelf() {
  const shelfY = [2.6, 4.2, 5.8];
  return (
    <group>
      {shelfY.map((y) => (
        <group key={y}>
          <mesh position={[8.38, y, -2.4]}>
            <boxGeometry args={[0.55, 0.12, 3.2]} />
            <meshStandardMaterial color="#4a2c18" roughness={0.6} />
          </mesh>
          {[-3.5, -1.3].map((z) => (
            <mesh key={z} position={[8.55, y - 0.25, z]}>
              <boxGeometry args={[0.12, 0.4, 0.12]} />
              <meshStandardMaterial color="#2f1a0d" roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      {/* toys on shelves, facing into the room */}
      <Nutcracker position={[8.2, 2.66, -3.35]} rotationY={-Math.PI / 2} />
      <ToyTrain position={[8.18, 4.26, -2.85]} rotationY={-Math.PI / 2} />
      <ToyDoll position={[8.2, 4.26, -1.75]} color="#b32c38" />
      <ToyDoll position={[8.2, 4.26, -1.42]} color="#1f6a4b" />
      <mesh position={[8.2, 5.92, -3.15]}>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color="#c73d49" roughness={0.5} />
      </mesh>
      <mesh position={[8.2, 5.92, -3.15]}>
        <boxGeometry args={[0.32, 0.07, 0.32]} />
        <meshStandardMaterial color="#f6c453" metalness={0.7} roughness={0.3} />
      </mesh>
      <ToyDoll position={[8.2, 5.86, -2.35]} color="#3d6bb5" />
      <Nutcracker position={[8.2, 5.66, -1.65]} rotationY={-Math.PI / 2} />
    </group>
  );
}

function MiniGift({
  position,
  size,
  color,
  ribbon,
  rotationY = 0,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  ribbon: string;
  rotationY?: number;
}) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.1} />
      </mesh>
      <mesh>
        <boxGeometry args={[w * 0.18, h + 0.012, d + 0.012]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh>
        <boxGeometry args={[w + 0.012, h + 0.012, d * 0.18]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.7} />
      </mesh>
    </group>
  );
}

function FloorAndWalls() {
  const wallTexture = useMemo(makeWoodWallTexture, []);
  const rugTexture = useMemo(makeRugTexture, []);
  const columns = useMemo(() => {
    const list: Array<{ x: number; color: string }> = [];
    const colors = ['#4b2e1b', '#553522', '#432917', '#5a3a25', '#4e311d'];
    const count = 10;
    for (let i = 0; i < count; i++) {
      list.push({ x: -7.65 + i * 1.7, color: colors[i % colors.length] });
    }
    return list;
  }, []);

  return (
    <group>
      {/* plank floor */}
      {columns.map((col, i) => (
        <mesh key={i} position={[col.x, -0.05, -0.8]}>
          <boxGeometry args={[1.66, 0.1, 12.8]} />
          <meshStandardMaterial color={col.color} roughness={0.62} metalness={0.04} />
        </mesh>
      ))}
      {/* rug under the main tree */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.022, 0]}>
        <circleGeometry args={[3.35, 64]} />
        <meshStandardMaterial map={rugTexture} roughness={0.9} />
      </mesh>
      {/* back wall */}
      <mesh position={[0, 4.7, -7.15]}>
        <boxGeometry args={[17.8, 9.4, 0.3]} />
        <meshStandardMaterial map={wallTexture} roughness={0.82} />
      </mesh>
      {/* side walls */}
      {[-8.85, 8.85].map((x, i) => (
        <mesh key={i} position={[x, 4.7, -1.2]}>
          <boxGeometry args={[0.3, 9.4, 12.2]} />
          <meshStandardMaterial map={wallTexture} roughness={0.82} />
        </mesh>
      ))}
      {/* ceiling + beams */}
      <mesh position={[0, 9.35, -1.0]}>
        <boxGeometry args={[17.8, 0.25, 12.2]} />
        <meshStandardMaterial color="#2a180c" roughness={0.9} />
      </mesh>
      {[-6.5, -3.25, 0, 3.25, 6.5].map((x) => (
        <mesh key={x} position={[x, 9.12, -1.0]}>
          <boxGeometry args={[0.3, 0.32, 12.2]} />
          <meshStandardMaterial color="#321d0e" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 9.12, -4.4]}>
        <boxGeometry args={[17.6, 0.3, 0.3]} />
        <meshStandardMaterial color="#321d0e" roughness={0.85} />
      </mesh>
      {/* wall pilasters */}
      {[-7.9, -2.2, 2.2, 7.9].map((x) => (
        <mesh key={x} position={[x, 4.65, -6.92]}>
          <boxGeometry args={[0.32, 9.3, 0.18]} />
          <meshStandardMaterial color="#2c190d" roughness={0.85} />
        </mesh>
      ))}
      {/* baseboards */}
      <mesh position={[0, 0.2, -6.92]}>
        <boxGeometry args={[17.6, 0.4, 0.16]} />
        <meshStandardMaterial color="#2a170c" roughness={0.8} />
      </mesh>
      {/* wall rail */}
      <mesh position={[0, 3.3, -6.95]}>
        <boxGeometry args={[17.6, 0.16, 0.12]} />
        <meshStandardMaterial color="#2f1b0e" roughness={0.8} />
      </mesh>
      {/* garland swags along the top of the back wall */}
      {[-5.2, 0, 5.2].map((cx, idx) => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          const x = cx - 2.4 + t * 4.8;
          const y = 8.45 - Math.sin(t * Math.PI) * 0.55;
          pts.push(new THREE.Vector3(x, y, -6.8));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        return (
          <group key={idx}>
            <mesh>
              <tubeGeometry args={[curve, 24, 0.11, 8, false]} />
              <meshStandardMaterial color="#164530" roughness={0.85} />
            </mesh>
            {[0.2, 0.4, 0.6, 0.8].map((t, i) => {
              const p = curve.getPoint(t);
              return (
                <mesh key={i} position={[p.x, p.y - 0.14, p.z + 0.06]}>
                  <sphereGeometry args={[0.075, 10, 10]} />
                  <meshStandardMaterial
                    color={['#d93c45', '#f6c453', '#3cb8e6'][(i + idx) % 3]}
                    roughness={0.25}
                    metalness={0.4}
                    emissive={['#d93c45', '#f6c453', '#3cb8e6'][(i + idx) % 3]}
                    emissiveIntensity={0.32}
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

function Wreath() {
  return (
    <group position={[-8.64, 5.8, -1.2]} rotation-y={Math.PI / 2}>
      <mesh>
        <torusGeometry args={[0.5, 0.14, 12, 36]} />
        <meshStandardMaterial color="#154b33" roughness={0.82} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.12]}>
            <sphereGeometry args={[0.06, 9, 9]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#d93c45' : '#f6c453'}
              roughness={0.25}
              metalness={0.4}
              emissive={i % 2 === 0 ? '#d93c45' : '#f6c453'}
              emissiveIntensity={0.3}
            />
          </mesh>
        );
      })}
      <mesh position={[0, -0.5, 0.15]} rotation-z={Math.PI / 4}>
        <boxGeometry args={[0.26, 0.26, 0.08]} />
        <meshStandardMaterial color="#c9283a" roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.5, 0.15]} rotation-z={-Math.PI / 4}>
        <boxGeometry args={[0.26, 0.26, 0.08]} />
        <meshStandardMaterial color="#c9283a" roughness={0.55} />
      </mesh>
    </group>
  );
}

function BackShelf() {
  return (
    <group position={[7.28, 0, -6.52]}>
      {[-0.98, 0.98].map((x) => (
        <mesh key={x} position={[x, 3.1, 0]}>
          <boxGeometry args={[0.14, 5.5, 0.46]} />
          <meshStandardMaterial color="#3c2211" roughness={0.65} />
        </mesh>
      ))}
      {[2.25, 3.7, 5.15].map((y) => (
        <mesh key={y} position={[0, y, 0.02]}>
          <boxGeometry args={[2.1, 0.12, 0.5]} />
          <meshStandardMaterial color="#4b2c18" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 5.75, 0.03]}>
        <boxGeometry args={[2.26, 0.16, 0.56]} />
        <meshStandardMaterial color="#321b0e" roughness={0.65} />
      </mesh>
      <Nutcracker position={[-0.58, 2.32, 0.04]} rotationY={0.12} />
      <ToyDoll position={[0.02, 2.3, 0.06]} color="#c73d49" />
      <ToyDoll position={[0.38, 2.3, 0.06]} color="#1f6a4b" />
      <MiniGift
        position={[0.68, 2.43, 0.03]}
        size={[0.28, 0.26, 0.28]}
        color="#5b4aa8"
        ribbon="#f6c453"
        rotationY={0.3}
      />
      <ToyTrain position={[0.08, 3.78, 0.03]} rotationY={0.02} />
      <Nutcracker position={[-0.62, 5.22, 0.04]} rotationY={-0.08} />
      <ToyDoll position={[0.05, 5.22, 0.06]} color="#3d6bb5" />
      <MiniGift
        position={[0.62, 5.35, 0.02]}
        size={[0.3, 0.28, 0.3]}
        color="#b9313f"
        ribbon="#f6c453"
        rotationY={-0.25}
      />
    </group>
  );
}

function FloorToys() {
  return (
    <group>
      <ToyTrain position={[-2.95, 0.08, 1.35]} rotationY={0.85} />
      <ToyDoll position={[-2.35, 0.1, 2.05]} color="#c73d49" />
      <ToyDoll position={[-1.95, 0.1, 2.2]} color="#1f6a4b" />
      <MiniGift
        position={[-4.15, 0.18, -1.35]}
        size={[0.42, 0.36, 0.42]}
        color="#5b4aa8"
        ribbon="#f6c453"
        rotationY={0.4}
      />
      <MiniGift
        position={[-3.72, 0.14, -0.75]}
        size={[0.32, 0.28, 0.32]}
        color="#b9313f"
        ribbon="#f3d9a4"
        rotationY={-0.35}
      />
    </group>
  );
}

function Bookcase() {
  const books = useMemo(() => {
    const rnd = (() => {
      let seed = 1977;
      return () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
    })();
    const colors = ['#8f2430', '#1f5a46', '#b8863b', '#2f4a78', '#6a3f7a', '#c9b28a', '#7a2d1f', '#356b6b'];
    const shelves = [0.56, 1.62, 2.68, 3.74, 4.8];
    const rows: Array<{ x: number; y: number; w: number; h: number; d: number; color: string; rot: number }> = [];
    shelves.forEach((sy, si) => {
      let x = -0.82;
      while (x < 0.75) {
        if (si === 2 && x > -0.2 && x < 0.32) {
          x += 0.5;
          continue;
        }
        const w = 0.07 + rnd() * 0.06;
        const h = 0.36 + rnd() * 0.16;
        rows.push({
          x: x + w / 2,
          y: sy + h / 2,
          w,
          h,
          d: 0.24 + rnd() * 0.06,
          color: colors[Math.floor(rnd() * colors.length)],
          rot: rnd() < 0.15 ? (rnd() - 0.5) * 0.2 : 0,
        });
        x += w + 0.012;
      }
    });
    return rows;
  }, []);

  return (
    <group position={[-7.42, 0, -6.62]}>
      <mesh position={[0, 2.75, -0.16]}>
        <boxGeometry args={[1.94, 5.35, 0.08]} />
        <meshStandardMaterial color="#2f1a0d" roughness={0.8} />
      </mesh>
      {[-0.97, 0.97].map((x) => (
        <mesh key={x} position={[x, 2.75, 0.04]}>
          <boxGeometry args={[0.14, 5.5, 0.52]} />
          <meshStandardMaterial color="#3f2311" roughness={0.7} />
        </mesh>
      ))}
      {[0.3, 1.36, 2.42, 3.48, 4.54, 5.42].map((y) => (
        <mesh key={y} position={[0, y, 0.04]}>
          <boxGeometry args={[2.08, 0.13, 0.55]} />
          <meshStandardMaterial color="#4a2b16" roughness={0.62} />
        </mesh>
      ))}
      <mesh position={[0, 5.56, 0.02]}>
        <boxGeometry args={[2.22, 0.18, 0.62]} />
        <meshStandardMaterial color="#321b0d" roughness={0.65} />
      </mesh>
      {books.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, 0.06]} rotation-z={b.rot}>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial color={b.color} roughness={0.75} />
        </mesh>
      ))}
      {/* toy / keepsake in the middle shelf */}
      <MiniGift
        position={[0.05, 2.68, 0.07]}
        size={[0.34, 0.3, 0.3]}
        color="#b9313f"
        ribbon="#f6c453"
        rotationY={0.2}
      />
      <ToyDoll position={[0.28, 2.58, 0.08]} color="#e2b04a" />
      <mesh position={[-0.62, 5.08, 0.08]}>
        <sphereGeometry args={[0.18, 16, 14]} />
        <meshStandardMaterial color="#2f6f8f" roughness={0.5} />
      </mesh>
      <mesh position={[0.6, 5.06, 0.08]}>
        <cylinderGeometry args={[0.13, 0.13, 0.18, 16]} />
        <meshStandardMaterial color="#d7a13a" roughness={0.45} metalness={0.2} />
      </mesh>
      <pointLight position={[0, 2.8, 0.8]} color="#ffcf8f" intensity={6} distance={6} decay={2} />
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

let cachedLetterTex: THREE.CanvasTexture | null = null;
function letterTexture(): THREE.CanvasTexture {
  if (cachedLetterTex) return cachedLetterTex;
  cachedLetterTex = makeCanvasTexture(512, 352, (ctx, w, h) => {
    ctx.fillStyle = '#f3e4c2';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(160,110,55,0.10)';
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.arc((i * 97) % w, (i * 173) % h, 12 + (i % 4) * 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#c7a877';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = 'rgba(160,115,60,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.fillStyle = '#3d2412';
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('Письмо Деду Морозу', w / 2, 76);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4b2d18';
    ctx.font = '27px Georgia, serif';
    const lines = [
      'Здравствуй, Дедушка Мороз!',
      'Пусть в новом году будет тепло,',
      'здоровье и много радостных',
      'встреч. А ещё — снега и чудес!',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 52, 132 + i * 42));
    ctx.textAlign = 'right';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('твои друзья', w - 58, 308);
    // red wax seal
    ctx.fillStyle = '#a51f2b';
    ctx.beginPath();
    ctx.arc(w - 72, h - 70, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2b04a';
    ctx.beginPath();
    ctx.arc(w - 72, h - 70, 13, 0, Math.PI * 2);
    ctx.fill();
  });
  return cachedLetterTex;
}

/** Chieftain (red-bearded Chivalry 2 infantryman reference) in a Ded Moroz costume reading wish letters in the armchair. */
function DedMorozChieftain() {
  const headRef = useRef<THREE.Group>(null);
  const letterGroup = useRef<THREE.Group>(null);
  const tex = useMemo(letterTexture, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (headRef.current) {
      headRef.current.rotation.x = 0.13 + Math.sin(t * 0.85) * 0.032;
      headRef.current.rotation.z = Math.sin(t * 0.5) * 0.02;
    }
    if (letterGroup.current) {
      letterGroup.current.rotation.x = -0.5 + Math.sin(t * 0.7) * 0.04;
    }
  });

  const RED = { color: '#b02231', roughness: 0.62, metalness: 0.03, clearcoat: 0.25, clearcoatRoughness: 0.4 } as const;
  const RED_DARK = { color: '#8b1825', roughness: 0.7, metalness: 0.02 } as const;
  const FUR = { color: '#f6f1e6', roughness: 0.92, metalness: 0 } as const;
  const SKIN = { color: '#f0c7a5', roughness: 0.58 } as const;
  const ROSE = { color: '#da8a7c', roughness: 0.7 } as const;
  const BEARD = { color: '#b84512', roughness: 0.84 } as const;
  const BEARD_LIGHT = { color: '#dd6a22', roughness: 0.82 } as const;
  const FROST = { color: '#f3d9c4', roughness: 0.86 } as const;
  const STEEL = { color: '#adb8c6', roughness: 0.32, metalness: 0.82, clearcoat: 0.35, clearcoatRoughness: 0.22 } as const;
  const STEEL_DARK = { color: '#6b7788', roughness: 0.42, metalness: 0.74 } as const;
  const DARK = { color: '#251810', roughness: 0.7 } as const;
  const BOOT = { color: '#2c1c13', roughness: 0.66 } as const;
  const GOLD = { color: '#f0bf4e', roughness: 0.25, metalness: 0.85, emissive: '#7a4a10', emissiveIntensity: 0.25 } as const;

  return (
    <group position={[0, 0, 0]}>
      {/* coat body, belly, front fur strip, belt */}
      <mesh position={[0, 1.08, -0.08]} scale={[0.4, 0.46, 0.32]}>
        <sphereGeometry args={[1, 24, 20]} />
        <meshPhysicalMaterial {...RED} />
      </mesh>
      <mesh position={[0, 1.05, 0.03]} scale={[0.36, 0.4, 0.3]}>
        <sphereGeometry args={[1, 24, 20]} />
        <meshPhysicalMaterial {...RED} />
      </mesh>
      <mesh position={[0, 1.12, 0.17]}>
        <boxGeometry args={[0.13, 0.58, 0.08]} />
        <meshPhysicalMaterial {...FUR} />
      </mesh>
      <mesh position={[0, 0.87, 0.04]}>
        <cylinderGeometry args={[0.385, 0.41, 0.12, 24]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.87, 0.4]}>
        <boxGeometry args={[0.16, 0.16, 0.06]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      {/* fur collar */}
      <mesh position={[0, 1.43, -0.03]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.25, 0.085, 12, 32]} />
        <meshPhysicalMaterial {...FUR} />
      </mesh>
      {/* red coat skirt draped over lap */}
      <mesh position={[0, 0.72, 0.2]} scale={[0.34, 0.24, 0.44]}>
        <sphereGeometry args={[1, 22, 18]} />
        <meshPhysicalMaterial {...RED} />
      </mesh>
      <mesh position={[0, 0.66, 0.49]}>
        <boxGeometry args={[0.64, 0.17, 0.1]} />
        <meshPhysicalMaterial {...FUR} />
      </mesh>
      {[-0.24, 0, 0.24].map((x) => (
        <mesh key={x} position={[x, 0.5, 0.45]}>
          <coneGeometry args={[0.07, 0.22, 10]} />
          <meshPhysicalMaterial {...FUR} />
        </mesh>
      ))}
      {/* legs and boots */}
      {[-0.17, 0.17].map((x) => (
        <group key={x}>
          <Limb a={[x, 0.7, 0.34]} b={[x, 0.38, 0.43]} r0={0.1} r1={0.085}>
            <meshStandardMaterial color="#3a2418" roughness={0.82} />
          </Limb>
          <mesh position={[x, 0.25, 0.47]}>
            <boxGeometry args={[0.2, 0.22, 0.34]} />
            <meshStandardMaterial {...BOOT} />
          </mesh>
          <mesh position={[x, 0.35, 0.6]}>
            <boxGeometry args={[0.2, 0.14, 0.18]} />
            <meshStandardMaterial {...BOOT} />
          </mesh>
        </group>
      ))}
      {/* arms holding letter */}
      {[-1, 1].map((side) => {
        const sx = side * 0.33;
        const ex = side * 0.4;
        const hx = side * 0.2;
        return (
          <group key={side}>
            <mesh position={[sx, 1.25, -0.03]}>
              <sphereGeometry args={[0.155, 18, 14]} />
              <meshPhysicalMaterial {...RED} />
            </mesh>
            <Limb a={[sx, 1.24, -0.03]} b={[ex, 1.02, 0.13]} r0={0.125} r1={0.105}>
              <meshPhysicalMaterial {...RED} />
            </Limb>
            <mesh position={[ex, 1.02, 0.13]}>
              <sphereGeometry args={[0.105, 16, 12]} />
              <meshPhysicalMaterial {...RED_DARK} />
            </mesh>
            <Limb a={[ex, 1.02, 0.13]} b={[hx, 0.99, 0.29]} r0={0.105} r1={0.09}>
              <meshPhysicalMaterial {...RED} />
            </Limb>
            <mesh position={[side * 0.255, 1.0, 0.245]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.095, 0.045, 10, 24]} />
              <meshPhysicalMaterial {...FUR} />
            </mesh>
            <mesh position={[hx, 0.99, 0.31]}>
              <sphereGeometry args={[0.068, 14, 12]} />
              <meshStandardMaterial {...SKIN} />
            </mesh>
          </group>
        );
      })}
      {/* steel chieftain pauldrons with gold rim over the Ded Moroz coat */}
      {[-0.35, 0.35].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.3, -0.04]} scale={[1.2, 0.78, 1.08]}>
            <sphereGeometry args={[0.16, 18, 14]} />
            <meshPhysicalMaterial {...STEEL} />
          </mesh>
          <mesh position={[x * 1.08, 1.19, -0.03]} scale={[1.08, 0.5, 1.05]}>
            <sphereGeometry args={[0.15, 16, 12]} />
            <meshPhysicalMaterial {...STEEL_DARK} />
          </mesh>
          <mesh position={[x, 1.255, -0.04]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.138, 0.02, 8, 26]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        </group>
      ))}
      {/* wish letter */}
      <group ref={letterGroup} position={[0, 1.06, 0.36]} rotation-x={-0.5}>
        <mesh>
          <boxGeometry args={[0.44, 0.3, 0.014]} />
          <meshStandardMaterial map={tex} roughness={0.85} metalness={0} />
        </mesh>
        <mesh position={[0, 0, -0.011]}>
          <boxGeometry args={[0.45, 0.31, 0.006]} />
          <meshStandardMaterial color="#d9c49b" roughness={0.9} />
        </mesh>
      </group>
      {/* head with ginger beard, round glasses and Ded Moroz hat */}
      <group ref={headRef} position={[0, 1.67, -0.06]} rotation-x={0.13}>
        {/* bright ginger hair back & shoulder-length side locks */}
        <mesh position={[0, 0.01, -0.09]} scale={[1.05, 1.0, 0.66]}>
          <sphereGeometry args={[0.2, 22, 18]} />
          <meshStandardMaterial {...BEARD} />
        </mesh>
        {[-0.165, 0.165].map((x) => (
          <group key={x}>
            <mesh position={[x, -0.04, -0.02]} scale={[0.65, 1.3, 0.8]}>
              <sphereGeometry args={[0.11, 16, 14]} />
              <meshStandardMaterial {...BEARD} />
            </mesh>
            <mesh position={[x * 1.08, -0.18, -0.01]} scale={[0.55, 1.25, 0.65]}>
              <sphereGeometry args={[0.095, 14, 12]} />
              <meshStandardMaterial {...BEARD_LIGHT} />
            </mesh>
          </group>
        ))}
        {/* face */}
        <mesh position={[0, 0.04, 0.015]} scale={[1, 1.06, 0.98]}>
          <sphereGeometry args={[0.19, 28, 24]} />
          <meshStandardMaterial {...SKIN} />
        </mesh>
        {[-0.18, 0.18].map((x) => (
          <mesh key={x} position={[x, 0.04, 0]} scale={[0.5, 0.9, 0.75]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial {...SKIN} />
          </mesh>
        ))}
        {[-0.1, 0.1].map((x) => (
          <mesh key={x} position={[x, -0.02, 0.155]} scale={[1, 0.72, 0.38]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial {...ROSE} transparent opacity={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0.195]}>
          <sphereGeometry args={[0.045, 14, 12]} />
          <meshStandardMaterial {...ROSE} />
        </mesh>
        {/* eyes looking down */}
        {[-0.07, 0.07].map((x) => (
          <mesh key={x} position={[x, 0.065, 0.178]}>
            <sphereGeometry args={[0.025, 12, 10]} />
            <meshStandardMaterial color="#2a1a12" roughness={0.35} />
          </mesh>
        ))}
        {/* reading glasses */}
        {[-0.075, 0.075].map((x) => (
          <mesh key={x} position={[x, 0.07, 0.195]}>
            <torusGeometry args={[0.062, 0.011, 8, 26]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}
        <mesh position={[0, 0.075, 0.2]}>
          <boxGeometry args={[0.07, 0.012, 0.02]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.155, 0.075, 0.14]} rotation-y={side * 0.9}>
            <boxGeometry args={[0.11, 0.012, 0.012]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}
        {/* ginger eyebrows */}
        {[-0.075, 0.075].map((x) => (
          <mesh key={x} position={[x, 0.125, 0.175]} rotation-z={x > 0 ? -0.18 : 0.18}>
            <boxGeometry args={[0.075, 0.022, 0.025]} />
            <meshStandardMaterial {...BEARD_LIGHT} />
          </mesh>
        ))}
        {/* big bright ginger beard with frosted locks */}
        <mesh position={[0, -0.19, 0.1]} scale={[1.18, 1.42, 0.8]}>
          <sphereGeometry args={[0.18, 24, 20]} />
          <meshStandardMaterial {...BEARD} />
        </mesh>
        {[-0.125, 0.125].map((x) => (
          <mesh key={x} position={[x, -0.17, 0.1]} scale={[0.85, 1.3, 0.78]}>
            <sphereGeometry args={[0.12, 18, 14]} />
            <meshStandardMaterial {...BEARD} />
          </mesh>
        ))}
        {[-0.06, 0.06].map((x) => (
          <mesh key={x} position={[x, -0.31, 0.155]} scale={[0.55, 1.25, 0.5]}>
            <sphereGeometry args={[0.11, 16, 14]} />
            <meshStandardMaterial {...BEARD_LIGHT} />
          </mesh>
        ))}
        <mesh position={[0, -0.39, 0.08]} scale={[0.7, 1.4, 0.6]}>
          <sphereGeometry args={[0.13, 18, 14]} />
          <meshStandardMaterial {...BEARD} />
        </mesh>
        {[-0.09, -0.03, 0.03, 0.09].map((x, i) => (
          <mesh key={i} position={[x, -0.27 - (i === 1 || i === 2 ? 0.08 : 0), 0.18]} scale={[0.38, 1.35, 0.35]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial {...(i === 1 ? FROST : BEARD_LIGHT)} />
          </mesh>
        ))}
        {/* moustache */}
        {[-0.06, 0.06].map((x) => (
          <mesh key={x} position={[x, -0.035, 0.195]} rotation-z={x > 0 ? -0.3 : 0.3} scale={[1.3, 0.58, 0.6]}>
            <sphereGeometry args={[0.062, 14, 12]} />
            <meshStandardMaterial {...BEARD_LIGHT} />
          </mesh>
        ))}
        {/* Ded Moroz hat */}
        <group position={[0.02, 0.18, 0.015]} rotation-z={-0.1}>
          <mesh rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.17, 0.055, 12, 32]} />
            <meshPhysicalMaterial {...FUR} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17]}>
                <sphereGeometry args={[0.065, 12, 10]} />
                <meshPhysicalMaterial {...FUR} />
              </mesh>
            );
          })}
          <mesh position={[0.02, 0.2, 0]}>
            <coneGeometry args={[0.16, 0.38, 24]} />
            <meshPhysicalMaterial {...RED} />
          </mesh>
          <mesh position={[0.145, 0.385, 0]}>
            <sphereGeometry args={[0.075, 16, 14]} />
            <meshPhysicalMaterial {...FUR} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function Armchair() {
  return (
    <group position={[-4.45, 0, -1.75]} rotation-y={0.55}>
      {/* legs */}
      {[
        [-0.44, 0.16, 0.32],
        [0.44, 0.16, 0.32],
        [-0.44, 0.16, -0.32],
        [0.44, 0.16, -0.32],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <cylinderGeometry args={[0.055, 0.045, 0.32, 12]} />
          <meshStandardMaterial color="#2b170b" roughness={0.6} />
        </mesh>
      ))}
      {/* base + seat */}
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[1.08, 0.3, 0.95]} />
        <meshStandardMaterial color="#15543b" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.57, 0.05]} rotation-x={-0.04}>
        <boxGeometry args={[0.78, 0.17, 0.72]} />
        <meshStandardMaterial color="#1d6748" roughness={0.86} />
      </mesh>
      {/* backrest */}
      <mesh position={[0, 1.06, -0.38]}>
        <boxGeometry args={[1.02, 1.18, 0.24]} />
        <meshStandardMaterial color="#15543b" roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.66, -0.38]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.14, 0.14, 1.04, 20]} />
        <meshStandardMaterial color="#113f2d" roughness={0.82} />
      </mesh>
      {/* tufted buttons */}
      {[-0.28, 0, 0.28].map((x) =>
        [0.92, 1.22].map((y) => (
          <mesh key={`${x}-${y}`} position={[x, y, -0.25]}>
            <sphereGeometry args={[0.032, 10, 8]} />
            <meshStandardMaterial color="#0b2e20" roughness={0.65} />
          </mesh>
        )),
      )}
      {/* armrests */}
      {[-0.58, 0.58].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.76, 0]}>
            <boxGeometry args={[0.2, 0.5, 0.88]} />
            <meshStandardMaterial color="#17503a" roughness={0.84} />
          </mesh>
          <mesh position={[x, 1.0, 0]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.135, 0.135, 0.92, 18]} />
            <meshStandardMaterial color="#1e6a4b" roughness={0.82} />
          </mesh>
          <mesh position={[x, 0.97, 0.46]}>
            <sphereGeometry args={[0.135, 14, 12]} />
            <meshStandardMaterial color="#1e6a4b" roughness={0.82} />
          </mesh>
        </group>
      ))}
      {/* gilt trim on the green armchair */}
      <mesh position={[0, 1.58, -0.255]}>
        <boxGeometry args={[0.98, 0.028, 0.035]} />
        <meshPhysicalMaterial color="#e2b04a" metalness={0.85} roughness={0.28} emissive="#6b3f07" emissiveIntensity={0.25} />
      </mesh>
      {[-0.58, 0.58].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.87, 0.465]}>
            <sphereGeometry args={[0.05, 12, 10]} />
            <meshPhysicalMaterial color="#e2b04a" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[x, 0.74, 0.445]}>
            <sphereGeometry args={[0.036, 10, 8]} />
            <meshPhysicalMaterial color="#e2b04a" metalness={0.85} roughness={0.28} />
          </mesh>
        </group>
      ))}
      {[-0.3, 0, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.65, 0.45]}>
          <sphereGeometry args={[0.028, 10, 8]} />
          <meshPhysicalMaterial color="#e2b04a" metalness={0.85} roughness={0.28} />
        </mesh>
      ))}
      <DedMorozChieftain />
    </group>
  );
}

function SideTable() {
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
        {[
          [0.03, 0.25, 0],
          [0.08, 0.32, 0],
          [0.04, 0.39, 0],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[0.035 + i * 0.014, 10, 8]} />
            <meshBasicMaterial color="#f4efe6" transparent opacity={0.22} depthWrite={false} />
          </mesh>
        ))}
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

function FloorLamp() {
  const lightRef = useRef<THREE.PointLight>(null);
  return (
    <group position={[-5.75, 0, -0.55]}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.28, 0.34, 0.12, 24]} />
        <meshStandardMaterial color="#3a220f" roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.028, 0.04, 1.6, 12]} />
        <meshStandardMaterial color="#b9863a" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.2, 0.34, 0.42, 28, 1, true]} />
        <meshStandardMaterial
          color="#f2dfb8"
          roughness={0.85}
          side={THREE.DoubleSide}
          emissive="#ffbf66"
          emissiveIntensity={0.55}
        />
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <sphereGeometry args={[0.11, 16, 12]} />
        <meshBasicMaterial color="#ffe0a0" toneMapped={false} />
      </mesh>
      <sprite position={[0, 1.9, 0]} scale={[1.9, 1.9, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc16f"
          transparent
          opacity={0.4}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <pointLight ref={lightRef} position={[0, 1.95, 0.1]} color="#ffc57c" intensity={11} distance={8} decay={2} />
    </group>
  );
}

function WarmLighting() {
  return (
    <group>
      <pointLight position={[-5.2, 3.6, -2.2]} color="#ffd7a0" intensity={10} distance={10} decay={2} />
      <pointLight position={[6.6, 4.2, -3.0]} color="#ffd2a0" intensity={12} distance={11} decay={2} />
      <pointLight position={[0, 7.3, 1.2]} color="#ffd9a8" intensity={18} distance={16} decay={2} />
      <pointLight position={[0, 3.3, -6.2]} color="#7aa7e8" intensity={8} distance={10} decay={2} />
    </group>
  );
}

function FestiveChieftainWeapon() {
  const bladeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.02, 0.19);
    shape.lineTo(0.36, 0.34);
    shape.quadraticCurveTo(0.54, 0.12, 0.46, -0.04);
    shape.quadraticCurveTo(0.42, -0.24, 0.25, -0.2);
    shape.lineTo(0.02, -0.1);
    shape.lineTo(0.02, 0.19);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.0225);
    return geo;
  }, []);
  useEffect(() => () => bladeGeo.dispose(), [bladeGeo]);
  return (
    <group position={[-6.15, 0, -6.32]} rotation-y={0.28} rotation-x={-0.17} rotation-z={0.06}>
      {/* long festive green shaft with red ribbon wraps */}
      <mesh position={[0, 1.28, 0]}>
        <cylinderGeometry args={[0.032, 0.04, 2.56, 14]} />
        <meshStandardMaterial color="#1d5c3c" roughness={0.6} metalness={0.08} />
      </mesh>
      {[0.22, 0.55, 0.92, 1.4, 1.78, 2.12].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation-z={i % 2 === 0 ? 0.35 : -0.35}>
          <cylinderGeometry args={[0.044, 0.044, 0.08, 12]} />
          <meshStandardMaterial color="#c02534" roughness={0.56} />
        </mesh>
      ))}
      {[0.3, 1.02, 2.32].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.06, 14]} />
          <meshPhysicalMaterial color="#e2b04a" metalness={0.85} roughness={0.28} emissive="#6b3f07" emissiveIntensity={0.25} />
        </mesh>
      ))}
      {/* butt spike */}
      <mesh position={[0, 0.02, 0]} rotation-x={Math.PI}>
        <coneGeometry args={[0.045, 0.16, 10]} />
        <meshPhysicalMaterial color="#c7d1de" roughness={0.25} metalness={0.86} />
      </mesh>
      {/* emerald halberd blade with gold edge and red ribbon */}
      <group position={[0, 2.25, 0]}>
        <mesh geometry={bladeGeo}>
          <meshPhysicalMaterial
            color="#1f7a53"
            roughness={0.3}
            metalness={0.55}
            clearcoat={0.6}
            clearcoatRoughness={0.2}
            emissive="#0b3a25"
            emissiveIntensity={0.35}
          />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.075, 0.022, 8, 22]} />
          <meshPhysicalMaterial color="#e2b04a" metalness={0.86} roughness={0.26} emissive="#6b3f07" emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[0, 0.32, 0]}>
          <coneGeometry args={[0.05, 0.34, 10]} />
          <meshPhysicalMaterial color="#c8d2df" roughness={0.24} metalness={0.88} />
        </mesh>
        <mesh position={[-0.16, 0.04, 0]} rotation-z={Math.PI / 2}>
          <coneGeometry args={[0.04, 0.22, 8]} />
          <meshPhysicalMaterial color="#e2b04a" metalness={0.86} roughness={0.26} />
        </mesh>
        {/* red ribbon bow */}
        <mesh position={[0.09, -0.14, 0.04]} rotation-z={-0.45} scale={[1, 0.6, 0.4]}>
          <sphereGeometry args={[0.075, 14, 10]} />
          <meshStandardMaterial color="#cf2939" roughness={0.5} />
        </mesh>
        <mesh position={[-0.09, -0.14, 0.04]} rotation-z={0.45} scale={[1, 0.6, 0.4]}>
          <sphereGeometry args={[0.075, 14, 10]} />
          <meshStandardMaterial color="#cf2939" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.14, 0.05]}>
          <sphereGeometry args={[0.038, 12, 10]} />
          <meshStandardMaterial color="#e02f43" roughness={0.45} />
        </mesh>
        {/* holly leaves & berries */}
        <mesh position={[0.16, -0.02, 0.06]} rotation-z={0.5} scale={[1, 0.5, 0.5]}>
          <sphereGeometry args={[0.055, 12, 10]} />
          <meshStandardMaterial color="#1e6b47" roughness={0.7} />
        </mesh>
        <mesh position={[0.21, 0.02, 0.06]}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshStandardMaterial color="#d72c3b" roughness={0.4} />
        </mesh>
        <mesh position={[0.18, 0.06, 0.06]}>
          <sphereGeometry args={[0.018, 10, 8]} />
          <meshStandardMaterial color="#d72c3b" roughness={0.4} />
        </mesh>
      </group>
      {/* little Christmas lights wrapped on the shaft */}
      {[0.75, 1.25, 1.65, 1.95].map((y, i) => (
        <group key={i} position={[0.42 * Math.sin(i * 2.1), y, 0.42 * Math.cos(i * 2.1)]}>
          <mesh>
            <sphereGeometry args={[0.026, 10, 8]} />
            <meshBasicMaterial color={['#ffd35a', '#ff6a5e', '#7fe6a8', '#ffd35a'][i]} toneMapped={false} />
          </mesh>
          <sprite scale={[0.35, 0.35, 1]}>
            <spriteMaterial
              map={glowTexture()}
              color={['#ffd35a', '#ff6a5e', '#7fe6a8', '#ffd35a'][i]}
              transparent
              opacity={0.5}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        </group>
      ))}
    </group>
  );
}

export default function CozyRoom() {
  return (
    <group>
      <FloorAndWalls />
      <WindowView />
      <Fireplace />
      <Bookcase />
      <Armchair />
      <FestiveChieftainWeapon />
      <SideTable />
      <FloorLamp />
      <SideShelf />
      <BackShelf />
      <Wreath />
      <FloorToys />
      <WarmLighting />
    </group>
  );
}
