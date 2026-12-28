import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { memo, useMemo, useRef } from 'react';
import * as THREE from 'three';

/* ------------------------------------------------------------------ */
/* Cached hand-drawn canvas textures for the Goblin Punch tavern        */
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
  tex.userData.shared = true; // module-wide cache: survives scene unmount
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

const BRICK_TONES = [
  '#7a6049',
  '#6a523f',
  '#866a50',
  '#5b4536',
  '#8d7155',
  '#634d3d',
  '#735d49',
  '#4f3d31',
  '#91765a',
  '#6f5847',
];

function drawBrick(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#2a211a';
  ctx.fillRect(0, 0, w, h);
  const rows = 10;
  const bh = h / rows;
  const bw = 64;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? -bw / 2 : 0;
    for (let x = off, c = 0; x < w; x += bw, c++) {
      const idx = (r * 5 + c * 7 + ((r * c) % 3) * 2) % BRICK_TONES.length;
      const inset = 1.2 + ((r * 3 + c * 5) % 3) * 0.5;
      ctx.fillStyle = BRICK_TONES[idx];
      ctx.fillRect(x + inset, r * bh + 1.6, bw - inset * 2, bh - 3.2);
      ctx.fillStyle = 'rgba(255,220,180,0.07)';
      ctx.fillRect(x + inset + 1, r * bh + 2, bw - inset * 2 - 2, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + inset, r * bh + bh - 4, bw - inset * 2, 2.2);
      // occasional chipped/sooty brick
      if ((r * 11 + c * 17) % 9 === 0) {
        ctx.fillStyle = 'rgba(20,13,9,0.22)';
        ctx.fillRect(x + inset + bw * 0.18, r * bh + bh * 0.28, bw * 0.5, bh * 0.36);
      }
    }
  }
  // aged plaster / soot patches and fine grit
  for (let i = 0; i < 26; i++) {
    const x = (i * 197.13 + 43) % w;
    const y = (i * 131.77 + 17) % h;
    const rad = 10 + (i % 5) * 9;
    const grd = ctx.createRadialGradient(x, y, 0, x, y, rad);
    grd.addColorStop(0, i % 2 ? 'rgba(205,188,160,0.10)' : 'rgba(12,8,5,0.16)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 900; i++) {
    const x = (i * 147.31) % w;
    const y = (i * 83.67) % h;
    ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.09)' : 'rgba(255,225,190,0.055)';
    ctx.fillRect(x, y, 1 + (i % 3), 1 + (i % 2));
  }
}

function brickTexture(key: string, rx: number, ry: number): THREE.CanvasTexture {
  return canvasTexture(`brick-${key}`, 512, 512, drawBrick, [rx, ry]);
}

function glowTexture(): THREE.CanvasTexture {
  return canvasTexture('bar-glow', 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.32, 'rgba(255,226,164,0.55)');
    g.addColorStop(1, 'rgba(255,196,104,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function lampConeTexture(): THREE.CanvasTexture {
  return canvasTexture('n-lamp-cone', 64, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.34)');
    g.addColorStop(0.7, 'rgba(255,255,255,0.1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function contactShadowTexture(): THREE.CanvasTexture {
  return canvasTexture('n-contact-shadow', 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(0,0,0,0.9)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.46)');
    g.addColorStop(0.82, 'rgba(0,0,0,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function NContactShadow({
  x,
  z,
  sx,
  sz,
  opacity = 0.5,
  rot = 0,
}: {
  x: number;
  z: number;
  sx: number;
  sz: number;
  opacity?: number;
  rot?: number;
}) {
  return (
    <mesh position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, rot]} renderOrder={1}>
      <planeGeometry args={[sx, sz]} />
      <meshBasicMaterial map={contactShadowTexture()} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function NDust() {
  const pts = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const n = 280;
    const arr = new Float32Array(n * 3);
    let seed = 6151;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < n; i++) {
      arr[i * 3] = -7.4 + rnd() * 14.8;
      arr[i * 3 + 1] = 0.45 + rnd() * 4.7;
      arr[i * 3 + 2] = -6.9 + rnd() * 11.6;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  useFrame(({ clock }) => {
    if (!pts.current) return;
    pts.current.position.y = Math.sin(clock.elapsedTime * 0.2) * 0.07;
    pts.current.rotation.y = Math.sin(clock.elapsedTime * 0.06) * 0.025;
  });
  return (
    <points ref={pts} geometry={geo} renderOrder={2}>
      <pointsMaterial
        map={glowTexture()}
        color="#ffd9a0"
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.32}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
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
  // bright old-town street seen through the arched pub windows
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#c7d7e8');
  sky.addColorStop(0.45, '#eef0e9');
  sky.addColorStop(1, '#d9d0bd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // classical building across the street
  const wall = ctx.createLinearGradient(0, 0, w, h * 0.6);
  wall.addColorStop(0, '#ead9af');
  wall.addColorStop(0.55, '#d7bd8c');
  wall.addColorStop(1, '#c3a778');
  ctx.fillStyle = wall;
  ctx.fillRect(w * 0.06, h * 0.12, w * 0.88, h * 0.7);
  ctx.fillStyle = '#c9ab78';
  ctx.fillRect(w * 0.03, h * 0.1, w * 0.94, h * 0.05);
  ctx.fillStyle = '#eee0bd';
  ctx.fillRect(w * 0.05, h * 0.155, w * 0.9, h * 0.025);
  // roof hint
  ctx.fillStyle = '#8f9aa6';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.1);
  ctx.lineTo(w * 0.42, h * 0.02);
  ctx.lineTo(w, h * 0.09);
  ctx.lineTo(w, h * 0.13);
  ctx.lineTo(0, h * 0.14);
  ctx.closePath();
  ctx.fill();
  // rows of tall windows with white frames
  for (let r = 0; r < 4; r++) {
    const y = h * (0.2 + r * 0.115);
    const wh = h * 0.082;
    for (let c = 0; c < 4; c++) {
      const x = w * (0.12 + c * 0.2);
      ctx.fillStyle = '#f4ecdb';
      ctx.fillRect(x - 4, y - 4, w * 0.135 + 8, wh + 8);
      const glass = ctx.createLinearGradient(x, y, x + w * 0.13, y + wh);
      glass.addColorStop(0, '#566d80');
      glass.addColorStop(0.5, '#87a0b4');
      glass.addColorStop(1, '#3b4d5d');
      ctx.fillStyle = glass;
      ctx.fillRect(x, y, w * 0.135, wh);
      ctx.fillStyle = '#e9e3d6';
      ctx.fillRect(x + w * 0.065, y, 3, wh);
      ctx.fillRect(x, y + wh * 0.5, w * 0.135, 3);
      ctx.fillStyle = '#b59a6e';
      ctx.fillRect(x - 6, y + wh + 4, w * 0.135 + 12, 6);
    }
  }
  // ground-floor signage and shop windows
  ctx.fillStyle = '#40505d';
  ctx.fillRect(w * 0.1, h * 0.63, w * 0.8, h * 0.07);
  ctx.fillStyle = '#f2e3bd';
  ctx.font = `700 ${Math.round(h * 0.035)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GARLIC KINGS  •  MEAD & MEAT', w * 0.5, h * 0.667);
  ctx.fillStyle = '#f4ecdb';
  ctx.fillRect(w * 0.11, h * 0.73, w * 0.34, h * 0.17);
  ctx.fillRect(w * 0.55, h * 0.73, w * 0.34, h * 0.17);
  const shop = ctx.createLinearGradient(0, h * 0.74, 0, h * 0.89);
  shop.addColorStop(0, '#384b58');
  shop.addColorStop(1, '#6e6150');
  ctx.fillStyle = shop;
  ctx.fillRect(w * 0.13, h * 0.745, w * 0.3, h * 0.14);
  ctx.fillRect(w * 0.57, h * 0.745, w * 0.3, h * 0.14);
  // red awning and flower boxes
  ctx.fillStyle = '#9c2b27';
  ctx.fillRect(w * 0.5, h * 0.705, w * 0.42, h * 0.022);
  ctx.fillStyle = '#567a42';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(w * (0.18 + i * 0.04), h * 0.77 + (i % 2) * 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // pavement + kerb
  ctx.fillStyle = '#b7ada0';
  ctx.fillRect(0, h * 0.88, w, h * 0.12);
  ctx.fillStyle = '#8d857b';
  ctx.fillRect(0, h * 0.9, w, h * 0.018);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(0, 0, w, h * 0.04);
}

function drawArchedWindow(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  const r = w / 2;
  const outline = () => {
    ctx.beginPath();
    ctx.moveTo(0, r);
    ctx.arc(r, r, r, Math.PI, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
  };
  // glass + bright street
  ctx.save();
  outline();
  ctx.clip();
  drawStreet(ctx, w, h);
  // window mullions
  ctx.fillStyle = '#2a2119';
  ctx.fillRect(w / 2 - 5, 0, 10, h);
  ctx.fillRect(0, h * 0.54, w, 9);
  ctx.fillRect(0, h * 0.8, w, 8);
  ctx.strokeStyle = 'rgba(28,22,16,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(w * 0.2, h * 0.9, 90 + i * 18, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  // heavy bottle-green curtains gathered at both sides
  for (const side of [0, 1]) {
    ctx.save();
    if (side) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    const g = ctx.createLinearGradient(0, 0, w * 0.46, 0);
    g.addColorStop(0, '#10281f');
    g.addColorStop(0.45, '#1b4032');
    g.addColorStop(0.75, '#0d211a');
    g.addColorStop(1, '#18372c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(w * 0.34, h * 0.05, w * 0.4, h * 0.3, w * 0.15, h * 0.55);
    ctx.bezierCurveTo(w * 0.3, h * 0.7, w * 0.42, h * 0.86, w * 0.33, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    // curtain folds
    ctx.strokeStyle = 'rgba(0,0,0,0.34)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.02 + i * 5, h * 0.04);
      ctx.quadraticCurveTo(w * (0.1 + i * 0.02), h * 0.32, w * 0.05 + i * 3, h * 0.52);
      ctx.quadraticCurveTo(w * (0.12 + i * 0.02), h * 0.75, w * 0.1 + i * 4, h * 0.98);
      ctx.stroke();
    }
    // brass tie-back
    ctx.strokeStyle = '#c99a44';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.54);
    ctx.quadraticCurveTo(w * 0.1, h * 0.57, w * 0.19, h * 0.54);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // arch frame
  ctx.strokeStyle = '#221710';
  ctx.lineWidth = 28;
  outline();
  ctx.stroke();
  ctx.strokeStyle = '#4a3323';
  ctx.lineWidth = 8;
  outline();
  ctx.stroke();
  // sill
  ctx.fillStyle = '#3a281a';
  ctx.fillRect(-8, h - 26, w + 16, 26);
}

function drawTshirt(ctx: CanvasRenderingContext2D, w: number, h: number, base: string, print: string, style: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = base;
  // t-shirt silhouette
  ctx.beginPath();
  ctx.moveTo(w * 0.32, h * 0.06);
  ctx.quadraticCurveTo(w * 0.5, h * 0.14, w * 0.68, h * 0.06);
  ctx.lineTo(w * 0.91, h * 0.24);
  ctx.lineTo(w * 0.8, h * 0.38);
  ctx.lineTo(w * 0.72, h * 0.31);
  ctx.lineTo(w * 0.72, h * 0.95);
  ctx.lineTo(w * 0.28, h * 0.95);
  ctx.lineTo(w * 0.28, h * 0.31);
  ctx.lineTo(w * 0.2, h * 0.38);
  ctx.lineTo(w * 0.09, h * 0.24);
  ctx.closePath();
  ctx.fill();
  // folds
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.36, h * 0.4);
  ctx.quadraticCurveTo(w * 0.42, h * 0.62, w * 0.36, h * 0.88);
  ctx.moveTo(w * 0.64, h * 0.4);
  ctx.quadraticCurveTo(w * 0.6, h * 0.66, w * 0.64, h * 0.88);
  ctx.stroke();
  // collar
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.09, w * 0.14, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // print
  ctx.fillStyle = print;
  ctx.strokeStyle = print;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (style % 4 === 0) {
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, w * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, w * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = print;
    ctx.font = `700 ${Math.round(h * 0.055)}px Georgia, serif`;
    ctx.fillText('GARLIC', w * 0.5, h * 0.75);
  } else if (style % 4 === 1) {
    ctx.font = `800 ${Math.round(h * 0.085)}px Georgia, serif`;
    ctx.fillText('GARLIC', w * 0.5, h * 0.45);
    ctx.fillText('KINGS', w * 0.5, h * 0.57);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.73, w * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (style % 4 === 2) {
    // goblin face print
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5, w * 0.2, w * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(w * 0.43, h * 0.47, w * 0.035, 0, Math.PI * 2);
    ctx.arc(w * 0.57, h * 0.47, w * 0.035, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = print;
    ctx.font = `700 ${Math.round(h * 0.05)}px Georgia, serif`;
    ctx.fillText('РИФМЫ', w * 0.5, h * 0.78);
  } else {
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.33);
    ctx.lineTo(w * 0.68, h * 0.55);
    ctx.lineTo(w * 0.5, h * 0.73);
    ctx.lineTo(w * 0.32, h * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.54, w * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }
  // top highlight
  const hl = ctx.createLinearGradient(0, 0, 0, h * 0.4);
  hl.addColorStop(0, 'rgba(255,255,255,0.16)');
  hl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hl;
  ctx.fillRect(w * 0.2, h * 0.03, w * 0.6, h * 0.35);
}

function drawGarlicPlaque(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#f0e6d2';
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, h - 16, 10);
  ctx.fill();
  ctx.strokeStyle = '#9b8d78';
  ctx.lineWidth = 5;
  ctx.stroke();
  // old botanical garlic illustration
  ctx.fillStyle = '#d9d0bd';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.58, w * 0.26, h * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6a5a48';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + i * w * 0.09, h * 0.34);
    ctx.quadraticCurveTo(w * (0.5 + i * 0.14), h * 0.58, w * 0.5 + i * w * 0.05, h * 0.82);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.34);
  ctx.quadraticCurveTo(w * 0.54, h * 0.22, w * 0.5, h * 0.13);
  ctx.stroke();
  ctx.fillStyle = '#3c3025';
  ctx.font = `700 ${Math.round(h * 0.09)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('GARLIC', w * 0.5, h * 0.93);
}

function drawFridge(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#bfe7ff');
  g.addColorStop(0.5, '#7bb7de');
  g.addColorStop(1, '#3f7398');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // shelves and drinks
  const colors = ['#f1e5c8', '#c23a2f', '#2c7a4c', '#e2a03a', '#573b2a', '#e8e0d2', '#2e5c8a'];
  for (let row = 0; row < 4; row++) {
    const y = h * (0.16 + row * 0.21);
    ctx.fillStyle = 'rgba(20,30,38,0.55)';
    ctx.fillRect(0, y, w, 6);
    for (let i = 0; i < 7; i++) {
      const x = w * (0.07 + i * 0.13);
      const c = colors[(row * 3 + i) % colors.length];
      ctx.fillStyle = c;
      ctx.fillRect(x, y - h * 0.105, w * 0.075, h * 0.105);
      ctx.fillRect(x + w * 0.02, y - h * 0.13, w * 0.035, h * 0.03);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(x + 2, y - h * 0.1, 3, h * 0.08);
    }
  }
  // condensation and blue light
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.55, 0);
  ctx.lineTo(w * 0.2, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(80,170,230,0.18)';
  ctx.fillRect(0, 0, w, h);
}

function drawTuft(ctx: CanvasRenderingContext2D, w: number, h: number, base: string, dark: string, light: string) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(255,255,255,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, h);
  ctx.moveTo(w, 0);
  ctx.lineTo(0, h);
  ctx.stroke();
  ctx.strokeStyle = light;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(3, 0);
  ctx.lineTo(w, h - 3);
  ctx.moveTo(w - 3, 0);
  ctx.lineTo(0, h - 3);
  ctx.stroke();
  for (const [x, y] of [
    [w / 2, h / 2],
    [0, 0],
    [w, 0],
    [0, h],
    [w, h],
  ] as const) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(x - 2, y - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGarlicSign(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const drawRow = (text: string, y: number) => {
    // dimensional pub lettering: deep cast shadow, dark side, warm red face
    ctx.font = '900 142px Georgia, "Times New Roman", serif';
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillText(text, w / 2 + 8, y + 11);
    ctx.fillStyle = '#6f0f0c';
    ctx.fillText(text, w / 2 + 5, y + 6);
    ctx.fillStyle = '#9f1c13';
    ctx.fillText(text, w / 2 + 3, y + 3);
    const face = ctx.createLinearGradient(0, y - 70, 0, y + 70);
    face.addColorStop(0, '#e04a2e');
    face.addColorStop(0.45, '#cf2b1d');
    face.addColorStop(1, '#a51a12');
    ctx.fillStyle = face;
    ctx.fillText(text, w / 2, y);
    ctx.strokeStyle = 'rgba(255,156,108,0.5)';
    ctx.lineWidth = 3;
    ctx.strokeText(text, w / 2, y);
  };
  drawRow('GARLIC', 82);
  drawRow('KINGS', 222);
}

function drawGoblinEmblem(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w / 2;
  const cy = h / 2;
  const R = w * 0.47;
  ctx.clearRect(0, 0, w, h);
  // big hand-painted black disc over old brick
  ctx.fillStyle = '#12100d';
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  // uneven whitewashed outer border
  ctx.strokeStyle = '#ddd5c4';
  ctx.lineWidth = w * 0.028;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.95, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.32)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + 0.1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * R * 0.93, cy + Math.sin(a) * R * 0.93);
    ctx.lineTo(cx + Math.cos(a) * R * 0.97, cy + Math.sin(a) * R * 0.97);
    ctx.stroke();
  }
  // inner white ring separating lettering from the goblin
  ctx.strokeStyle = '#cfc7b6';
  ctx.lineWidth = w * 0.012;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  // green goblin silhouette
  const green = '#2f9a5c';
  const dark = '#0e0b09';
  ctx.fillStyle = green;
  // pointed ears
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * R * 0.2, cy - R * 0.03);
    ctx.lineTo(cx + s * R * 0.53, cy - R * 0.22);
    ctx.lineTo(cx + s * R * 0.36, cy + R * 0.12);
    ctx.closePath();
    ctx.fill();
  }
  // horns
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * R * 0.14, cy - R * 0.21);
    ctx.quadraticCurveTo(cx + s * R * 0.32, cy - R * 0.44, cx + s * R * 0.42, cy - R * 0.3);
    ctx.quadraticCurveTo(cx + s * R * 0.29, cy - R * 0.28, cx + s * R * 0.22, cy - R * 0.15);
    ctx.closePath();
    ctx.fill();
  }
  // head
  ctx.beginPath();
  ctx.ellipse(cx, cy + R * 0.04, R * 0.31, R * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  // dark eye sockets + pale eyes
  ctx.fillStyle = dark;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * R * 0.12, cy - R * 0.01, R * 0.085, R * 0.06, s * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f4f1e4';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * R * 0.12, cy - R * 0.01, R * 0.027, R * 0.025, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // fanged grin
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(cx, cy + R * 0.16, R * 0.16, R * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ddd5c4';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * R * 0.055 - R * 0.025, cy + R * 0.12);
    ctx.lineTo(cx + i * R * 0.055 + R * 0.025, cy + R * 0.12);
    ctx.lineTo(cx + i * R * 0.055, cy + R * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  // curved top title
  ctx.fillStyle = '#e9e2d2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const top = 'ГОБЛИНСКИЕ';
  const topR = R * 0.84;
  ctx.font = `700 ${Math.round(w * 0.075)}px Georgia, "Times New Roman", serif`;
  const topSpread = 2.02;
  for (let i = 0; i < top.length; i++) {
    const a = -Math.PI / 2 + (i / (top.length - 1) - 0.5) * topSpread;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * topR, cy + Math.sin(a) * topR);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(top[i], 0, 0);
    ctx.restore();
  }
  // curved bottom title
  const bottom = 'РИФМЫ';
  const bottomR = R * 0.82;
  ctx.font = `700 ${Math.round(w * 0.082)}px Georgia, "Times New Roman", serif`;
  const bottomSpread = 1.08;
  for (let i = 0; i < bottom.length; i++) {
    const a = Math.PI / 2 + (0.5 - i / (bottom.length - 1)) * bottomSpread;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * bottomR, cy + Math.sin(a) * bottomR);
    ctx.rotate(a - Math.PI / 2);
    ctx.fillText(bottom[i], 0, 0);
    ctx.restore();
  }
  // green pointing hands at the sides
  ctx.strokeStyle = green;
  ctx.lineWidth = w * 0.016;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const hx = cx + s * R * 0.62;
    const hy = cy + R * 0.02;
    ctx.beginPath();
    ctx.moveTo(hx - s * R * 0.09, hy);
    ctx.lineTo(hx + s * R * 0.02, hy);
    ctx.moveTo(hx - s * R * 0.03, hy - R * 0.04);
    ctx.lineTo(hx + s * R * 0.11, hy);
    ctx.lineTo(hx - s * R * 0.03, hy + R * 0.04);
    ctx.stroke();
  }
  // paint wear: let some brick show through
  ctx.fillStyle = 'rgba(30,22,16,0.55)';
  for (let i = 0; i < 90; i++) {
    const a = (i * 2.399) % (Math.PI * 2);
    const rr = ((i * 0.618) % 1) * R;
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr;
    ctx.fillRect(px, py, 3 + (i % 4) * 2, 2 + (i % 3) * 2);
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
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#2a0a14');
  g.addColorStop(0.45, '#6b1320');
  g.addColorStop(1, '#1a0910');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // gold frame
  const frame = ctx.createLinearGradient(0, 0, w, 0);
  frame.addColorStop(0, '#7a5320');
  frame.addColorStop(0.5, '#d9a94e');
  frame.addColorStop(1, '#80581f');
  ctx.strokeStyle = frame;
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, w - 18, h - 18);
  ctx.strokeStyle = '#1a0d0a';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  // crescent moon
  ctx.fillStyle = '#e8c87a';
  ctx.beginPath();
  ctx.arc(w * 0.25, h * 0.2, w * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a0e17';
  ctx.beginPath();
  ctx.arc(w * 0.3, h * 0.185, w * 0.095, 0, Math.PI * 2);
  ctx.fill();
  // occult circle with ornate rings
  const cx = w * 0.52;
  const cy = h * 0.52;
  ctx.strokeStyle = '#e0b04c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.27, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.21, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * w * 0.215, cy + Math.sin(a) * w * 0.215);
    ctx.lineTo(cx + Math.cos(a) * w * 0.265, cy + Math.sin(a) * w * 0.265);
    ctx.stroke();
  }
  // pentagram
  ctx.strokeStyle = 'rgba(240,190,95,0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 4 * Math.PI * 2) / 10;
    const x = cx + Math.cos(a) * w * 0.19;
    const y = cy + Math.sin(a) * w * 0.19;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  // red imp / goblin figure inside
  ctx.fillStyle = '#a52a22';
  ctx.beginPath();
  ctx.ellipse(cx, cy + h * 0.02, w * 0.07, h * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.07, cy - h * 0.05);
  ctx.lineTo(cx - w * 0.13, cy - h * 0.13);
  ctx.lineTo(cx - w * 0.02, cy - h * 0.09);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.07, cy - h * 0.05);
  ctx.lineTo(cx + w * 0.13, cy - h * 0.13);
  ctx.lineTo(cx + w * 0.02, cy - h * 0.09);
  ctx.closePath();
  ctx.fill();
  // ornate bottom plaque
  ctx.fillStyle = '#d8c08a';
  ctx.font = `700 ${Math.round(w * 0.075)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.fillText('ГОБЛИНСКИЙ ПУНШЪ', w / 2, h - 38);
  ctx.fillStyle = 'rgba(255,220,160,0.5)';
  ctx.fillRect(w * 0.25, h - 28, w * 0.5, 3);
}

function drawGoblinPunchMarquee(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#3a0b08');
  g.addColorStop(0.5, '#8f1c15');
  g.addColorStop(1, '#2a0806');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d9a94e';
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  const lights = ['#ff5a3a', '#ffd24a', '#5ad0ff', '#7dff8a', '#ff7ad9'];
  for (let i = 0; i < lights.length; i++) {
    ctx.fillStyle = lights[i];
    const x = 34 + i * ((w - 68) / (lights.length - 1));
    ctx.beginPath();
    ctx.arc(x, 34, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe27a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 62;
  ctx.font = `800 ${size}px Georgia, "Times New Roman", serif`;
  while (ctx.measureText('GOBLIN').width > w - 56 && size > 20) {
    size -= 2;
    ctx.font = `800 ${size}px Georgia, "Times New Roman", serif`;
  }
  ctx.fillStyle = '#2a0806';
  ctx.fillText('GOBLIN', w / 2 + 3, h * 0.43 + 4);
  ctx.fillText('PUNCH', w / 2 + 3, h * 0.62 + 4);
  ctx.fillStyle = '#ffe27a';
  ctx.fillText('GOBLIN', w / 2, h * 0.43);
  ctx.fillText('PUNCH', w / 2, h * 0.62);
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

function LongTable({
  x,
  z,
  len,
  width = 1.02,
  rotY = 0,
  height = 0.8,
}: {
  x: number;
  z: number;
  len: number;
  width?: number;
  rotY?: number;
  height?: number;
}) {
  const wood = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#5a3820', roughness: 0.38, metalness: 0.06 }),
    [],
  );
  const dark = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2c1a0f', roughness: 0.7 }),
    [],
  );
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      <mesh position={[0, height, 0]} material={wood}>
        <boxGeometry args={[len, 0.085, width]} />
      </mesh>
      <mesh position={[0, height - 0.09, 0]} material={dark}>
        <boxGeometry args={[len - 0.22, 0.11, width - 0.2]} />
      </mesh>
      {[-1, 1].map((s) => {
        const lx = s * (len / 2 - 0.32);
        return (
          <group key={s} position={[lx, 0, 0]}>
            {[-1, 1].map((zs) => (
              <mesh key={zs} position={[0, height / 2 - 0.02, zs * (width / 2 - 0.14)]} material={dark}>
                <boxGeometry args={[0.11, height - 0.04, 0.11]} />
              </mesh>
            ))}
            <mesh position={[0, height * 0.42, 0]} material={dark}>
              <boxGeometry args={[0.09, 0.1, width - 0.28]} />
            </mesh>
            <mesh position={[0, 0.03, 0]} material={dark}>
              <boxGeometry args={[0.16, 0.06, width - 0.1]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function TableCaddy({ x, y, z, rotY = 0 }: { x: number; y: number; z: number; rotY?: number }) {
  return (
    <group position={[x, y, z]} rotation-y={rotY}>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[0.3, 0.16, 0.16]} />
        <meshStandardMaterial color="#2d1b0f" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.085, 0.082]}>
        <planeGeometry args={[0.16, 0.1]} />
        <meshBasicMaterial color="#c9973f" toneMapped={false} />
      </mesh>
      {[0.0, 0.045, -0.04].map((dz, i) => (
        <mesh key={i} position={[-0.11 + i * 0.012, 0.22, dz]} rotation-z={0.16 + i * 0.08}>
          <cylinderGeometry args={[0.018, 0.018, 0.2, 6]} />
          <meshStandardMaterial color={i === 1 ? '#d6c7a8' : '#b39a6c'} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function BentChair({
  x,
  z,
  rotY = 0,
  tall = false,
  color = '#4d2c18',
}: {
  x: number;
  z: number;
  rotY?: number;
  tall?: boolean;
  color?: string;
}) {
  const seatY = tall ? 0.78 : 0.47;
  const backH = tall ? 0.56 : 0.5;
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.04 }),
    [color],
  );
  const darkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2a170c', roughness: 0.62 }),
    [],
  );
  const legs: Array<[number, number]> = [
    [-0.17, -0.15],
    [0.17, -0.15],
    [-0.17, 0.16],
    [0.17, 0.16],
  ];
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      <mesh position={[0, seatY, 0]} material={mat}>
        <cylinderGeometry args={[0.225, 0.235, 0.055, 18]} />
      </mesh>
      {legs.map(([lx, lz], i) => (
        <mesh key={i} position={[lx, seatY / 2, lz]} material={darkMat}>
          <cylinderGeometry args={[0.026, 0.032, seatY, 8]} />
        </mesh>
      ))}
      {/* bentwood back hoop */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.18, seatY + backH / 2, -0.2]} material={mat}>
          <cylinderGeometry args={[0.027, 0.032, backH, 8]} />
        </mesh>
      ))}
      <mesh position={[0, seatY + backH, -0.2]} material={mat} scale={[1, 0.95, 1]}>
        <torusGeometry args={[0.18, 0.03, 7, 18, Math.PI]} />
      </mesh>
      {!tall && (
        <mesh position={[0, seatY + backH * 0.48, -0.2]} rotation-z={Math.PI / 2} material={mat}>
          <cylinderGeometry args={[0.026, 0.026, 0.33, 7]} />
        </mesh>
      )}
      {tall && (
        <mesh position={[0, 0.23, 0]} rotation-x={Math.PI / 2} material={darkMat}>
          <torusGeometry args={[0.16, 0.018, 6, 16]} />
        </mesh>
      )}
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

function Lamp({ x, y, z, shade = '#1f3a2e' }: { x: number; y: number; z: number; shade?: string }) {
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 1.5, 6]} />
        <meshStandardMaterial color="#12100d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.1, 0.13, 0.12, 12]} />
        <meshStandardMaterial color="#2a2a26" metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <coneGeometry args={[0.3, 0.22, 16, 1, true]} />
        <meshStandardMaterial color={shade} roughness={0.5} metalness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshBasicMaterial color="#ffd58a" toneMapped={false} />
      </mesh>
      <sprite position={[0, 0.02, 0]} scale={[0.85, 0.85, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc77a"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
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

const GOBLIN_DECK_HEIGHT = 1.16;
const GOBLIN_OPENING = { x: -0.17, z: 0.025, radius: 0.315 };
const GOBLIN_HEAD_HEIGHT = 1.33;
const GOBLIN_HEAD_RADIUS_Y = 0.208;
const MALLET_HEAD_OFFSET = 0.39;
const MALLET_END = { offset: 0.118, thickness: 0.047 };
const MALLET_REST_POSITION: [number, number, number] = [0.315, 1.26, 0.45];
const MALLET_REST_ROTATION: [number, number, number] = [0.2, -0.68, 0];

function GoblinPunchHead() {
  return (
    <>
      <mesh scale={[0.2, GOBLIN_HEAD_RADIUS_Y, 0.152]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#80aa38" roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.068, 0.077]} scale={[0.148, 0.108, 0.1]}>
        <sphereGeometry args={[1, 16, 10]} />
        <meshStandardMaterial color="#92ae43" roughness={0.76} />
      </mesh>
      <mesh position={[0, -0.078, 0.16]} scale={[0.11, 0.046, 0.024]}>
        <sphereGeometry args={[1, 16, 8]} />
        <meshStandardMaterial color="#34221d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.004, 0.166]} scale={[0.068, 0.065, 0.072]}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color="#a8bd45" roughness={0.68} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <group position={[side * 0.217, 0.08, -0.024]} rotation-z={side * -1.05}>
            <mesh scale={[1, 1, 0.56]}>
              <coneGeometry args={[0.091, 0.23, 12]} />
              <meshStandardMaterial color="#71963b" roughness={0.75} />
            </mesh>
            <mesh position={[0, -0.018, 0.028]} scale={[0.042, 0.072, 0.018]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshStandardMaterial color="#b4a253" roughness={0.83} />
            </mesh>
          </group>
          <mesh position={[side * 0.083, 0.055, 0.125]} scale={[0.049, 0.054, 0.031]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#fff0b7" roughness={0.49} />
          </mesh>
          <mesh position={[side * 0.075, 0.052, 0.154]} scale={[0.019, 0.023, 0.012]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#211a12" roughness={0.46} />
          </mesh>
          <mesh position={[side * 0.087, 0.103, 0.128]} rotation-z={side * 0.29} scale={[0.06, 0.018, 0.021]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#436024" roughness={0.9} />
          </mesh>
          <mesh position={[side * 0.071, -0.091, 0.178]} rotation-z={side * 0.18}>
            <coneGeometry args={[0.018, 0.049, 8]} />
            <meshStandardMaterial color="#fff0c7" roughness={0.62} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function GoblinPunch({ x, z, rotY }: { x: number; z: number; rotY: number }) {
  const { x: openingX, z: openingZ, radius } = GOBLIN_OPENING;
  const backTex = useMemo(() => canvasTexture('goblin-punch-marquee', 384, 320, drawGoblinPunchMarquee), []);
  const deckShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.6, -0.57);
    shape.lineTo(0.6, -0.57);
    shape.lineTo(0.6, 0.57);
    shape.lineTo(-0.6, 0.57);
    shape.closePath();

    const opening = new THREE.Path();
    opening.absarc(openingX, -openingZ, radius, 0, Math.PI * 2, true);
    shape.holes.push(opening);
    return shape;
  }, [openingX, openingZ, radius]);
  const head = useRef<THREE.Group>(null);
  const mallet = useRef<THREE.Group>(null);
  const strikeStarted = useRef<number | null>(null);

  useFrame(() => {
    if (strikeStarted.current === null || !head.current || !mallet.current) return;
    const seconds = (performance.now() - strikeStarted.current) / 1000;
    const { lerp, smoothstep } = THREE.MathUtils;
    const impactTime = 0.28;
    const swing = smoothstep(seconds, 0.05, impactTime) * (1 - smoothstep(seconds, 0.33, 0.66));
    const lift = smoothstep(seconds, 0, 0.15) * (1 - smoothstep(seconds, 0.15, impactTime));
    const drop = smoothstep(seconds, impactTime, 0.4) * (1 - smoothstep(seconds, 0.65, 0.95));

    const [restX, restY, restZ] = MALLET_REST_POSITION;
    const [restPitch, restYaw] = MALLET_REST_ROTATION;
    const impactHeight = GOBLIN_HEAD_HEIGHT + GOBLIN_HEAD_RADIUS_Y + MALLET_END.offset + MALLET_END.thickness / 2;
    const followThrough = Math.min(0.055, 0.43 * drop) * swing;
    mallet.current.position.set(
      lerp(restX, openingX, swing),
      lerp(restY, impactHeight, swing) + 0.16 * lift - followThrough,
      lerp(restZ, openingZ + MALLET_HEAD_OFFSET, swing),
    );
    // Roll around the handle so a flat striking face points down at contact.
    mallet.current.rotation.set(
      lerp(restPitch, 0, swing) + 0.88 * lift,
      lerp(restYaw, 0, swing),
      (Math.PI / 2) * swing,
    );
    head.current.position.y = GOBLIN_HEAD_HEIGHT - 0.43 * drop;
    head.current.visible = drop < 1;
    if (seconds >= 0.95) strikeStarted.current = null;
  });

  const hit = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 9 || strikeStarted.current !== null) return;
    event.stopPropagation();
    strikeStarted.current = performance.now();
  };

  return (
    <group name="Goblin Punch" position={[x, 0, z]} rotation-y={rotY}>
      <NContactShadow x={0} z={0.13} sx={1.9} sz={1.9} opacity={0.58} />
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[1.16, 0.8, 1.1]} />
        <meshStandardMaterial color="#3b241a" roughness={0.66} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.543, 0.95, 0]}>
            <boxGeometry args={[0.075, 0.31, 1.1]} />
            <meshStandardMaterial color="#3b241a" roughness={0.66} />
          </mesh>
          <mesh position={[0, 0.95, side * 0.525]}>
            <boxGeometry args={[1.02, 0.31, 0.05]} />
            <meshStandardMaterial color="#4d2d1f" roughness={0.66} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.49, 0.555]}>
        <boxGeometry args={[0.96, 0.72, 0.032]} />
        <meshStandardMaterial color="#513124" roughness={0.72} />
      </mesh>
      <mesh position={[0, GOBLIN_DECK_HEIGHT - 0.06, 0]} rotation-x={-Math.PI / 2}>
        <extrudeGeometry args={[deckShape, { depth: 0.06, bevelEnabled: false, curveSegments: 16 }]} />
        <meshStandardMaterial color="#2e6342" roughness={0.74} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.59, GOBLIN_DECK_HEIGHT, 0]}>
            <boxGeometry args={[0.065, 0.073, 1.2]} />
            <meshStandardMaterial color="#693e28" roughness={0.66} />
          </mesh>
          <mesh position={[0, GOBLIN_DECK_HEIGHT, side * 0.57]}>
            <boxGeometry args={[1.12, 0.073, 0.064]} />
            <meshStandardMaterial color="#693e28" roughness={0.66} />
          </mesh>
        </group>
      ))}
      <mesh position={[openingX, 0.975, openingZ]}>
        <cylinderGeometry args={[radius, radius, 0.365, 32, 1, true]} />
        <meshBasicMaterial color="#1e1712" side={THREE.BackSide} />
      </mesh>
      <mesh position={[openingX, 0.806, openingZ]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[radius, 32]} />
        <meshBasicMaterial color="#181410" />
      </mesh>
      <mesh position={[openingX, GOBLIN_DECK_HEIGHT + 0.009, openingZ]} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[radius + 0.018, 0.022, 8, 40]} />
        <meshStandardMaterial color="#c89d50" metalness={0.38} roughness={0.46} />
      </mesh>
      <group ref={head} name="Goblin head" position={[openingX, GOBLIN_HEAD_HEIGHT, openingZ]} onClick={hit}>
        <GoblinPunchHead />
      </group>

      <mesh position={[0, 1.57, -0.51]}>
        <boxGeometry args={[1.23, 0.85, 0.22]} />
        <meshStandardMaterial color="#542b1a" roughness={0.61} />
      </mesh>
      <mesh position={[0, 1.596, -0.396]}>
        <planeGeometry args={[1.08, 0.74]} />
        <meshBasicMaterial map={backTex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.013, -0.51]}>
        <boxGeometry args={[1.28, 0.072, 0.27]} />
        <meshStandardMaterial color="#282019" roughness={0.68} />
      </mesh>

      <mesh position={[0.45, 1.192, 0.29]} rotation-y={-0.68}>
        <boxGeometry args={[0.245, 0.042, 0.54]} />
        <meshStandardMaterial color="#5c3624" roughness={0.68} />
      </mesh>
      <group ref={mallet} name="Rubber mallet" position={MALLET_REST_POSITION} rotation={MALLET_REST_ROTATION} onClick={hit}>
        <mesh position={[0, 0, -0.17]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.038, 0.047, 0.4, 12]} />
          <meshStandardMaterial color="#e18338" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0, -MALLET_HEAD_OFFSET]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.088, 0.088, 0.24, 16]} />
          <meshStandardMaterial color="#303034" roughness={0.92} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * MALLET_END.offset, 0, -MALLET_HEAD_OFFSET]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.102, 0.102, MALLET_END.thickness, 16]} />
            <meshStandardMaterial color="#444246" roughness={0.9} />
          </mesh>
        ))}
      </group>
      <pointLight position={[0.06, 2.02, 1.07]} color="#ffd3a0" intensity={4} distance={3.2} decay={2} />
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
/* Interior dressing pieces (windows, booths, ceiling, ornaments)      */
/* ------------------------------------------------------------------ */

function HangingShirt({
  x,
  y,
  z,
  base,
  print,
  style,
  rotZ = 0,
}: {
  x: number;
  y: number;
  z: number;
  base: string;
  print: string;
  style: number;
  rotZ?: number;
}) {
  const tex = useMemo(
    () => canvasTexture(`tshirt-${style}-${base}-${print}`, 256, 320, (c, w, h) => drawTshirt(c, w, h, base, print, style)),
    [style, base, print],
  );
  return (
    <mesh position={[x, y, z]} rotation-z={rotZ}>
      <planeGeometry args={[0.66, 0.82]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.08} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

function ArchedWindow({
  x,
  z,
  width = 1.8,
  height = 3.6,
  bottom = 1.45,
  flip = false,
}: {
  x: number;
  z: number;
  width?: number;
  height?: number;
  bottom?: number;
  flip?: boolean;
}) {
  const tex = useMemo(() => canvasTexture('arch-window', 512, 1024, drawArchedWindow), []);
  return (
    <mesh position={[x, bottom + height / 2, z]} scale={[flip ? -1 : 1, 1, 1]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} />
    </mesh>
  );
}

function Banquette({
  x,
  z,
  len,
  rotY = 0,
  base,
  dark,
  light,
  tuftKey,
  depth = 0.62,
}: {
  x: number;
  z: number;
  len: number;
  rotY?: number;
  base: string;
  dark: string;
  light: string;
  tuftKey: string;
  depth?: number;
}) {
  const rx = Math.max(1, Math.round(len / 0.42));
  const tex = useMemo(
    () =>
      canvasTexture(
        `tuft-${tuftKey}-${rx}`,
        128,
        128,
        (c, w, h) => drawTuft(c, w, h, base, dark, light),
        [rx, 1],
      ),
    [tuftKey, rx, base, dark, light],
  );
  const seatMat = useMemo(() => new THREE.MeshStandardMaterial({ color: light, roughness: 0.58 }), [light]);
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[len, 0.44, depth]} />
        <meshStandardMaterial color={dark} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.49, 0.02]} material={seatMat}>
        <boxGeometry args={[len - 0.06, 0.14, depth - 0.06]} />
      </mesh>
      <mesh position={[0, 0.88, -depth / 2 + 0.08]}>
        <boxGeometry args={[len, 0.72, 0.15]} />
        <meshStandardMaterial map={tex} roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.46, 0.01]}>
        <boxGeometry args={[len, 0.045, depth + 0.03]} />
        <meshStandardMaterial color={dark} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.28, -depth / 2 + 0.08]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.085, 0.085, len, 12]} />
        <meshStandardMaterial color={base} roughness={0.66} />
      </mesh>
    </group>
  );
}

function RoundTable({ x, z, radius = 0.64, scale = 1 }: { x: number; z: number; radius?: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <Barrel x={0} z={0} scale={0.97} />
      <mesh position={[0, 0.99, 0]}>
        <cylinderGeometry args={[radius * 0.96, radius * 0.96, 0.05, 26]} />
        <meshStandardMaterial color="#2f1b10" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.04, 0]}>
        <cylinderGeometry args={[radius, radius, 0.07, 26]} />
        <meshStandardMaterial color="#5c3820" roughness={0.36} metalness={0.08} />
      </mesh>
    </group>
  );
}

function GarlicSculpture({ x, y, z, scale = 1 }: { x: number; y: number; z: number; scale?: number }) {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#efe7d5',
        roughness: 0.55,
        emissive: '#63563f',
        emissiveIntensity: 0.16,
      }),
    [],
  );
  return (
    <group position={[x, y, z]} scale={scale}>
      <mesh position={[0, 0.17, 0]} scale={[1, 1.02, 1]} material={mat}>
        <sphereGeometry args={[0.145, 14, 12]} />
      </mesh>
      {[
        [-0.09, 0.1, 0.03],
        [0.09, 0.1, -0.02],
        [0, 0.09, 0.09],
        [0, 0.1, -0.08],
      ].map(([dx, dy, dz], i) => (
        <mesh key={i} position={[dx, dy, dz]} material={mat}>
          <sphereGeometry args={[0.085, 10, 9]} />
        </mesh>
      ))}
      <mesh position={[0.015, 0.38, 0]} rotation-z={-0.16} material={mat}>
        <coneGeometry args={[0.06, 0.24, 10]} />
      </mesh>
      <mesh position={[0.055, 0.48, 0]} rotation-z={-0.5} material={mat}>
        <coneGeometry args={[0.028, 0.13, 8]} />
      </mesh>
    </group>
  );
}

function SunflowerVase({ x, y, z }: { x: number; y: number; z: number }) {
  const heads: Array<[number, number, number]> = [
    [-0.22, 0.72, 0.02],
    [0.05, 0.9, 0.0],
    [0.26, 0.68, 0.05],
  ];
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.085, 0.12, 0.28, 12]} />
        <meshStandardMaterial color="#4f6678" roughness={0.22} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.29, 0]}>
        <cylinderGeometry args={[0.1, 0.085, 0.05, 12]} />
        <meshStandardMaterial color="#6f8798" roughness={0.2} metalness={0.15} />
      </mesh>
      {heads.map(([dx, dy, dz], i) => {
        const len = Math.hypot(dx, dy - 0.2);
        const ang = Math.atan2(dx, dy - 0.2);
        return (
          <group key={i}>
            <mesh position={[dx / 2, 0.2 + (dy - 0.2) / 2, dz / 2]} rotation-z={-ang}>
              <cylinderGeometry args={[0.016, 0.018, len, 6]} />
              <meshStandardMaterial color="#3c6b34" roughness={0.7} />
            </mesh>
            <group position={[dx, dy, dz]}>
              <mesh>
                <sphereGeometry args={[0.095, 12, 10]} />
                <meshStandardMaterial color="#4a2b13" roughness={0.85} />
              </mesh>
              {Array.from({ length: 11 }, (_, p) => {
                const a = (p / 11) * Math.PI * 2;
                return (
                  <mesh
                    key={p}
                    position={[Math.cos(a) * 0.135, Math.sin(a) * 0.135, -0.005]}
                    rotation-z={a}
                    scale={[1, 0.42, 0.35]}
                  >
                    <sphereGeometry args={[0.075, 8, 6]} />
                    <meshStandardMaterial color={p % 2 ? '#f3c53d' : '#e8b12e'} roughness={0.62} />
                  </mesh>
                );
              })}
            </group>
          </group>
        );
      })}
    </group>
  );
}

const PENNANT_COLORS = ['#7c3a32', '#8a6a32', '#3a5d70', '#4b6350', '#5a4a66', '#7a4a55', '#8a7a42'];

function PennantGarland({ z = -1.15, count = 22 }: { z?: number; count?: number }) {
  const geo = useMemo(() => {
    const positions: number[] = [];
    const colors: number[] = [];
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const x = -6.4 + (12.8 * i) / (count - 1);
      const y = 5.32 + 0.52 * (x / 6.4) ** 2;
      const half = 0.2;
      const drop = 0.3 + (i % 3) * 0.025;
      positions.push(x - half, y, z, x + half, y, z, x, y - drop, z + 0.03);
      c.set(PENNANT_COLORS[i % PENNANT_COLORS.length]);
      for (let v = 0; v < 3; v++) colors.push(c.r, c.g, c.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, [z, count]);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial vertexColors side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

function StringLights({ z = -1.55 }: { z?: number }) {
  const bulbs = useMemo(
    () =>
      Array.from({ length: 15 }, (_, i) => {
        const x = -6.3 + (12.6 * i) / 14;
        const y = 4.98 + 0.58 * (x / 6.3) ** 2;
        return [x, y] as const;
      }),
    [],
  );
  return (
    <group>
      {bulbs.map(([x, y], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh>
            <sphereGeometry args={[0.055, 8, 6]} />
            <meshBasicMaterial color="#ffda92" toneMapped={false} />
          </mesh>
          <sprite scale={[0.42, 0.42, 1]}>
            <spriteMaterial
              map={glowTexture()}
              color="#ffb85e"
              transparent
              opacity={0.55}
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

function VaultRibs() {
  const zs = [-5.75, -3.05, -0.35, 2.35];
  return (
    <group>
      {zs.map((z) => (
        <group key={z}>
          <mesh position={[0, 5.04, z]} scale={[1, 0.18, 1]}>
            <torusGeometry args={[8.62, 0.12, 8, 48, Math.PI]} />
            <meshStandardMaterial color="#3a2516" roughness={0.82} />
          </mesh>
          <mesh position={[0, 5.02, z + 0.02]} scale={[1, 0.17, 1]}>
            <torusGeometry args={[8.42, 0.028, 6, 48, Math.PI]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} transparent opacity={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CeilingDuct() {
  return (
    <group>
      <mesh position={[0, 6.12, -2.4]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.17, 0.17, 11.6, 16]} />
        <meshStandardMaterial color="#5e646c" roughness={0.48} metalness={0.42} />
      </mesh>
      {[-4.4, -1.5, 1.4, 4.1].map((x) => (
        <mesh key={x} position={[x, 6.12, -2.4]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.21, 0.21, 0.12, 16]} />
          <meshStandardMaterial color="#3d434a" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      <mesh position={[4.7, 6.12, -4.2]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.13, 0.13, 3.6, 14]} />
        <meshStandardMaterial color="#5e646c" roughness={0.48} metalness={0.42} />
      </mesh>
    </group>
  );
}

function WallBarrel({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    <group position={[x, y, z]}>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.32, 0.34, 0.62, 16]} />
        <meshStandardMaterial color="#5a3a20" roughness={0.72} />
      </mesh>
      {[-0.2, 0.2].map((dx) => (
        <mesh key={dx} position={[dx, 0, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.355, 0.355, 0.055, 16]} />
          <meshStandardMaterial color="#24211d" roughness={0.45} metalness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The boar with the garmoshka                                         */
/* ------------------------------------------------------------------ */

function Kaban({
  onKaban,
  position = [1.6, 0, -1.05],
}: {
  onKaban?: () => void;
  position?: [number, number, number];
}) {
  const kabanTex = useTexture('/kaban.webp');
  const swayRef = useRef<THREE.Group>(null);
  const notesRef = useRef<THREE.Group>(null);
  const playRef = useRef(0);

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
    <group position={position}>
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
        >
          <planeGeometry args={[1.48, 1.97]} />
        </mesh>
      </group>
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
  const backWall = useTexture('/bar/backwall.webp');
  const barBack = useTexture('/bar/barback.webp');
  const windowsPhoto = useTexture('/bar/windows.webp');
  const leftPhoto = useTexture('/bar/left.webp');
  const floorTex = useMemo(() => canvasTexture('floor', 512, 512, drawFloor, [7, 5]), []);
  const ceilTex = useMemo(() => brickTexture('ceil', 5, 4), []);
  const sideTex = useMemo(() => brickTexture('side', 5, 3), []);
  useMemo(() => {
    for (const t of [backWall, barBack, windowsPhoto, leftPhoto]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    }
  }, [backWall, barBack, windowsPhoto, leftPhoto]);
  return (
    <group>
      {/* worn plank floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.005, -1.05]}>
        <planeGeometry args={[17.5, 12.3]} />
        <meshStandardMaterial map={floorTex} roughness={0.5} metalness={0.08} />
      </mesh>
      {/* base brick shell (covered by the photo murals where they are placed) */}
      <mesh position={[0, 3.3, -7.28]}>
        <boxGeometry args={[17.8, 6.6, 0.3]} />
        <meshStandardMaterial map={sideTex} color="#7d6a58" roughness={0.93} />
      </mesh>
      {[-8.75, 8.75].map((x) => (
        <mesh key={x} position={[x, 3.3, -1.05]}>
          <boxGeometry args={[0.3, 6.6, 12.6]} />
          <meshStandardMaterial map={sideTex} color="#7d6a58" roughness={0.93} />
        </mesh>
      ))}
      {/* full back wall photo mural: emblem + poster + GARLIC KINGS + bar shelves */}
      <mesh position={[0, 3.3, -7.06]}>
        <planeGeometry args={[17.6, 6.6]} />
        <meshBasicMaterial map={backWall} toneMapped={false} />
      </mesh>
      {/* right wall: two arched windows further in, back-bar shelves closer to the corner */}
      <mesh position={[8.58, 3.3, 1.8]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[5.41, 6.6]} />
        <meshBasicMaterial map={windowsPhoto} toneMapped={false} />
      </mesh>
      <mesh position={[8.58, 2.2, -4.25]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[5.8, 2.16]} />
        <meshBasicMaterial map={barBack} toneMapped={false} />
      </mesh>
      {/* left wall: piano and O'Goblin's corner */}
      <mesh position={[-8.58, 2.2, -4.9]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[4.4, 2.7]} />
        <meshBasicMaterial map={leftPhoto} toneMapped={false} />
      </mesh>
      {/* dark roof slab + warm brick vault ceiling */}
      <mesh position={[0, 6.72, -1.05]}>
        <boxGeometry args={[17.8, 0.22, 12.6]} />
        <meshStandardMaterial color="#1a1009" roughness={0.92} />
      </mesh>
      <mesh position={[0, 6.585, -1.05]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[17.2, 12.2]} />
        <meshBasicMaterial map={ceilTex} color="#c79a56" toneMapped={false} />
      </mesh>
      <VaultRibs />
      {[-6.2, -2.6, 1.0, 4.6].map((x) => (
        <mesh key={x} position={[x, 6.47, -1.05]}>
          <boxGeometry args={[0.26, 0.3, 12.6]} />
          <meshStandardMaterial color="#2a180d" roughness={0.84} />
        </mesh>
      ))}
      <CeilingDuct />
      <PennantGarland />
      <StringLights />
    </group>
  );
}

function BarCounter() {
  return (
    <group position={[6.75, 0, 0]}>
      {/* teal panelled front counter */}
      <mesh position={[-1.35, 0.53, -5.12]}>
        <boxGeometry args={[6.0, 1.06, 0.66]} />
        <meshStandardMaterial color="#155048" roughness={0.46} metalness={0.08} />
      </mesh>
      <mesh position={[-1.35, 0.07, -5.12]}>
        <boxGeometry args={[6.12, 0.14, 0.78]} />
        <meshStandardMaterial color="#07130f" roughness={0.7} />
      </mesh>
      {[-3.7, -2.47, -1.24, -0.01, 1.22].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.54, -4.782]}>
            <boxGeometry args={[1.04, 0.66, 0.028]} />
            <meshStandardMaterial color="#0d3a34" roughness={0.55} />
          </mesh>
          <mesh position={[x, 0.54, -4.762]}>
            <boxGeometry args={[0.92, 0.54, 0.03]} />
            <meshStandardMaterial color="#1b5d54" roughness={0.46} />
          </mesh>
          {/* small black coat hook like on the real bar front */}
          <mesh position={[x + 0.62, 0.9, -4.74]} rotation-x={0.25}>
            <boxGeometry args={[0.05, 0.14, 0.05]} />
            <meshStandardMaterial color="#161211" roughness={0.4} metalness={0.45} />
          </mesh>
        </group>
      ))}
      {/* polished wooden top + brass edge rail */}
      <mesh position={[-1.35, 1.1, -5.12]}>
        <boxGeometry args={[6.34, 0.1, 0.98]} />
        <meshStandardMaterial color="#6b4526" roughness={0.3} metalness={0.16} />
      </mesh>
      <mesh position={[-1.35, 1.04, -4.64]}>
        <boxGeometry args={[6.2, 0.07, 0.09]} />
        <meshStandardMaterial color="#8a5a2f" roughness={0.35} />
      </mesh>
      <mesh position={[-1.35, 0.25, -4.55]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.034, 0.034, 5.95, 10]} />
        <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.3} />
      </mesh>
      {[-3.85, -1.35, 1.15].map((x) => (
        <mesh key={x} position={[x, 0.25, -4.67]}>
          <boxGeometry args={[0.05, 0.05, 0.26]} />
          <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      {/* beer taps */}
      {[-3.55, -3.0, -2.45, -1.9].map((x, i) => (
        <group key={x} position={[x, 1.15, -5.0]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.024, 0.032, 0.42, 8]} />
            <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.42, 0.13]} rotation-x={-0.5}>
            <boxGeometry args={[0.055, 0.055, 0.34]} />
            <meshStandardMaterial color={i % 2 ? '#b33a2a' : '#1d1d1d'} roughness={0.5} />
          </mesh>
        </group>
      ))}
      <SunflowerVase x={-1.2} y={1.15} z={-5.18} />
      {/* cake stand / cups */}
      <mesh position={[-0.3, 1.17, -5.28]}>
        <cylinderGeometry args={[0.2, 0.2, 0.035, 18]} />
        <meshStandardMaterial color="#d9c7a5" roughness={0.5} />
      </mesh>
      <mesh position={[-0.3, 1.25, -5.28]}>
        <cylinderGeometry args={[0.22, 0.18, 0.13, 18, 1, true]} />
        <meshStandardMaterial color="#e9dcc4" roughness={0.4} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.04, 1.19 + i * 0.045, -5.56]}>
          <cylinderGeometry args={[0.055, 0.045, 0.05, 12]} />
          <meshStandardMaterial color="#e9e1d2" roughness={0.5} />
        </mesh>
      ))}
      {/* coffee machine */}
      <mesh position={[0.5, 1.44, -5.45]}>
        <boxGeometry args={[0.66, 0.55, 0.44]} />
        <meshStandardMaterial color="#35261c" roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh position={[0.5, 1.43, -5.22]}>
        <planeGeometry args={[0.38, 0.2]} />
        <meshBasicMaterial color="#f0c060" toneMapped={false} />
      </mesh>
      <mesh position={[0.5, 1.19, -5.25]}>
        <boxGeometry args={[0.5, 0.05, 0.3]} />
        <meshStandardMaterial color="#1c1512" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* white garlic sculptures at the bar end */}
      {[1.04, 1.36, 1.68].map((x, i) => (
        <GarlicSculpture key={x} x={x} y={1.15} z={-5.22 - (i % 2) * 0.08} scale={0.98} />
      ))}
    </group>
  );
}

function Hall() {
  return (
    <group>
      {/* blue tufted bench under the emblem wall */}
      <Banquette
        x={-6.2}
        z={-6.86}
        len={3.6}
        base="#1f5772"
        dark="#123a4e"
        light="#2f7d9d"
        tuftKey="blue-emb"
      />
      {/* high table with stools in front of the emblem */}
      <LongTable x={-6.1} z={-5.92} len={1.9} width={0.52} height={1.04} />
      <BentChair x={-6.6} z={-5.34} rotY={Math.PI} tall />
      <BentChair x={-5.6} z={-5.34} rotY={Math.PI} tall />
      <TableCaddy x={-6.1} y={1.1} z={-5.92} />

      {/* round barrel tables with bentwood chairs */}
      <RoundTable x={-3.3} z={-5.6} radius={0.6} />
      <BentChair x={-4.0} z={-5.6} rotY={Math.PI / 2} />
      <BentChair x={-2.6} z={-5.6} rotY={-Math.PI / 2} />
      <BentChair x={-3.3} z={-4.92} rotY={Math.PI} />
      <TableCaddy x={-3.3} y={1.09} z={-5.6} />

      <RoundTable x={-5.8} z={-3.0} radius={0.56} />
      <BentChair x={-5.8} z={-3.68} rotY={0} />
      <BentChair x={-6.45} z={-3.0} rotY={Math.PI / 2} />
      <TableCaddy x={-5.8} y={1.05} z={-3.0} />

      <RoundTable x={-3.3} z={-2.5} radius={0.56} />
      <BentChair x={-3.3} z={-1.82} rotY={0} />
      <BentChair x={-3.95} z={-2.5} rotY={Math.PI / 2} />
      <TableCaddy x={-3.3} y={1.05} z={-2.5} />

      {/* long communal table in the middle of the hall */}
      <LongTable x={-0.7} z={0.9} len={3.2} width={1.0} />
      {[-1.8, -0.7, 0.4].map((x) => (
        <BentChair key={`n-${x}`} x={x} z={0.18} rotY={0} />
      ))}
      {[-1.8, -0.7, 0.4].map((x) => (
        <BentChair key={`s-${x}`} x={x} z={1.62} rotY={Math.PI} />
      ))}
      <TableCaddy x={-1.5} y={0.85} z={0.9} />
      <TableCaddy x={0.1} y={0.85} z={0.9} />

      {/* second communal table on the right */}
      <LongTable x={4.6} z={2.0} len={2.5} width={0.98} />
      {[3.85, 5.35].map((x) => (
        <BentChair key={`rn-${x}`} x={x} z={1.3} rotY={0} />
      ))}
      {[3.85, 5.35].map((x) => (
        <BentChair key={`rs-${x}`} x={x} z={2.7} rotY={Math.PI} />
      ))}
      <TableCaddy x={4.6} y={0.85} z={2.0} />

      {/* dark green button-tufted banquette along the right side */}
      <Banquette
        x={6.95}
        z={-1.7}
        len={2.4}
        rotY={-Math.PI / 2}
        base="#184436"
        dark="#0d2a22"
        light="#26604c"
        tuftKey="green"
      />
      <LongTable x={5.86} z={-1.7} len={1.8} width={0.76} rotY={Math.PI / 2} />
      <BentChair x={5.1} z={-2.2} rotY={Math.PI / 2} />
      <BentChair x={5.1} z={-1.2} rotY={Math.PI / 2} />
      <TableCaddy x={5.86} y={0.85} z={-1.7} rotY={Math.PI / 2} />

      {/* arcade cabinet by the right wall nearer the entrance */}
      <GoblinPunch x={7.15} z={1.15} rotY={-0.3} />

      {/* tall stools along the bar */}
      {[2.85, 4.05, 5.25, 6.45, 7.65].map((x) => (
        <BentChair key={`bar-${x}`} x={x} z={-4.02} rotY={Math.PI} tall color="#2a170d" />
      ))}

      {/* spare barrels in the left far corner */}
      <Barrel x={-8.05} z={-6.0} scale={0.88} />
      <Barrel x={-7.95} z={-5.25} scale={0.72} />
    </group>
  );
}

function Lighting() {
  return (
    <group>
      <ambientLight intensity={0.24} color="#ffd6ae" />
      <hemisphereLight args={['#ffd6a4', '#2a1810', 0.34]} />
      {/* soft warm fill from the hall side so the furniture reads against the photo wall */}
      <pointLight position={[0, 5.8, 3.5]} intensity={26} distance={24} decay={2} color="#ffd2a2" />
      {/* warm pools across the hall and the bar */}
      <pointLight position={[-5.3, 4.4, -3.4]} intensity={24} distance={13} decay={2} color="#ffb45c" />
      <pointLight position={[0.6, 4.8, 0.2]} intensity={26} distance={13} decay={2} color="#ffb45c" />
      <pointLight position={[5.2, 4.2, -4.0]} intensity={28} distance={13} decay={2} color="#ffbe6e" />
      <pointLight position={[5.8, 2.8, -5.6]} intensity={12} distance={9} decay={2} color="#d6e6ff" />
      <pointLight position={[1.6, 2.6, -0.2]} intensity={12} distance={6} decay={2} color="#ffd18a" />
      <Lamp x={-4.6} y={4.95} z={-2.5} />
      <Lamp x={-1.0} y={4.95} z={-1.2} />
      <Lamp x={2.6} y={5.0} z={-2.6} />
      <Lamp x={5.9} y={4.9} z={-3.5} shade="#24382d" />
      <Lamp x={6.0} y={4.85} z={0.4} shade="#3a2a20" />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Normal pub v2 — procedural 3D tavern tuned to the reference frames  */
/* ------------------------------------------------------------------ */

function nRnd(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function nBumpTex(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const t = canvasTexture(`nb-${key}`, w, h, draw, repeat);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

interface NBrickCell {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: number;
  seed: number;
}

function nBrickCells(cols: number, rows: number, w: number, h: number, seed = 1518): NBrickCell[] {
  const rnd = nRnd(seed);
  const bw = w / cols;
  const bh = h / rows;
  const out: NBrickCell[] = [];
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? -bw / 2 : 0;
    for (let c = 0; c < cols + 2; c++) {
      out.push({ x: off + c * bw, y: r * bh, w: bw, h: bh, tone: rnd(), seed: rnd() });
    }
  }
  return out;
}

const NB_BRICK = [
  '#8a6a5b',
  '#937261',
  '#7e5d50',
  '#9c7c67',
  '#ab917d',
  '#6e5247',
  '#8c6a5a',
  '#b5a893',
  '#c0b5a0',
  '#785a4d',
  '#82604f',
  '#9a816c',
];

function nDrawBrickReal(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#b3a48e';
  ctx.fillRect(0, 0, w, h);
  const rnd = nRnd(901);
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(74,58,42,0.14)' : 'rgba(240,230,210,0.10)';
    ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.4, 1 + rnd() * 2.2);
  }
  for (const b of nBrickCells(9, 22, w, h)) {
    const k = Math.floor((b.tone * 0.66 + b.seed * 0.34) * NB_BRICK.length) % NB_BRICK.length;
    const gx = 2 + b.seed * 2.2;
    const gy = 2 + b.tone * 1.6;
    ctx.fillStyle = NB_BRICK[k];
    ctx.fillRect(b.x + gx, b.y + gy, b.w - gx * 2, b.h - gy * 2);
    if (b.seed > 0.52) {
      ctx.fillStyle = `rgba(236,226,208,${(0.1 + (b.tone % 0.22)).toFixed(2)})`;
      ctx.fillRect(
        b.x + gx + b.w * 0.08,
        b.y + gy + 1,
        b.w * (0.4 + ((b.tone * 7) % 0.4)),
        b.h - gy * 2 - 2,
      );
    }
    if (b.tone > 0.72) {
      ctx.fillStyle = `rgba(66,40,30,${(0.18 + (b.seed % 0.2)).toFixed(2)})`;
      ctx.fillRect(
        b.x + gx,
        b.y + gy + (b.h - gy * 2) * 0.55,
        (b.w - gx * 2) * 0.55,
        (b.h - gy * 2) * 0.4,
      );
    }
    ctx.fillStyle = 'rgba(255,238,214,0.16)';
    ctx.fillRect(b.x + gx + 1, b.y + gy + 1, b.w - gx * 2 - 2, 2.4);
    ctx.fillStyle = 'rgba(18,10,7,0.34)';
    ctx.fillRect(b.x + gx, b.y + b.h - gy - 3, b.w - gx * 2, 3.2);
    ctx.fillStyle = 'rgba(18,10,7,0.20)';
    ctx.fillRect(b.x + b.w - gx - 2.4, b.y + gy, 2.4, b.h - gy * 2);
    for (let p = 0; p < 3; p++) {
      const fx = (b.tone * (p + 3) * 37) % 1;
      const fy = (b.seed * (p + 2) * 53) % 1;
      ctx.fillStyle = 'rgba(25,14,9,0.22)';
      ctx.beginPath();
      ctx.arc(b.x + gx + fx * (b.w - gx * 2), b.y + gy + fy * (b.h - gy * 2), 1.5 + (p % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const rad = 30 + rnd() * 90;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(
      0,
      i % 3 === 0 ? 'rgba(226,214,190,0.12)' : i % 3 === 1 ? 'rgba(30,20,14,0.22)' : 'rgba(120,70,40,0.10)',
    );
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 10; i++) {
    const x = rnd() * w;
    const len = 40 + rnd() * 160;
    const dg = ctx.createLinearGradient(0, 0, 0, len);
    dg.addColorStop(0, 'rgba(40,28,18,0.22)');
    dg.addColorStop(1, 'rgba(40,28,18,0)');
    ctx.fillStyle = dg;
    ctx.fillRect(x, 0, 3 + rnd() * 6, len);
  }
}

function nDrawBrickBumpReal(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(0, 0, w, h);
  for (const b of nBrickCells(9, 22, w, h)) {
    const gx = 2 + b.seed * 2.2;
    const gy = 2 + b.tone * 1.6;
    const v = Math.round(150 + b.tone * 80);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(b.x + gx, b.y + gy, b.w - gx * 2, b.h - gy * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(b.x + gx, b.y + gy, b.w - gx * 2, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(b.x + gx, b.y + b.h - gy - 3, b.w - gx * 2, 3);
  }
  const rnd = nRnd(77);
  for (let i = 0; i < 2000; i++) {
    const v = Math.round(rnd() * 255);
    ctx.fillStyle = `rgba(${v},${v},${v},0.12)`;
    ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
}

function nDrawVault(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#604a2c';
  ctx.fillRect(0, 0, w, h);
  const rnd = nRnd(517);
  const palette = ['#6f5438', '#816344', '#8f6f4c', '#5f472f', '#9c7c55', '#7a5d40', '#a58660', '#6a4f35', '#876848'];
  for (const b of nBrickCells(38, 24, w, h, 2107)) {
    const k = Math.floor((b.tone * 0.7 + b.seed * 0.3) * palette.length) % palette.length;
    const g = 1.2 + b.seed * 1.4;
    ctx.fillStyle = palette[k];
    ctx.fillRect(b.x + g, b.y + g, b.w - g * 2, b.h - g * 2);
    if (b.seed > 0.46) {
      ctx.fillStyle = `rgba(236,214,140,${(0.10 + (b.tone % 0.24)).toFixed(2)})`;
      ctx.fillRect(b.x + g, b.y + g, b.w - g * 2, (b.h - g * 2) * 0.6);
    }
    ctx.fillStyle = 'rgba(26,16,8,0.42)';
    ctx.fillRect(b.x + g, b.y + b.h - g - 2, b.w - g * 2, 2);
    ctx.fillStyle = 'rgba(255,226,150,0.10)';
    ctx.fillRect(b.x + g, b.y + g, b.w - g * 2, 1.6);
  }
  // aged ochre limewash: gently warmed near the coves, sooty towards the crown
  const wash = ctx.createLinearGradient(0, 0, w, 0);
  wash.addColorStop(0, 'rgba(196,162,92,0.50)');
  wash.addColorStop(0.07, 'rgba(176,144,84,0.36)');
  wash.addColorStop(0.2, 'rgba(140,114,64,0.22)');
  wash.addColorStop(0.4, 'rgba(56,44,26,0.30)');
  wash.addColorStop(0.5, 'rgba(16,12,7,0.66)');
  wash.addColorStop(0.6, 'rgba(56,44,26,0.30)');
  wash.addColorStop(0.8, 'rgba(140,114,64,0.22)');
  wash.addColorStop(0.93, 'rgba(176,144,84,0.36)');
  wash.addColorStop(1, 'rgba(196,162,92,0.50)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);
  // dirt/stain mottling + soft soot streaks so the wash never reads as striped paint
  for (let i = 0; i < 90; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const dark = rnd() > 0.35;
    ctx.fillStyle = dark ? `rgba(20,15,9,${(0.1 + rnd() * 0.16).toFixed(2)})` : `rgba(206,176,112,${(0.06 + rnd() * 0.1).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 26 + rnd() * 130, 14 + rnd() * 50, rnd() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd() * w;
    const len = 60 + rnd() * 160;
    const sg = ctx.createLinearGradient(0, 0, 0, len);
    sg.addColorStop(0, 'rgba(18,13,8,0.18)');
    sg.addColorStop(1, 'rgba(18,13,8,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, 0, 6 + rnd() * 14, len);
  }
}

function nDrawWood(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const rnd = nRnd(42);
  const tones = ['#6b4528', '#5d3a20', '#77502f', '#64401f'];
  for (let b = 0; b < 4; b++) {
    const y0 = (b * h) / 4;
    const bh = h / 4;
    ctx.fillStyle = tones[b];
    ctx.fillRect(0, y0, w, bh);
    for (let i = 0; i < 26; i++) {
      const y = y0 + 4 + rnd() * (bh - 8);
      ctx.strokeStyle = i % 2 ? 'rgba(40,22,10,0.25)' : 'rgba(214,166,106,0.10)';
      ctx.lineWidth = 1 + rnd() * 2;
      ctx.beginPath();
      const amp = 2 + rnd() * 5;
      const ph = rnd() * 6;
      for (let x = 0; x <= w; x += 32) {
        const yy = y + Math.sin(x * 0.02 + ph) * amp;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(18,9,4,0.55)';
    ctx.fillRect(0, y0 + 1, w, 2);
    ctx.fillStyle = 'rgba(255,220,170,0.06)';
    ctx.fillRect(0, y0 + 4, w, 1.5);
  }
  for (let k = 0; k < 5; k++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const gr = ctx.createRadialGradient(x, y, 1, x, y, 15);
    gr.addColorStop(0, 'rgba(24,12,6,0.8)');
    gr.addColorStop(0.55, 'rgba(44,24,12,0.45)');
    gr.addColorStop(1, 'rgba(44,24,12,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x - 15, y - 15, 30, 30);
  }
}

function nDrawWoodBump(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, w, h);
  const rnd = nRnd(42);
  for (let b = 0; b < 4; b++) {
    const y0 = (b * h) / 4;
    const bh = h / 4;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, y0, w, 3);
    for (let i = 0; i < 26; i++) {
      const y = y0 + 4 + rnd() * (bh - 8);
      ctx.strokeStyle = i % 2 ? 'rgba(30,30,30,0.4)' : 'rgba(220,220,220,0.25)';
      ctx.lineWidth = 1 + rnd() * 2;
      ctx.beginPath();
      const amp = 2 + rnd() * 5;
      const ph = rnd() * 6;
      for (let x = 0; x <= w; x += 32) {
        const yy = y + Math.sin(x * 0.02 + ph) * amp;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  }
}

function nDrawPlanks(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const rnd = nRnd(613);
  const boards = 6;
  const bw = w / boards;
  const tones = ['#7b634a', '#6c5540', '#877056', '#745d46', '#65503b', '#806a50'];
  for (let b = 0; b < boards; b++) {
    ctx.fillStyle = tones[b];
    ctx.fillRect(b * bw, 0, bw, h);
    for (let i = 0; i < 22; i++) {
      const x = b * bw + 4 + rnd() * (bw - 8);
      ctx.strokeStyle = i % 2 ? 'rgba(30,18,10,0.22)' : 'rgba(230,210,180,0.08)';
      ctx.lineWidth = 1 + rnd() * 1.6;
      ctx.beginPath();
      const ph = rnd() * 5;
      for (let y = 0; y <= h; y += 28) {
        const xx = x + Math.sin(y * 0.015 + ph) * 2.5;
        if (y === 0) ctx.moveTo(xx, y);
        else ctx.lineTo(xx, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(12,8,5,0.7)';
    ctx.fillRect(b * bw, 0, 2.5, h);
    ctx.fillStyle = 'rgba(240,230,210,0.10)';
    ctx.fillRect(b * bw + 3, 0, 1.5, h);
    for (const ny of [0.08, 0.52, 0.94]) {
      ctx.fillStyle = 'rgba(25,18,12,0.7)';
      ctx.beginPath();
      ctx.arc(b * bw + bw * 0.25, h * ny, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(b * bw + bw * 0.76, h * ny, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let i = 0; i < 12; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const rad = 20 + rnd() * 60;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, i % 2 ? 'rgba(20,14,10,0.25)' : 'rgba(230,220,200,0.08)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}

function nDrawFloor(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const rnd = nRnd(884);
  const boards = 7;
  const bw = w / boards;
  const tones = ['#4a2d1a', '#3e2616', '#54331e', '#452a18', '#38220f', '#4f301c', '#422818'];
  for (let b = 0; b < boards; b++) {
    ctx.fillStyle = tones[b];
    ctx.fillRect(b * bw, 0, bw, h);
    for (let i = 0; i < 18; i++) {
      const x = b * bw + 3 + rnd() * (bw - 6);
      ctx.strokeStyle = i % 2 ? 'rgba(18,9,4,0.25)' : 'rgba(225,180,120,0.07)';
      ctx.lineWidth = 1 + rnd() * 2;
      ctx.beginPath();
      const ph = rnd() * 6;
      for (let y = 0; y <= h; y += 30) {
        const xx = x + Math.sin(y * 0.017 + ph) * 2.4;
        if (y === 0) ctx.moveTo(xx, y);
        else ctx.lineTo(xx, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(8,5,3,0.7)';
    ctx.fillRect(b * bw, 0, 2.5, h);
    // horizontal joints
    const joint = (((b * 271) % 100) / 100) * h;
    ctx.fillStyle = 'rgba(8,5,3,0.6)';
    ctx.fillRect(b * bw, joint, bw, 2.5);
    ctx.fillRect(b * bw, (joint + h * 0.52) % h, bw, 2.5);
    for (const ny of [0.12, 0.47, 0.82]) {
      ctx.fillStyle = 'rgba(10,7,4,0.65)';
      ctx.beginPath();
      ctx.arc(b * bw + bw * 0.24, h * ((ny + b * 0.07) % 1), 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(b * bw + bw * 0.76, h * ((ny + 0.03 + b * 0.07) % 1), 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,210,150,0.035)';
    ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 3);
  }
  // scuffs and wear paths
  for (let i = 0; i < 14; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const rad = 40 + rnd() * 110;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, i % 2 ? 'rgba(18,10,5,0.22)' : 'rgba(230,190,130,0.07)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
  }
}

function nDrawNightGlass(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  const r = w / 2;
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(0, r);
    ctx.arc(r, r, r, Math.PI, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
  };
  shape();
  ctx.save();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#070d20');
  sky.addColorStop(0.45, '#14213f');
  sky.addColorStop(1, '#27324c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const rnd = nRnd(404);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(230,236,255,${(0.25 + rnd() * 0.5).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(rnd() * w, rnd() * h * 0.42, 0.8 + rnd() * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const moon = ctx.createRadialGradient(w * 0.72, h * 0.14, 2, w * 0.72, h * 0.14, w * 0.3);
  moon.addColorStop(0, 'rgba(210,224,255,0.55)');
  moon.addColorStop(1, 'rgba(210,224,255,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(0, 0, w, h * 0.5);
  ctx.fillStyle = '#dbe4f5';
  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.14, w * 0.055, 0, Math.PI * 2);
  ctx.fill();
  // opposite old-town building
  ctx.fillStyle = '#3b435a';
  ctx.fillRect(w * 0.04, h * 0.24, w * 0.92, h * 0.62);
  ctx.fillStyle = '#2c354c';
  ctx.beginPath();
  ctx.moveTo(w * 0.02, h * 0.225);
  ctx.lineTo(w * 0.2, h * 0.13);
  ctx.lineTo(w * 0.82, h * 0.13);
  ctx.lineTo(w * 0.98, h * 0.225);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#aebbd2';
  ctx.beginPath();
  ctx.moveTo(w * 0.2, h * 0.13);
  ctx.lineTo(w * 0.82, h * 0.13);
  ctx.lineTo(w * 0.9, h * 0.175);
  ctx.lineTo(w * 0.12, h * 0.175);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c6d1e6';
  ctx.fillRect(w * 0.03, h * 0.225, w * 0.94, h * 0.024);
  const lit = ['#ffd489', '#ffcf7a', '#ffbe5e', '#1a2438', '#ffd489', '#18213a', '#ffc978', '#f6b55a', '#ffd489', '#1b2740'];
  let li = 0;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const x = w * (0.11 + col * 0.21);
      const y = h * (0.285 + row * 0.145);
      const ww = w * 0.145;
      const wh = h * 0.1;
      const c = lit[li++ % lit.length];
      ctx.fillStyle = '#6d7489';
      ctx.fillRect(x - 4, y - 4, ww + 8, wh + 8);
      ctx.fillStyle = c;
      if (c !== '#1a2438' && c !== '#18213a' && c !== '#1b2740') {
        const gl = ctx.createRadialGradient(x + ww / 2, y + wh / 2, 2, x + ww / 2, y + wh / 2, ww * 0.9);
        gl.addColorStop(0, '#ffe9b8');
        gl.addColorStop(0.6, c);
        gl.addColorStop(1, '#b57a35');
        ctx.fillStyle = gl;
      }
      ctx.fillRect(x, y, ww, wh);
      ctx.fillStyle = 'rgba(15,20,32,0.65)';
      ctx.fillRect(x + ww / 2 - 2, y, 4, wh);
      ctx.fillRect(x, y + wh * 0.48, ww, 4);
      ctx.fillStyle = '#d6e0f0';
      ctx.fillRect(x - 6, y + wh + 4, ww + 12, 5);
    }
  }
  // ground-floor shop with warm windows and reversed sign
  ctx.fillStyle = '#161d30';
  ctx.fillRect(w * 0.05, h * 0.63, w * 0.9, h * 0.22);
  ctx.fillStyle = '#e8d7ab';
  ctx.font = `700 ${Math.round(w * 0.052)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(w / 2, h * 0.655);
  ctx.scale(-1, 1);
  ctx.fillText('MEAD & MEAT', 0, 0);
  ctx.restore();
  for (const sx of [0.12, 0.56]) {
    const gx = w * sx;
    const gy = h * 0.7;
    const gw = w * 0.32;
    const gh = h * 0.15;
    const gl = ctx.createLinearGradient(0, gy, 0, gy + gh);
    gl.addColorStop(0, '#ffe0a0');
    gl.addColorStop(1, '#a86a34');
    ctx.fillStyle = '#5e4930';
    ctx.fillRect(gx - 5, gy - 5, gw + 10, gh + 10);
    ctx.fillStyle = gl;
    ctx.fillRect(gx, gy, gw, gh);
    ctx.fillStyle = 'rgba(60,35,18,0.5)';
    ctx.fillRect(gx + gw * 0.3, gy + gh * 0.35, gw * 0.11, gh * 0.65);
    ctx.fillRect(gx + gw * 0.62, gy + gh * 0.42, gw * 0.1, gh * 0.58);
    ctx.fillStyle = '#7c2a24';
    ctx.fillRect(gx, gy - h * 0.02, gw, h * 0.02);
  }
  // snowy pavement + railing + lamp glow
  ctx.fillStyle = '#8490a8';
  ctx.fillRect(0, h * 0.84, w, h * 0.16);
  ctx.fillStyle = '#c8d3e8';
  ctx.beginPath();
  ctx.ellipse(w * 0.3, h * 0.86, w * 0.5, h * 0.035, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(14,18,30,0.85)';
  for (let i = 0; i < 7; i++) ctx.fillRect(w * (0.08 + i * 0.13), h * 0.8, 4, h * 0.09);
  ctx.fillRect(w * 0.05, h * 0.815, w * 0.88, 5);
  const lamp = ctx.createRadialGradient(w * 0.12, h * 0.62, 2, w * 0.12, h * 0.62, w * 0.3);
  lamp.addColorStop(0, 'rgba(255,206,120,0.65)');
  lamp.addColorStop(1, 'rgba(255,206,120,0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(0, h * 0.35, w, h * 0.5);
  // falling snow
  for (let i = 0; i < 150; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const rad = 0.8 + rnd() * 2.8;
    ctx.fillStyle = `rgba(240,246,255,${(0.25 + rnd() * 0.6).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 16; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.strokeStyle = 'rgba(240,246,255,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 10);
    ctx.stroke();
  }
  // mullions
  ctx.fillStyle = '#1a1410';
  ctx.fillRect(w / 2 - 4, 0, 8, h);
  ctx.fillRect(0, h * 0.5, w, 8);
  ctx.fillRect(0, h * 0.76, w, 7);
  ctx.fillStyle = 'rgba(190,205,235,0.06)';
  ctx.beginPath();
  ctx.moveTo(w * 0.15, 0);
  ctx.lineTo(w * 0.42, 0);
  ctx.lineTo(w * 0.1, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#5d5446';
  ctx.lineWidth = 22;
  shape();
  ctx.stroke();
  ctx.strokeStyle = '#2b241d';
  ctx.lineWidth = 8;
  shape();
  ctx.stroke();
}

function nDrawStretchCeilingV2(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0e1626');
  bg.addColorStop(0.5, '#17223a');
  bg.addColorStop(1, '#0c1322');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  // fabric sheen streaks
  for (let i = 0; i < 12; i++) {
    const x = (i / 12) * w + 10;
    const g = ctx.createLinearGradient(x - 30, 0, x + 30, 0);
    g.addColorStop(0, 'rgba(150,170,215,0)');
    g.addColorStop(0.5, 'rgba(150,170,215,0.08)');
    g.addColorStop(1, 'rgba(150,170,215,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 30, 0, 60, h);
  }
  // woven damask diamonds
  const step = 96;
  for (let gy = 0; gy <= h + step; gy += step) {
    for (let gx = 0; gx <= w + step; gx += step) {
      const cx = gx + ((gy / step) % 2 ? step / 2 : 0);
      const cy = gy;
      ctx.strokeStyle = 'rgba(196,160,84,0.26)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - step * 0.36);
      ctx.lineTo(cx + step * 0.3, cy);
      ctx.lineTo(cx, cy + step * 0.36);
      ctx.lineTo(cx - step * 0.3, cy);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = 'rgba(196,160,84,0.14)';
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(196,160,84,0.20)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, step * 0.17, 0, Math.PI * 2);
      ctx.stroke();
      // little florets
      for (let a = 0; a < 4; a++) {
        const ang = (a / 4) * Math.PI * 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.ellipse(
          cx + Math.cos(ang) * step * 0.24,
          cy + Math.sin(ang) * step * 0.24,
          10,
          5,
          ang,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
    }
  }
}

function nDrawValanceV2(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  const bandH = h * 0.22;
  const band = ctx.createLinearGradient(0, 0, 0, bandH);
  band.addColorStop(0, '#9a7c4d');
  band.addColorStop(0.45, '#7a5f39');
  band.addColorStop(1, '#4e3a20');
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, w, bandH);
  const unit = w / 20;
  for (let i = 0; i < 20; i++) {
    const cx = i * unit + unit / 2;
    const cy = bandH * 0.5;
    ctx.strokeStyle = 'rgba(38,24,10,0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - bandH * 0.36);
    ctx.quadraticCurveTo(cx + unit * 0.42, cy, cx, cy + bandH * 0.36);
    ctx.quadraticCurveTo(cx - unit * 0.42, cy, cx, cy - bandH * 0.36);
    ctx.stroke();
    ctx.fillStyle = 'rgba(140,44,28,0.85)';
    ctx.beginPath();
    ctx.arc(cx, cy, unit * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(238,214,168,0.85)';
    ctx.beginPath();
    ctx.arc(cx, cy, unit * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(216,178,92,0.9)';
  ctx.fillRect(0, 0, w, 6);
  ctx.fillRect(0, bandH - 5, w, 5);
  const swags = 6;
  const sUnit = w / swags;
  const top = bandH;
  const edgeAt = (x: number) => {
    const t = ((((x % sUnit) + sUnit) % sUnit) / sUnit) * 2 - 1;
    return h * 0.7 + (1 - t * t) * h * 0.14;
  };
  ctx.beginPath();
  ctx.moveTo(0, top);
  ctx.lineTo(w, top);
  for (let x = w; x >= 0; x -= 6) ctx.lineTo(x, edgeAt(x));
  ctx.closePath();
  const drape = ctx.createLinearGradient(0, top, 0, h * 0.86);
  drape.addColorStop(0, '#233253');
  drape.addColorStop(0.4, '#182440');
  drape.addColorStop(1, '#0a111f');
  ctx.fillStyle = drape;
  ctx.fill();
  for (let i = 0; i < 80; i++) {
    const x = (i * 89.7) % w;
    ctx.strokeStyle = i % 2 ? 'rgba(120,146,196,0.15)' : 'rgba(0,0,0,0.32)';
    ctx.lineWidth = 5 + (i % 4) * 3;
    ctx.beginPath();
    ctx.moveTo(x, top + 5);
    ctx.lineTo(x + ((i % 3) - 1) * 12, edgeAt(x) - 6);
    ctx.stroke();
  }
  // gold trim along the scalloped edge
  ctx.beginPath();
  for (let x = 0; x <= w; x += 6) {
    if (x === 0) ctx.moveTo(x, edgeAt(x));
    else ctx.lineTo(x, edgeAt(x));
  }
  ctx.strokeStyle = 'rgba(216,178,92,0.85)';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function nDrawPunch(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: 'face' | 'side' | 'shadow',
) {
  ctx.clearRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const row = (text: string, y: number, maxSize: number, maxWidth: number) => {
    let size = maxSize;
    ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
    while (ctx.measureText(text).width > maxWidth && size > 40) {
      size -= 4;
      ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
    }
    if (mode === 'face') {
      const face = ctx.createLinearGradient(0, y - size * 0.5, 0, y + size * 0.5);
      face.addColorStop(0, '#ee5a36');
      face.addColorStop(0.42, '#d62f20');
      face.addColorStop(1, '#9e1a12');
      ctx.fillStyle = face;
      ctx.fillText(text, w / 2, y);
      ctx.strokeStyle = 'rgba(255,176,120,0.55)';
      ctx.lineWidth = 3;
      ctx.strokeText(text, w / 2, y);
      // inner bevel shade
      ctx.fillStyle = 'rgba(80,8,4,0.28)';
      ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y + size * 0.2, w, size * 0.5);
      ctx.clip();
      ctx.fillText(text, w / 2, y);
      ctx.restore();
    } else if (mode === 'side') {
      ctx.fillStyle = '#6b0f0b';
      ctx.fillText(text, w / 2, y);
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillText(text, w / 2, y);
    }
  };
  row('ГОБЛИНСКИЙ', 112, 152, 950);
  row('ПУНШЪ', 292, 188, 800);
}

function nDrawBanner(ctx: CanvasRenderingContext2D, w: number, h: number, kind: 'blue' | 'red') {
  const navy = kind === 'blue';
  ctx.fillStyle = navy ? '#0e2138' : '#2a1210';
  ctx.fillRect(0, 0, w, h);
  const grd = ctx.createLinearGradient(0, 0, w, 0);
  grd.addColorStop(0, 'rgba(0,0,0,0.4)');
  grd.addColorStop(0.3, 'rgba(255,255,255,0.06)');
  grd.addColorStop(0.55, 'rgba(255,255,255,0.1)');
  grd.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, w, h);
  const trim = '#d8b25c';
  ctx.strokeStyle = trim;
  ctx.lineWidth = 7;
  ctx.strokeRect(9, 9, w - 18, h - 18);
  ctx.fillStyle = trim;
  ctx.fillRect(18, 30, w - 36, 58);
  ctx.fillStyle = '#1b1208';
  ctx.font = `800 ${Math.round(w * 0.16)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1518', w / 2, 60);
  // harp
  ctx.strokeStyle = trim;
  ctx.lineWidth = 6;
  const hx = w / 2;
  const hy = h * 0.39;
  const hs = w * 0.2;
  ctx.beginPath();
  ctx.moveTo(hx - hs, hy - hs * 1.1);
  ctx.lineTo(hx - hs, hy + hs * 1.2);
  ctx.lineTo(hx + hs * 0.95, hy + hs * 1.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hx - hs * 0.05, hy - hs, hs * 1.05, Math.PI * 0.84, Math.PI * 0.06, true);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx - hs, hy + hs * 1.2);
  ctx.quadraticCurveTo(hx + hs * 0.6, hy + hs * 0.7, hx + hs * 0.9, hy - hs * 1.05);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = 'rgba(216,178,92,0.7)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(hx - hs * 0.78 + i * hs * 0.32, hy - hs * 0.62);
    ctx.lineTo(hx - hs * 0.78 + i * hs * 0.32, hy + hs * 1.02);
    ctx.stroke();
  }
  const fitLine = (text: string, weight: string, maxSize: number, y: number, color: string) => {
    let size = maxSize;
    ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
    while (ctx.measureText(text).width > w - 52 && size > 10) {
      size -= 1;
      ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
    }
    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, y);
  };
  fitLine(navy ? 'GOBLINNES' : 'ГОБЛИНСКИЙ', '800', Math.round(w * (navy ? 0.145 : 0.12)), h * 0.66, '#f0e6cf');
  fitLine(navy ? 'Goblin Punch' : 'ПУНШЪ', 'italic 700', Math.round(w * 0.125), h * 0.76, '#cc4a30');
  ctx.fillStyle = trim;
  ctx.fillRect(26, h - 72, w - 52, 4);
}

function nDrawArt(ctx: CanvasRenderingContext2D, w: number, h: number, variant: string) {
  const rnd = nRnd(variant.length * 97 + 11);
  switch (variant) {
    case 'pink': {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#f7b08f');
      sky.addColorStop(0.45, '#f09a7c');
      sky.addColorStop(0.7, '#e76a5c');
      sky.addColorStop(1, '#8f2f3c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.arc(w * 0.68, h * 0.2, w * 0.16, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        ctx.strokeStyle = 'rgba(255,214,106,0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w * 0.68 + Math.cos(a) * w * 0.19, h * 0.2 + Math.sin(a) * w * 0.19);
        ctx.lineTo(w * 0.68 + Math.cos(a) * w * 0.26, h * 0.2 + Math.sin(a) * w * 0.26);
        ctx.stroke();
      }
      ctx.fillStyle = '#b8433f';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      ctx.lineTo(w * 0.22, h * 0.4);
      ctx.lineTo(w * 0.4, h * 0.56);
      ctx.lineTo(w * 0.62, h * 0.33);
      ctx.lineTo(w * 0.84, h * 0.52);
      ctx.lineTo(w, h * 0.44);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#7c2a3a';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.78);
      ctx.lineTo(w * 0.3, h * 0.6);
      ctx.lineTo(w * 0.55, h * 0.72);
      ctx.lineTo(w * 0.8, h * 0.58);
      ctx.lineTo(w, h * 0.7);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      // pink monster / serpent
      ctx.strokeStyle = '#ff8a2a';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = -20; x <= w + 20; x += 8) {
        const y = h * 0.72 + Math.sin(x * 0.04) * h * 0.11 + Math.sin(x * 0.09) * h * 0.03;
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = '#c2211a';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = '#7c1c1c';
      for (let i = 0; i < 9; i++) {
        const x = w * (0.08 + i * 0.1);
        const y = h * 0.71 + Math.sin(x * 0.04) * h * 0.11;
        ctx.beginPath();
        ctx.moveTo(x - 7, y - 12);
        ctx.lineTo(x, y - 32);
        ctx.lineTo(x + 7, y - 12);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,220,200,0.55)';
      for (const [cx, cy, cw] of [
        [0.2, 0.16, 0.22],
        [0.45, 0.27, 0.18],
        [0.86, 0.4, 0.2],
      ] as const) {
        ctx.beginPath();
        ctx.ellipse(w * cx, h * cy, w * cw * 0.5, h * 0.035, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'orange': {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#f6b24a');
      sky.addColorStop(0.5, '#ef8b3a');
      sky.addColorStop(1, '#7b2a1c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fbe07a';
      ctx.beginPath();
      ctx.arc(w * 0.3, h * 0.26, w * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8c2a20';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(0, h * (0.55 + i * 0.08));
        ctx.quadraticCurveTo(w * 0.5, h * (0.4 + i * 0.07), w, h * (0.56 + i * 0.08));
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = i % 2 ? '#a63a24' : '#7a221c';
      }
      // stylized creature
      ctx.fillStyle = '#f6d07a';
      ctx.beginPath();
      ctx.ellipse(w * 0.55, h * 0.46, w * 0.22, h * 0.14, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2a130c';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.43, w * 0.03, 0, Math.PI * 2);
      ctx.arc(w * 0.62, h * 0.42, w * 0.03, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b12a1c';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(w * 0.45, h * 0.55);
      ctx.quadraticCurveTo(w * 0.6, h * 0.62, w * 0.72, h * 0.5);
      ctx.stroke();
      for (let i = 0; i < 9; i++) {
        ctx.strokeStyle = 'rgba(255,236,170,0.8)';
        ctx.lineWidth = 4;
        const a = (i / 9) * Math.PI + 0.3;
        ctx.beginPath();
        ctx.moveTo(w * 0.2, h * 0.3);
        ctx.lineTo(w * 0.2 + Math.cos(a) * w * 0.3, h * 0.3 + Math.sin(a) * h * 0.2);
        ctx.stroke();
      }
      break;
    }
    case 'goblinia': {
      ctx.fillStyle = '#e6cd9c';
      ctx.fillRect(0, 0, w, h);
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
      sky.addColorStop(0, '#e8b76a');
      sky.addColorStop(1, '#f2dcae');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.55);
      ctx.fillStyle = '#f7e6b4';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.34, w * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9a5b3c';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.55);
      ctx.lineTo(w * 0.28, h * 0.38);
      ctx.lineTo(w * 0.48, h * 0.5);
      ctx.lineTo(w * 0.7, h * 0.34);
      ctx.lineTo(w, h * 0.52);
      ctx.lineTo(w, h * 0.7);
      ctx.lineTo(0, h * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6d3d2b';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.66);
      ctx.lineTo(w * 0.3, h * 0.5);
      ctx.lineTo(w * 0.55, h * 0.62);
      ctx.lineTo(w * 0.8, h * 0.48);
      ctx.lineTo(w, h * 0.62);
      ctx.lineTo(w, h * 0.78);
      ctx.lineTo(0, h * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a2620';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.76);
      ctx.lineTo(w, h * 0.76);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      // door on hill
      ctx.fillStyle = '#d8b25c';
      ctx.beginPath();
      ctx.arc(w * 0.68, h * 0.63, w * 0.09, Math.PI, 0);
      ctx.lineTo(w * 0.77, h * 0.76);
      ctx.lineTo(w * 0.59, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1e';
      ctx.beginPath();
      ctx.arc(w * 0.68, h * 0.64, w * 0.065, Math.PI, 0);
      ctx.lineTo(w * 0.745, h * 0.76);
      ctx.lineTo(w * 0.615, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1c120c';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#1c120c';
      ctx.font = `800 ${Math.round(w * 0.125)}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = 'center';
      ctx.fillText('VISIT', w / 2, h * 0.09);
      ctx.font = `800 ${Math.round(w * 0.115)}px Georgia, "Times New Roman", serif`;
      ctx.fillText('GOBLINIA', w / 2, h * 0.9);
      ctx.font = `italic 700 ${Math.round(w * 0.075)}px Georgia, "Times New Roman", serif`;
      ctx.fillText('the Shire', w / 2, h * 0.955);
      break;
    }
    case 'parchment': {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#d9c69b');
      bg.addColorStop(0.5, '#c8b182');
      bg.addColorStop(1, '#b59a68');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(80,50,20,0.08)' : 'rgba(255,240,200,0.08)';
        ctx.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 40, 1 + rnd() * 3);
      }
      ctx.fillStyle = '#3a2a18';
      ctx.font = `800 ${Math.round(w * 0.13)}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = 'center';
      ctx.fillText('ХРОНИКИ', w / 2, h * 0.13);
      ctx.font = `700 ${Math.round(w * 0.085)}px Georgia, "Times New Roman", serif`;
      ctx.fillText('КЛАНА', w / 2, h * 0.2);
      ctx.strokeStyle = '#4a3620';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.235);
      ctx.lineTo(w * 0.84, h * 0.235);
      ctx.stroke();
      // tiny goblin sigil
      ctx.fillStyle = '#4a3620';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.36, w * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c8b182';
      ctx.beginPath();
      ctx.moveTo(w / 2 - w * 0.06, h * 0.34);
      ctx.lineTo(w / 2 - w * 0.01, h * 0.36);
      ctx.lineTo(w / 2 - w * 0.06, h * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w / 2 + w * 0.06, h * 0.34);
      ctx.lineTo(w / 2 + w * 0.01, h * 0.36);
      ctx.lineTo(w / 2 + w * 0.06, h * 0.38);
      ctx.closePath();
      ctx.fill();
      // text lines
      for (let i = 0; i < 14; i++) {
        const y = h * (0.5 + i * 0.032);
        ctx.fillStyle = 'rgba(50,34,18,0.72)';
        ctx.fillRect(w * 0.12 + (i % 3) * 8, y, w * (0.5 + ((i * 37) % 30) / 100), 3.5);
      }
      break;
    }
    case 'wanted': {
      ctx.fillStyle = '#d7c091';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(90,60,30,0.08)' : 'rgba(255,245,215,0.1)';
        ctx.fillRect(rnd() * w, rnd() * h, 8 + rnd() * 40, 2 + rnd() * 6);
      }
      ctx.fillStyle = '#2a1c10';
      ctx.textAlign = 'center';
      {
        let size = Math.round(w * 0.17);
        ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
        while (ctx.measureText('РАЗЫСКИВАЕТСЯ').width > w * 0.86 && size > 12) {
          size -= 1;
          ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
        }
      }
      ctx.fillText('РАЗЫСКИВАЕТСЯ', w / 2, h * 0.14);
      ctx.strokeStyle = '#2a1c10';
      ctx.lineWidth = 4;
      ctx.strokeRect(w * 0.08, h * 0.2, w * 0.84, h * 0.5);
      // chalk sketch: grinning goblin head with pointed ears and fangs
      ctx.fillStyle = 'rgba(60,40,24,0.16)';
      ctx.fillRect(w * 0.1, h * 0.22, w * 0.8, h * 0.46);
      ctx.strokeStyle = '#2a1c10';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      // head
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.45, w * 0.19, h * 0.15, 0, 0, Math.PI * 2);
      ctx.stroke();
      // pointed ears
      ctx.beginPath();
      ctx.moveTo(w * 0.33, h * 0.4);
      ctx.lineTo(w * 0.15, h * 0.3);
      ctx.lineTo(w * 0.34, h * 0.48);
      ctx.moveTo(w * 0.67, h * 0.4);
      ctx.lineTo(w * 0.85, h * 0.3);
      ctx.lineTo(w * 0.66, h * 0.48);
      ctx.stroke();
      // brows
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.4);
      ctx.lineTo(w * 0.46, h * 0.42);
      ctx.moveTo(w * 0.64, h * 0.4);
      ctx.lineTo(w * 0.54, h * 0.42);
      ctx.stroke();
      // eyes
      ctx.fillStyle = '#2a1c10';
      ctx.beginPath();
      ctx.ellipse(w * 0.42, h * 0.45, w * 0.03, h * 0.02, 0, 0, Math.PI * 2);
      ctx.ellipse(w * 0.58, h * 0.45, w * 0.03, h * 0.02, 0, 0, Math.PI * 2);
      ctx.fill();
      // nose
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.47);
      ctx.lineTo(w * 0.47, h * 0.52);
      ctx.lineTo(w * 0.5, h * 0.53);
      ctx.stroke();
      // toothy grin with two fangs
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(w * 0.37, h * 0.55);
      ctx.quadraticCurveTo(w * 0.5, h * 0.63, w * 0.63, h * 0.55);
      ctx.stroke();
      ctx.fillStyle = '#d7c091';
      for (const f of [0.42, 0.58]) {
        ctx.beginPath();
        ctx.moveTo(w * f - w * 0.022, h * 0.575);
        ctx.lineTo(w * f, h * 0.615);
        ctx.lineTo(w * f + w * 0.022, h * 0.575);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#2a1c10';
      ctx.font = `700 ${Math.round(w * 0.075)}px Georgia, "Times New Roman", serif`;
      ctx.fillText('Награда: 1000', w / 2, h * 0.79);
      ctx.fillText('золотых', w / 2, h * 0.86);
      break;
    }
    default: {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#2f3f52');
      g.addColorStop(1, '#1b2532');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c8a45e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w * 0.26, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(w / 2, h / 2);
        ctx.lineTo(w / 2 + Math.cos(a) * w * 0.36, h / 2 + Math.sin(a) * w * 0.36);
        ctx.stroke();
      }
      break;
    }
  }
  // canvas edge vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function nDrawBarrelLid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w / 2;
  const cy = h / 2;
  const r = w * 0.47;
  ctx.clearRect(0, 0, w, h);
  const wood = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
  wood.addColorStop(0, '#7c5028');
  wood.addColorStop(0.7, '#5d3a1c');
  wood.addColorStop(1, '#3a2210');
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // plank seams
  ctx.strokeStyle = 'rgba(24,12,6,0.6)';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    const x = cx + i * r * 0.28;
    const half = Math.sqrt(Math.max(0, r * r - (i * r * 0.28) ** 2));
    ctx.beginPath();
    ctx.moveTo(x, cy - half);
    ctx.lineTo(x, cy + half);
    ctx.stroke();
  }
  // carved ring
  ctx.strokeStyle = '#caa25a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(202,162,90,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  // goblin face
  ctx.fillStyle = '#2a1a0e';
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.04, r * 0.3, r * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#caa25a';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.2, cy - r * 0.14);
  ctx.lineTo(cx - r * 0.07, cy - r * 0.06);
  ctx.lineTo(cx - r * 0.2, cy - r * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.2, cy - r * 0.14);
  ctx.lineTo(cx + r * 0.07, cy - r * 0.06);
  ctx.lineTo(cx + r * 0.2, cy - r * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7c2a1c';
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.1, r * 0.07, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#caa25a';
  ctx.font = `800 ${Math.round(w * 0.11)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1518', cx, cy + r * 0.55);
}

function nDrawMenu(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#18211f';
  ctx.fillRect(12, 12, w - 24, h - 24);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let i = 0; i < 40; i++) {
    const r = nRnd(i * 13 + 3);
    ctx.fillRect(16 + r() * (w - 32), 16 + r() * (h - 32), 12 + r() * 30, 1 + r() * 2);
  }
  ctx.fillStyle = '#e9e2cc';
  ctx.textAlign = 'center';
  ctx.font = `800 ${Math.round(w * 0.16)}px Georgia, "Times New Roman", serif`;
  ctx.fillText('МЕНЮ', w / 2, h * 0.2);
  ctx.strokeStyle = 'rgba(233,226,204,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.22, h * 0.25);
  ctx.lineTo(w * 0.78, h * 0.25);
  ctx.stroke();
  const items: Array<[string, string]> = [
    ['Эль', '3'],
    ['Мёд', '4'],
    ['Пунш', '5'],
    ['Жаркое', '7'],
    ['Пирог', '3'],
  ];
  ctx.font = `600 ${Math.round(w * 0.11)}px Georgia, "Times New Roman", serif`;
  items.forEach(([name, price], i) => {
    const y = h * (0.36 + i * 0.115);
    ctx.textAlign = 'left';
    ctx.fillText(name, w * 0.12, y);
    ctx.textAlign = 'right';
    ctx.fillText(price, w * 0.88, y);
  });
  ctx.fillStyle = 'rgba(233,226,204,0.6)';
  ctx.font = `italic 600 ${Math.round(w * 0.085)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Гоблинский Пуншъ', w / 2, h * 0.92);
}

/* ---------------------------- helpers ----------------------------- */

function useNWood(tint = '#ffffff', rough = 0.4): THREE.MeshStandardMaterial {
  return useMemo(() => {
    const map = canvasTexture('n-wood-map', 512, 512, nDrawWood);
    const bump = nBumpTex('wood', 512, 512, nDrawWoodBump);
    return new THREE.MeshStandardMaterial({
      map,
      bumpMap: bump,
      bumpScale: 0.035,
      color: tint,
      roughness: rough,
      metalness: 0.06,
    });
  }, [tint, rough]);
}

function NCyl({
  a,
  b,
  r,
  r2,
  color,
  rough = 0.8,
  metal = 0,
}: {
  a: [number, number, number];
  b: [number, number, number];
  r: number;
  r2?: number;
  color: string;
  rough?: number;
  metal?: number;
}) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(0.001, dir.length());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[r2 ?? r, r, len, 10]} />
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} />
    </mesh>
  );
}

function NGlow({
  x,
  y,
  z,
  color,
  size = 0.5,
  opacity = 0.5,
}: {
  x: number;
  y: number;
  z: number;
  color: string;
  size?: number;
  opacity?: number;
}) {
  return (
    <sprite position={[x, y, z]} scale={[size, size, 1]}>
      <spriteMaterial
        map={glowTexture()}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

function NCandle({ x, y, z, scale = 1 }: { x: number; y: number; z: number; scale?: number }) {
  return (
    <group position={[x, y, z]} scale={scale}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.05, 0.056, 0.12, 12, 1, true]} />
        <meshStandardMaterial color="#c9a26a" roughness={0.18} metalness={0.15} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.055, 0]}>
        <cylinderGeometry args={[0.034, 0.038, 0.09, 10]} />
        <meshStandardMaterial color="#f0e3c6" roughness={0.55} emissive="#7a5a22" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[0, 0.125, 0]}>
        <sphereGeometry args={[0.02, 8, 6]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </mesh>
      <NGlow x={0} y={0.14} z={0} color="#ffb84d" size={0.46} opacity={0.55} />
    </group>
  );
}

function NLamp({
  x,
  z,
  y = 4.6,
  top = 6.35,
  shade = '#1f3a2e',
  color = '#ffcf8a',
  size = 1,
}: {
  x: number;
  z: number;
  y?: number;
  top?: number;
  shade?: string;
  color?: string;
  size?: number;
}) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, (y + top) / 2 + 0.16, 0]}>
        <cylinderGeometry args={[0.012, 0.012, Math.max(0.1, top - y - 0.1), 5]} />
        <meshStandardMaterial color="#0d0a08" roughness={0.7} />
      </mesh>
      <mesh position={[0, y + 0.07, 0]}>
        <coneGeometry args={[0.31 * size, 0.36 * size, 22, 1, true]} />
        <meshStandardMaterial color={shade} roughness={0.45} metalness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, y - 0.045, 0]}>
        <sphereGeometry args={[0.072 * size, 12, 10]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {/* soft haze cone under the shade */}
      <mesh position={[0, y - 0.08 - (y - 0.3) / 2, 0]} renderOrder={1}>
        <coneGeometry args={[1.5 * size, y - 0.3, 20, 1, true]} />
        <meshBasicMaterial
          map={lampConeTexture()}
          color={color}
          transparent
          opacity={0.12}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <NGlow x={0} y={y - 0.06} z={0} color={color} size={0.92 * size} opacity={0.5} />
    </group>
  );
}

function NBottle({
  x,
  y,
  z,
  color,
  h = 0.3,
  r = 0.05,
}: {
  x: number;
  y: number;
  z: number;
  color: string;
  h?: number;
  r?: number;
}) {
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, h * 0.38, 0]}>
        <cylinderGeometry args={[r, r * 1.04, h * 0.76, 10]} />
        <meshStandardMaterial color={color} roughness={0.14} metalness={0.18} emissive={color} emissiveIntensity={0.1} />
      </mesh>
      <mesh position={[0, h * 0.8, 0]}>
        <cylinderGeometry args={[r * 0.34, r * 0.8, h * 0.2, 10]} />
        <meshStandardMaterial color={color} roughness={0.14} metalness={0.18} />
      </mesh>
      <mesh position={[0, h * 0.94, 0]}>
        <cylinderGeometry args={[r * 0.3, r * 0.3, h * 0.12, 8]} />
        <meshStandardMaterial color="#2a2018" roughness={0.5} />
      </mesh>
      <mesh position={[0, h * 0.42, r * 0.98]}>
        <planeGeometry args={[r * 1.2, h * 0.24]} />
        <meshBasicMaterial color="#e8dcc0" toneMapped={false} />
      </mesh>
    </group>
  );
}

function NTeapot({
  x,
  y,
  z,
  color,
  scale = 1,
}: {
  x: number;
  y: number;
  z: number;
  color: string;
  scale?: number;
}) {
  return (
    <group position={[x, y, z]} scale={scale}>
      <mesh position={[0, 0.13, 0]} scale={[1, 0.86, 1]}>
        <sphereGeometry args={[0.125, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[-0.135, 0.17, 0]} rotation-z={0.85}>
        <cylinderGeometry args={[0.016, 0.034, 0.16, 8]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[0.125, 0.14, 0]} rotation-z={-0.25}>
        <torusGeometry args={[0.066, 0.016, 6, 12, Math.PI * 1.35]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.046, 0.078, 0.036, 12]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.288, 0]}>
        <sphereGeometry args={[0.026, 8, 6]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.135, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.119, 0.008, 6, 22]} />
        <meshStandardMaterial color="#e6d8b8" roughness={0.4} metalness={0.3} />
      </mesh>
    </group>
  );
}

function NMug({
  x,
  y,
  z,
  rotY = 0,
  color = '#e3d6ba',
}: {
  x: number;
  y: number;
  z: number;
  rotY?: number;
  color?: string;
}) {
  return (
    <group position={[x, y, z]} rotation-y={rotY}>
      <mesh position={[0, 0.085, 0]}>
        <cylinderGeometry args={[0.052, 0.046, 0.17, 14]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.172, 0]}>
        <cylinderGeometry args={[0.05, 0.052, 0.02, 14]} />
        <meshStandardMaterial color="#f3ead2" roughness={0.6} />
      </mesh>
      <mesh position={[0.065, 0.09, 0]} rotation-z={Math.PI / 2}>
        <torusGeometry args={[0.045, 0.012, 6, 12]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </group>
  );
}

function NFramedArt({
  x,
  y,
  z,
  w,
  h,
  rotY = 0,
  variant,
  frame = '#3a2414',
  trim = '#b8893f',
}: {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  rotY?: number;
  variant: string;
  frame?: string;
  trim?: string;
}) {
  const tex = useMemo(
    () => canvasTexture(`n-art-${variant}-${Math.round(w * 100)}-${Math.round(h * 100)}`, 384, 480, (c, cw, ch) => nDrawArt(c, cw, ch, variant)),
    [variant, w, h],
  );
  return (
    <group position={[x, y, z]} rotation-y={rotY}>
      <mesh>
        <boxGeometry args={[w, h, 0.075]} />
        <meshStandardMaterial color={frame} roughness={0.55} metalness={0.15} />
      </mesh>
      {[h / 2 - 0.035, -h / 2 + 0.035].map((yy) => (
        <mesh key={yy} position={[0, yy, 0.045]}>
          <boxGeometry args={[w, 0.07, 0.06]} />
          <meshStandardMaterial color={trim} roughness={0.32} metalness={0.55} />
        </mesh>
      ))}
      {[w / 2 - 0.035, -w / 2 + 0.035].map((xx) => (
        <mesh key={xx} position={[xx, 0, 0.045]}>
          <boxGeometry args={[0.07, h, 0.06]} />
          <meshStandardMaterial color={trim} roughness={0.32} metalness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.043]}>
        <planeGeometry args={[w - 0.14, h - 0.14]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

function NPunchLetters({ x, y, z }: { x: number; y: number; z: number }) {
  const face = useMemo(() => canvasTexture('n-punch-face', 1024, 384, (c, w, h) => nDrawPunch(c, w, h, 'face')), []);
  const side = useMemo(() => canvasTexture('n-punch-side', 1024, 384, (c, w, h) => nDrawPunch(c, w, h, 'side')), []);
  const shadow = useMemo(() => canvasTexture('n-punch-shadow', 1024, 384, (c, w, h) => nDrawPunch(c, w, h, 'shadow')), []);
  return (
    <group position={[x, y, z]}>
      <mesh position={[0.06, -0.06, -0.075]}>
        <planeGeometry args={[4.2, 1.58]} />
        <meshBasicMaterial map={shadow} transparent alphaTest={0.05} depthWrite={false} toneMapped={false} opacity={0.85} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0, 0, -0.02 - i * 0.014]}>
          <planeGeometry args={[4.2, 1.58]} />
          <meshBasicMaterial map={side} transparent alphaTest={0.4} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[4.2, 1.58]} />
        <meshBasicMaterial map={face} transparent alphaTest={0.05} toneMapped={false} />
      </mesh>
    </group>
  );
}

function NBanner({
  x,
  y,
  z,
  rotY,
  w,
  h,
  kind,
}: {
  x: number;
  y: number;
  z: number;
  rotY: number;
  w: number;
  h: number;
  kind: 'blue' | 'red';
}) {
  const tex = useMemo(
    () => canvasTexture(`n-banner-${kind}`, 256, 512, (c, cw, ch) => nDrawBanner(c, cw, ch, kind)),
    [kind],
  );
  return (
    <group position={[x, y, z]} rotation-y={rotY}>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, h / 2 + 0.04, 0.02]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.026, 0.026, w + 0.18, 8]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.5} metalness={0.35} />
      </mesh>
    </group>
  );
}

/* ---------------------------- windows ----------------------------- */

function NWindow({ z }: { z: number }) {
  const tex = useMemo(() => canvasTexture('n-night-window', 512, 1024, nDrawNightGlass), []);
  const green = '#14392c';
  return (
    <group position={[8.6, 0, z]} rotation-y={-Math.PI / 2}>
      <mesh position={[0, 3.1, 0.02]}>
        <planeGeometry args={[2.06, 3.14]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} />
      </mesh>
      {[-1.03, 1.03].map((lx) => (
        <mesh key={lx} position={[lx, 2.6, 0.06]}>
          <boxGeometry args={[0.11, 2.14, 0.18]} />
          <meshStandardMaterial color="#231710" roughness={0.62} />
        </mesh>
      ))}
      <mesh position={[0, 1.5, 0.14]}>
        <boxGeometry args={[2.36, 0.09, 0.42]} />
        <meshStandardMaterial color="#2e1d12" roughness={0.52} />
      </mesh>
      {/* snow gathered on the outside of the sill */}
      <mesh position={[0, 1.56, 0.06]}>
        <boxGeometry args={[2.0, 0.045, 0.12]} />
        <meshStandardMaterial color="#d3dceb" roughness={0.9} emissive="#2a3650" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 3.66, 0.06]}>
        <torusGeometry args={[1.03, 0.062, 8, 30, Math.PI]} />
        <meshStandardMaterial color="#231710" roughness={0.62} />
      </mesh>
      <mesh position={[0, 4.68, 0.2]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.03, 0.03, 2.94, 10]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.4} metalness={0.4} />
      </mesh>
      {[-1.47, 1.47].map((lx) => (
        <mesh key={lx} position={[lx, 4.68, 0.2]}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshStandardMaterial color="#b8893f" roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.74, 0, 0.2]}>
          {[-0.1, 0, 0.1].map((dx, i) => (
            <group key={i}>
              <NCyl
                a={[dx * 0.5 + side * 0.02, 4.66, 0]}
                b={[dx, 2.72, 0.03]}
                r={0.085}
                r2={0.12}
                color={i === 1 ? '#1b4838' : green}
                rough={0.92}
              />
              <NCyl
                a={[dx, 2.72, 0.03]}
                b={[dx * 2.0 + side * 0.05, 1.56, 0.08]}
                r={0.11}
                r2={0.075}
                color={i === 1 ? '#1b4838' : green}
                rough={0.92}
              />
            </group>
          ))}
          <mesh position={[side * -0.02, 2.72, 0.05]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.155, 0.022, 8, 16]} />
            <meshStandardMaterial color="#c9983f" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------------------------- shell ------------------------------- */

function NPubShellV2() {
  const brickBackMap = canvasTexture('n-brick-back', 1024, 1024, nDrawBrickReal, [7.9, 4.0]);
  const brickBackBump = nBumpTex('brick-back', 1024, 1024, nDrawBrickBumpReal, [7.9, 4.0]);
  const brickSideMap = canvasTexture('n-brick-side', 1024, 1024, nDrawBrickReal, [5.6, 3.1]);
  const brickSideBump = nBumpTex('brick-side', 1024, 1024, nDrawBrickBumpReal, [5.6, 3.1]);
  const vaultTex = useMemo(() => canvasTexture('n-vault', 1536, 768, nDrawVault), []);
  const floorMap = canvasTexture('n-floor', 1024, 1024, nDrawFloor, [10, 3.4]);
  const plankMap = canvasTexture('n-planks', 512, 512, nDrawPlanks, [5, 1]);

  const R = 23.368;
  const yc = -16.718;
  const half = 0.3849;
  const bricks = useMemo(
    () => ({
      back: new THREE.MeshStandardMaterial({ map: brickBackMap, bumpMap: brickBackBump, bumpScale: 0.06, roughness: 0.95, color: '#cfbca9' }),
      side: new THREE.MeshStandardMaterial({ map: brickSideMap, bumpMap: brickSideBump, bumpScale: 0.06, roughness: 0.95, color: '#cfbca9' }),
    }),
    [brickBackMap, brickBackBump, brickSideMap, brickSideBump],
  );

  return (
    <group>
      {/* worn plank floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.002, -1.1]}>
        <planeGeometry args={[17.6, 12.5]} />
        <meshStandardMaterial map={floorMap} roughness={0.52} metalness={0.04} />
      </mesh>
      {/* back brick wall */}
      <mesh position={[0, 3.35, -7.3]} material={bricks.back}>
        <boxGeometry args={[17.8, 6.7, 0.3]} />
      </mesh>
      {/* side brick walls */}
      {[-8.75, 8.75].map((x) => (
        <mesh key={x} position={[x, 2.56, -1.1]} material={bricks.side}>
          <boxGeometry args={[0.3, 5.12, 12.6]} />
        </mesh>
      ))}
      {/* plank wainscot on the left (picture) wall */}
      <mesh position={[-8.575, 0.72, -1.0]}>
        <boxGeometry args={[0.05, 1.42, 11.9]} />
        <meshStandardMaterial map={plankMap} roughness={0.82} />
      </mesh>
      {/* skirtings */}
      <mesh position={[0, 0.1, -7.08]}>
        <boxGeometry args={[17.4, 0.2, 0.09]} />
        <meshStandardMaterial color="#26170d" roughness={0.62} />
      </mesh>
      {[-8.54, 8.54].map((x) => (
        <mesh key={x} position={[x, 0.1, -1.1]}>
          <boxGeometry args={[0.09, 0.2, 12.3]} />
          <meshStandardMaterial color="#26170d" roughness={0.62} />
        </mesh>
      ))}
      {/* barrel vault */}
      <mesh position={[0, yc, -1.1]} rotation-x={-Math.PI / 2}>
        <cylinderGeometry args={[R, R, 12.6, 44, 1, true, -half, half * 2]} />
        <meshBasicMaterial map={vaultTex} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {/* masonry arch ribs */}
      {[-5.9, -3.3, -0.7, 1.9, 4.3].map((z) => (
        <mesh key={z} position={[0, yc, z]} rotation-z={Math.PI / 2 - half}>
          <torusGeometry args={[R - 0.05, 0.115, 8, 44, half * 2]} />
          <meshStandardMaterial color="#3d2a1a" roughness={0.86} />
        </mesh>
      ))}
      {/* continuous timber wall plate at the spring line + cove light strips */}
      {[-8.52, 8.52].map((x) => (
        <mesh key={x} position={[x, 4.98, -1.1]}>
          <boxGeometry args={[0.2, 0.24, 12.5]} />
          <meshStandardMaterial color="#2b1a0f" roughness={0.72} />
        </mesh>
      ))}
      {[-8.42, 8.42].map((x) => (
        <mesh key={`glow-${x}`} position={[x, 5.15, -1.1]}>
          <boxGeometry args={[0.06, 0.07, 12.2]} />
          <meshBasicMaterial color="#ffe27a" toneMapped={false} />
        </mesh>
      ))}
      {/* timber posts: back corners */}
      {[[-8.46, -7.02], [8.46, -7.02]].map(([x, z]) => (
        <group key={`${x}-${z}`} position={[x, 0, z]}>
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[0.2, 5.0, 0.22]} />
            <meshStandardMaterial color="#33200f" roughness={0.7} />
          </mesh>
          <mesh position={[0, 4.86, 0]}>
            <boxGeometry args={[0.28, 0.16, 0.3]} />
            <meshStandardMaterial color="#2b1a0d" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.26, 0.32, 0.28]} />
            <meshStandardMaterial color="#2b1a0d" roughness={0.66} />
          </mesh>
        </group>
      ))}
      {/* spiral air duct + branch */}
      <mesh position={[0, 6.0, -2.35]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.165, 0.165, 9.2, 18]} />
        <meshStandardMaterial color="#7b838c" roughness={0.36} metalness={0.55} />
      </mesh>
      {[-4.6, -2.3, 0, 2.3, 4.6].map((x) => (
        <mesh key={x} position={[x, 6.0, -2.35]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.2, 0.2, 0.11, 18]} />
          <meshStandardMaterial color="#4a5158" roughness={0.42} metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[3.0, 5.99, -4.6]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.12, 0.12, 4.45, 14]} />
        <meshStandardMaterial color="#7b838c" roughness={0.36} metalness={0.55} />
      </mesh>
      <mesh position={[3.0, 5.97, -2.35]}>
        <sphereGeometry args={[0.2, 14, 10]} />
        <meshStandardMaterial color="#6d757e" roughness={0.36} metalness={0.55} />
      </mesh>
      <mesh position={[3.0, 5.97, -6.78]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.15, 0.16, 0.1, 16]} />
        <meshStandardMaterial color="#4a5158" roughness={0.42} metalness={0.5} />
      </mesh>
      {[-3.2, 0.5, 3.9].map((x) => (
        <mesh key={`strap-${x}`} position={[x, 6.32, -2.35]}>
          <cylinderGeometry args={[0.018, 0.018, 0.5, 6]} />
          <meshStandardMaterial color="#2a2622" roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/* --------------------------- back wall ---------------------------- */

function NBackWall() {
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

/* ---------------------------- back bar ---------------------------- */

function NBackBar() {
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

/* ---------------------------- counter ----------------------------- */

function NCounter() {
  const topMat = useNWood('#d6ad82', 0.3);
  const teal = '#103a2d';
  return (
    <group>
      {/* teal panelled counter front */}
      <mesh position={[5.4, 0.56, -5.06]}>
        <boxGeometry args={[5.95, 1.1, 0.62]} />
        <meshStandardMaterial color={teal} roughness={0.5} metalness={0.05} />
      </mesh>
      <mesh position={[5.4, 0.075, -5.05]}>
        <boxGeometry args={[6.05, 0.15, 0.7]} />
        <meshStandardMaterial color="#07130f" roughness={0.7} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 2.9 + i * 1.0;
        return (
          <group key={i}>
            <mesh position={[x, 0.58, -4.738]}>
              <boxGeometry args={[0.88, 0.72, 0.035]} />
              <meshStandardMaterial color="#0a271d" roughness={0.58} />
            </mesh>
            <mesh position={[x, 0.58, -4.72]}>
              <boxGeometry args={[0.72, 0.58, 0.035]} />
              <meshStandardMaterial color="#1a5441" roughness={0.46} metalness={0.05} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[5.4, 1.03, -4.72]}>
        <boxGeometry args={[5.92, 0.08, 0.07]} />
        <meshStandardMaterial color="#0d2f24" roughness={0.5} />
      </mesh>
      {/* polished wooden top with a rounded nose */}
      <mesh position={[5.4, 1.155, -5.02]} material={topMat}>
        <boxGeometry args={[6.32, 0.11, 1.0]} />
      </mesh>
      <mesh position={[5.4, 1.14, -4.52]} rotation-z={Math.PI / 2} material={topMat}>
        <cylinderGeometry args={[0.058, 0.058, 6.32, 12]} />
      </mesh>
      {/* brass foot rail */}
      <mesh position={[5.4, 0.25, -4.48]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.034, 0.034, 5.95, 10]} />
        <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.28} />
      </mesh>
      {[2.9, 4.1, 5.4, 6.7, 7.9].map((x) => (
        <mesh key={x} position={[x, 0.25, -4.58]}>
          <boxGeometry args={[0.05, 0.05, 0.26]} />
          <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.28} />
        </mesh>
      ))}
      {/* beer taps */}
      {[3.25, 3.6, 3.95, 4.3].map((x, i) => (
        <group key={x} position={[x, 1.21, -5.0]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.026, 0.036, 0.4, 10]} />
            <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.43, 0.05]} rotation-x={0.7}>
            <cylinderGeometry args={[0.02, 0.032, 0.26, 8]} />
            <meshStandardMaterial color={i % 2 ? '#8f2a22' : '#1d1a17'} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.43, 0.17]}>
            <sphereGeometry args={[0.036, 8, 6]} />
            <meshStandardMaterial color={i % 2 ? '#b83a2c' : '#2c2824'} roughness={0.45} />
          </mesh>
        </group>
      ))}
      {/* mugs */}
      <NMug x={5.05} y={1.21} z={-4.94} rotY={-0.4} />
      <NMug x={5.32} y={1.21} z={-5.06} rotY={0.3} />
      <NMug x={5.58} y={1.21} z={-4.92} rotY={0.9} />
      {/* sunflowers in a vase */}
      <SunflowerVase x={4.7} y={1.21} z={-5.06} />
      {/* coffee machine */}
      <group position={[6.4, 1.21, -5.25]}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.5, 0.48, 0.42]} />
          <meshStandardMaterial color="#2f2721" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.18, 0.215]}>
          <boxGeometry args={[0.4, 0.2, 0.03]} />
          <meshStandardMaterial color="#171310" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.13, 0.3]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.035, 0.03, 0.12, 10]} />
          <meshStandardMaterial color="#b8bfc5" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0.13, 0.15, 0.36]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.018, 0.022, 0.24, 8]} />
          <meshStandardMaterial color="#1a1512" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.52, 0.04, 0.44]} />
          <meshStandardMaterial color="#4a4038" roughness={0.3} metalness={0.5} />
        </mesh>
        {[-0.14, 0, 0.14].map((x) => (
          <mesh key={x} position={[x, 0.55, 0.02]}>
            <cylinderGeometry args={[0.045, 0.036, 0.07, 12]} />
            <meshStandardMaterial color="#e6dcc4" roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[-0.175, 0.3, 0.216]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.035, 0.035, 0.02, 14]} />
          <meshStandardMaterial color="#c9c2b2" roughness={0.25} metalness={0.6} />
        </mesh>
      </group>
      {/* fruit bowl */}
      <group position={[7.28, 1.21, -5.02]}>
        <mesh position={[0, 0.04, 0]} scale={[1, 0.5, 1]}>
          <sphereGeometry args={[0.22, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          <meshStandardMaterial color="#4a2e18" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
        {[
          [-0.09, 0.09, 0.02, '#b23a2a'],
          [0.02, 0.11, -0.05, '#d98a2a'],
          [0.1, 0.09, 0.04, '#8aa03a'],
          [-0.02, 0.12, 0.07, '#c4502e'],
        ].map(([fx, fy, fz, fc], i) => (
          <mesh key={i} position={[fx as number, fy as number, fz as number]}>
            <sphereGeometry args={[0.065, 12, 10]} />
            <meshStandardMaterial color={fc as string} roughness={0.55} />
          </mesh>
        ))}
      </group>
      {/* bar mats */}
      <mesh position={[3.78, 1.216, -4.88]}>
        <boxGeometry args={[1.36, 0.012, 0.38]} />
        <meshStandardMaterial color="#15130f" roughness={0.85} />
      </mesh>
    </group>
  );
}

/* --------------------------- left side ---------------------------- */

function NPiano() {
  const body = useNWood('#a87a50', 0.38);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9983f', roughness: 0.3, metalness: 0.85 }), []);
  const candle = useMemo(() => new THREE.MeshStandardMaterial({ color: '#efe2c4', roughness: 0.55, emissive: '#6a4a1c', emissiveIntensity: 0.35 }), []);
  return (
    <group position={[-8.34, 0, -4.15]}>
      <mesh position={[0, 0.8, 0]} material={body}>
        <boxGeometry args={[0.46, 1.56, 1.7]} />
      </mesh>
      <mesh position={[0, 1.61, 0]} material={body}>
        <boxGeometry args={[0.54, 0.09, 1.8]} />
      </mesh>
      <mesh position={[0.02, 1.0, 0]} material={body}>
        <boxGeometry args={[0.5, 0.07, 1.56]} />
      </mesh>
      <mesh position={[0.34, 0.92, 0]} material={body}>
        <boxGeometry args={[0.28, 0.1, 1.48]} />
      </mesh>
      <mesh position={[0.4, 0.985, 0]}>
        <boxGeometry args={[0.2, 0.03, 1.36]} />
        <meshStandardMaterial color="#e9dfc8" roughness={0.38} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[0.385, 1.008, -0.56 + i * 0.102]}>
          <boxGeometry args={[0.12, 0.036, 0.045]} />
          <meshStandardMaterial color="#14100c" roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0.25, 1.3, 0]} rotation-z={-0.15} material={body}>
        <boxGeometry args={[0.05, 0.4, 1.2]} />
      </mesh>
      {/* candles on the top */}
      {[-0.52, 0.52].map((z) => (
        <group key={z} position={[0.22, 1.655, z]}>
          <mesh material={brass}>
            <cylinderGeometry args={[0.055, 0.065, 0.02, 12]} />
          </mesh>
          <mesh position={[0, 0.07, 0]} material={brass}>
            <cylinderGeometry args={[0.014, 0.02, 0.14, 8]} />
          </mesh>
          <mesh position={[0, 0.2, 0]} material={candle}>
            <cylinderGeometry args={[0.022, 0.024, 0.14, 8]} />
          </mesh>
          <mesh position={[0, 0.285, 0]}>
            <sphereGeometry args={[0.016, 8, 6]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} />
          </mesh>
          <NGlow x={0} y={0.3} z={0} color="#ffb84d" size={0.35} opacity={0.5} />
        </group>
      ))}
    </group>
  );
}

function NLeftWallDecor() {
  return (
    <group>
      {/* green tufted banquette under the gallery wall */}
      <Banquette
        x={-8.24}
        z={0.55}
        len={4.4}
        rotY={Math.PI / 2}
        depth={0.62}
        base="#224534"
        dark="#142d20"
        light="#356a50"
        tuftKey="green-wall"
      />
      {/* gallery of framed pictures */}
      <NFramedArt x={-8.55} y={3.3} z={-1.25} rotY={Math.PI / 2} w={0.84} h={1.1} variant="pink" />
      <NFramedArt x={-8.55} y={3.42} z={-0.18} rotY={Math.PI / 2} w={0.98} h={1.2} variant="orange" />
      <NFramedArt x={-8.55} y={3.25} z={0.92} rotY={Math.PI / 2} w={0.82} h={1.06} variant="goblinia" />
      <NFramedArt x={-8.55} y={3.5} z={1.9} rotY={Math.PI / 2} w={0.72} h={0.9} variant="parchment" frame="#5a3a1e" trim="#caa25a" />
      <NFramedArt x={-8.55} y={3.3} z={2.82} rotY={Math.PI / 2} w={0.8} h={1.0} variant="wanted" />
      <NFramedArt x={-8.55} y={4.46} z={-0.72} rotY={Math.PI / 2} w={0.56} h={0.72} variant="map" />
      <NFramedArt x={-8.55} y={4.46} z={0.36} rotY={Math.PI / 2} w={0.5} h={0.62} variant="default" frame="#5a3a1e" />
      <NFramedArt x={-8.55} y={4.44} z={1.42} rotY={Math.PI / 2} w={0.56} h={0.7} variant="parchment" />
      {/* upright piano */}
      <NPiano />
      {/* piano stool */}
      <group position={[-7.52, 0, -4.15]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.24, 0.22, 0.07, 18]} />
          <meshStandardMaterial color="#3a2414" roughness={0.45} />
        </mesh>
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => (
            <mesh key={`${sx}-${sz}`} position={[sx * 0.15, 0.25, sz * 0.15]}>
              <cylinderGeometry args={[0.022, 0.03, 0.5, 8]} />
              <meshStandardMaterial color="#24140b" roughness={0.55} />
            </mesh>
          )),
        )}
      </group>
      {/* barrel-lid medallion and antlers above the piano */}
      <group position={[-8.55, 4.02, -4.15]} rotation-y={Math.PI / 2}>
        <mesh>
          <circleGeometry args={[0.52, 32]} />
          <meshBasicMaterial map={canvasTexture('n-barrel-lid', 512, 512, nDrawBarrelLid)} transparent toneMapped={false} />
        </mesh>
      </group>
      <group position={[-8.52, 4.32, -3.05]} rotation-y={Math.PI / 2}>
        <mesh position={[0, -0.02, -0.02]}>
          <boxGeometry args={[0.5, 0.6, 0.08]} />
          <meshStandardMaterial color="#3a2414" roughness={0.6} />
        </mesh>
        <Antlers x={0} y={0.12} z={0.03} />
      </group>
      {/* goblin banners */}
      <NBanner x={-8.55} y={3.5} z={-5.85} rotY={Math.PI / 2} w={0.82} h={1.66} kind="blue" />
      <NBanner x={-8.55} y={3.35} z={-2.28} rotY={Math.PI / 2} w={0.72} h={1.46} kind="red" />
    </group>
  );
}

function NRightWallDecor() {
  return (
    <group>
      {/* two tall arched windows with night street and heavy curtains */}
      <NWindow z={1.9} />
      <NWindow z={-1.1} />
      {/* pictures between the windows */}
      <NFramedArt x={8.55} y={2.6} z={0.4} rotY={-Math.PI / 2} w={0.58} h={0.74} variant="wanted" frame="#4a2f1a" trim="#c8a45e" />
      <NFramedArt x={8.55} y={3.55} z={0.4} rotY={-Math.PI / 2} w={0.62} h={0.78} variant="pink" />
      {/* menu chalkboard beside the windows */}
      <group position={[8.57, 2.35, -2.9]} rotation-y={-Math.PI / 2}>
        <mesh>
          <boxGeometry args={[0.74, 0.96, 0.06]} />
          <meshStandardMaterial color="#3a2414" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[0.64, 0.86]} />
          <meshBasicMaterial map={canvasTexture('n-menu', 256, 340, nDrawMenu)} toneMapped={false} />
        </mesh>
      </group>
      {/* antlers between the windows */}
      <group position={[8.52, 4.36, 0.4]} rotation-y={-Math.PI / 2}>
        <mesh position={[0, -0.02, 0.02]}>
          <boxGeometry args={[0.56, 0.66, 0.08]} />
          <meshStandardMaterial color="#3a2414" roughness={0.6} />
        </mesh>
        <Antlers x={0} y={0.14} z={0.06} />
      </group>
      {/* a picture on the far side of the front window */}
      <NFramedArt x={8.55} y={3.35} z={3.55} rotY={-Math.PI / 2} w={0.8} h={1.04} variant="orange" />
    </group>
  );
}

/* ----------------------------- people ----------------------------- */

type PatronHelm = 'great' | 'bascinet' | 'kettle';

interface PatronSkin {
  helm: PatronHelm;
  plate: string;
  trim: string;
  cloth: string;
  skin: string;
  beard?: string;
  plume?: boolean;
}

const PATRON_SKINS = {
  crimson: { helm: 'great', plate: '#53565f', trim: '#d3a762', cloth: '#a93242', skin: '#bd8a68', plume: true },
  cobalt: { helm: 'bascinet', plate: '#93a8c1', trim: '#d2deeb', cloth: '#3c75bc', skin: '#d6a57d', plume: true },
  ivory: { helm: 'great', plate: '#9e9a98', trim: '#e5cda2', cloth: '#e1d4b8', skin: '#b67c5c' },
  forest: { helm: 'kettle', plate: '#838e7f', trim: '#c4ae66', cloth: '#4d8a56', skin: '#b78460', beard: '#533525' },
  copper: { helm: 'great', plate: '#a66f4c', trim: '#ebbf7a', cloth: '#317d75', skin: '#9b6248', plume: true },
  violet: { helm: 'bascinet', plate: '#6f717f', trim: '#d5b6c8', cloth: '#8956a2', skin: '#9f684d', beard: '#262222' },
  teal: { helm: 'kettle', plate: '#597b8a', trim: '#c4d7cf', cloth: '#42a2a3', skin: '#d9ac8e', beard: '#a56a45' },
} satisfies Record<string, PatronSkin>;

// The bascinet comes down behind the ears but stops at the brow in front.
function buildPatronBascinet() {
  const segments = 32;
  const rings = 12;
  const positions = [0, 0.204, -0.009];
  const indices: number[] = [];
  for (let ring = 1; ring <= rings; ring++) {
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const fromFront = Math.min(angle, Math.PI * 2 - angle);
      const side = THREE.MathUtils.smoothstep(fromFront, 0.68, 1.65);
      const theta = THREE.MathUtils.lerp(1.33, 2.45, side) * (ring / rings);
      const radius = 0.143 * Math.sin(theta) * (1 - 0.16 * Math.max(0, Math.cos(theta)));
      positions.push(
        Math.sin(angle) * radius,
        0.023 + 0.181 * Math.cos(theta),
        Math.cos(angle) * radius - 0.009,
      );
      const index = 1 + (ring - 1) * segments + i;
      const next = 1 + (ring - 1) * segments + (i + 1) % segments;
      if (ring === 1) {
        indices.push(0, index, next);
      } else {
        indices.push(index - segments, index, next, index - segments, next, next - segments);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const CUIRASS_PROFILE = [
  // Height from the shoulders, half-width, half-depth and center depth.
  { y: -0.46, width: 0.166, depth: 0.126, center: 0.01 },
  { y: -0.38, width: 0.172, depth: 0.132, center: 0.013 },
  { y: -0.29, width: 0.187, depth: 0.151, center: 0.022 },
  { y: -0.20, width: 0.205, depth: 0.178, center: 0.024 },
  { y: -0.125, width: 0.205, depth: 0.173, center: 0.025 },
  { y: -0.06, width: 0.191, depth: 0.15, center: 0.012 },
  { y: -0.005, width: 0.155, depth: 0.114, center: 0 },
  { y: 0.039, width: 0.086, depth: 0.069, center: 0 },
];

function buildPatronCuirass() {
  const geometry = new THREE.LatheGeometry(
    CUIRASS_PROFILE.map(({ width, y }) => new THREE.Vector2(width, y)),
    28,
    Math.PI,
  );
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const section = CUIRASS_PROFILE[i % CUIRASS_PROFILE.length];
    position.setZ(i, (position.getZ(i) * section.depth) / section.width + section.center);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function buildPatronBadge(scale: number, lift: number) {
  const outline = new THREE.Shape();
  outline.moveTo(0, 0.076);
  outline.lineTo(-0.063, 0.057);
  outline.quadraticCurveTo(-0.059, -0.029, 0, -0.075);
  outline.quadraticCurveTo(0.059, -0.029, 0.063, 0.057);
  outline.closePath();

  const points = outline.getPoints(8).slice(0, -1);
  const positions = [0, -0.167, 0.202 + lift];
  const indices: number[] = [];
  // Subdivide the badge so it follows the curvature of the chest.
  for (let ring = 1; ring <= 4; ring++) {
    for (let i = 0; i < points.length; i++) {
      const x = (points[i].x * scale * ring) / 4;
      const y = (points[i].y * scale * ring) / 4 - 0.167;
      const upperIndex = CUIRASS_PROFILE.findIndex((section) => section.y >= y);
      const lower = CUIRASS_PROFILE[upperIndex - 1];
      const upper = CUIRASS_PROFILE[upperIndex];
      const t = (y - lower.y) / (upper.y - lower.y);
      const width = THREE.MathUtils.lerp(lower.width, upper.width, t);
      const depth = THREE.MathUtils.lerp(lower.depth, upper.depth, t);
      const center = THREE.MathUtils.lerp(lower.center, upper.center, t);
      positions.push(x, y, center + depth * Math.sqrt(1 - (x / width) ** 2) + lift);
      const index = 1 + (ring - 1) * points.length + i;
      const next = 1 + (ring - 1) * points.length + (i + 1) % points.length;
      if (ring === 1) {
        indices.push(0, index, next);
      } else {
        indices.push(index - points.length, index, next, index - points.length, next, next - points.length);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createPatronGeometry() {
  const revolved = (profile: [number, number][]) => new THREE.LatheGeometry(
    profile.map(([radius, y]) => new THREE.Vector2(radius, y)),
    20,
  );
  const plume = new THREE.LatheGeometry(
    [new THREE.Vector2(0, 0), new THREE.Vector2(0.024, 0.036),
      new THREE.Vector2(0.041, 0.075), new THREE.Vector2(0.033, 0.118), new THREE.Vector2(0, 0.168)],
    12,
  );
  const position = plume.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    position.setXYZ(i, 0.82 * position.getX(i), y - 2 * y * y, position.getZ(i) - 5.3 * y * y);
  }
  plume.computeVertexNormals();

  return {
    round: new THREE.SphereGeometry(1, 16, 12),
    box: new THREE.BoxGeometry(1, 1, 1),
    cuirass: buildPatronCuirass(),
    pauldron: revolved([[1, -0.10], [1, 0.03], [0.96, 0.28], [0.81, 0.56], [0.59, 0.79], [0.31, 0.94], [0, 1]]),
    pauldronRim: revolved([[0.98, -0.25], [1.025, -0.18], [1, -0.10]]),
    pauldronLining: revolved([[0.88, -0.65], [0.98, -0.52], [0.99, -0.37], [0.98, -0.25]]),
    bascinet: buildPatronBascinet(),
    kettleDome: new THREE.SphereGeometry(0.14, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    kettleBrim: new THREE.LatheGeometry(
      [[0.134, 0.009], [0.147, 0.015], [0.216, -0.016], [0.215, -0.025], [0.139, -0.004]]
        .map(([radius, y]) => new THREE.Vector2(radius, y)),
      28,
    ),
    greatBrow: new THREE.CylinderGeometry(0.132, 0.151, 0.096, 12),
    greatCrown: new THREE.CylinderGeometry(0.103, 0.132, 0.033, 12),
    greatChin: new THREE.CylinderGeometry(0.151, 0.142, 0.137, 12),
    greatSlitSides: new THREE.CylinderGeometry(0.151, 0.151, 0.026, 8, 1, true, Math.PI / 3, Math.PI * 4 / 3),
    greatLining: new THREE.CylinderGeometry(0.128, 0.128, 0.08, 12),
    neck: new THREE.CylinderGeometry(0.074, 0.097, 0.064, 14),
    badgeRim: buildPatronBadge(1, 0.005),
    badgeField: buildPatronBadge(0.81, 0.01),
    plume,
  };
}

type PatronGeometry = ReturnType<typeof createPatronGeometry>;

function NPatronHead({
  headY,
  skin,
  geometry,
  materials,
}: {
  headY: number;
  skin: PatronSkin;
  geometry: PatronGeometry;
  materials: ReturnType<typeof createPatronMaterials>;
}) {
  const { plate, trim, leather, face, eyes, beard, cloth } = materials;

  return (
    <group position={[0, headY, 0]}>
      <mesh position={[0, -0.13, 0]} geometry={geometry.neck} material={leather} />
      {skin.helm === 'great' ? (
        <>
          <mesh position={[0, 0.102, 0]} geometry={geometry.greatBrow} material={[plate, plate, leather]} />
          <mesh position={[0, 0.1665, 0]} geometry={geometry.greatCrown} material={plate} />
          <mesh position={[0, -0.0405, 0]} geometry={geometry.greatChin} material={[plate, leather, plate]} />
          <mesh position={[0, 0.041, 0]} geometry={geometry.greatSlitSides} material={plate} />
          <mesh position={[0, 0.041, 0]} geometry={geometry.greatLining} material={leather} />
          <mesh position={[0, 0.018, 0.149]} scale={[0.022, 0.17, 0.016]} geometry={geometry.box} material={trim} />
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.066, -0.025, 0.133]}
              scale={0.01}
              geometry={geometry.round}
              material={trim}
            />
          ))}
        </>
      ) : (
        <>
          <mesh scale={[0.111, 0.119, 0.117]} geometry={geometry.round} material={face} />
          <mesh position={[0, -0.018, 0.107]} scale={[0.023, 0.027, 0.024]} geometry={geometry.round} material={face} />
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.043, 0.013, 0.107]}
              scale={[0.012, 0.01, 0.008]}
              geometry={geometry.round}
              material={eyes}
            />
          ))}
          {beard ? (
            <mesh position={[0, -0.077, 0.058]} scale={[0.082, 0.058, 0.059]} geometry={geometry.round} material={beard} />
          ) : (
            <mesh position={[0, -0.062, 0.099]} scale={[0.027, 0.006, 0.006]} geometry={geometry.round} material={leather} />
          )}
          {skin.helm === 'bascinet' ? (
            <>
              <mesh geometry={geometry.bascinet} material={plate} />
              {[-1, 1].map((side) => (
                <mesh
                  key={side}
                  position={[side * 0.128, 0.028, 0.055]}
                  scale={0.012}
                  geometry={geometry.round}
                  material={trim}
                />
              ))}
            </>
          ) : (
            <group position={[0, 0.06, 0]} rotation-x={-0.1}>
              <mesh scale={[1, 0.81, 1]} geometry={geometry.kettleDome} material={plate} />
              <mesh geometry={geometry.kettleBrim} material={trim} />
            </group>
          )}
        </>
      )}
      {skin.plume && (
        <mesh position={[0, skin.helm === 'bascinet' ? 0.176 : 0.161, -0.03]} geometry={geometry.plume} material={cloth} />
      )}
    </group>
  );
}

function createPatronMaterials(skin: PatronSkin) {
  return {
    plate: new THREE.MeshStandardMaterial({ color: skin.plate, metalness: 0.71, roughness: 0.38, side: THREE.DoubleSide }),
    trim: new THREE.MeshStandardMaterial({ color: skin.trim, metalness: 0.58, roughness: 0.47, side: THREE.DoubleSide }),
    cloth: new THREE.MeshStandardMaterial({ color: skin.cloth, roughness: 0.82 }),
    leather: new THREE.MeshStandardMaterial({ color: '#32271f', roughness: 0.88 }),
    face: new THREE.MeshStandardMaterial({ color: skin.skin, roughness: 0.78 }),
    eyes: new THREE.MeshBasicMaterial({ color: '#1e1510' }),
    beard: skin.beard ? new THREE.MeshStandardMaterial({ color: skin.beard, roughness: 0.94 }) : null,
  };
}

function NPatron({
  x,
  z,
  rotY = 0,
  seatY = 0.47,
  handY = 0.9,
  handZ = 0.46,
  mug = false,
  skin,
  geometry,
}: {
  x: number;
  z: number;
  rotY?: number;
  seatY?: number;
  handY?: number;
  handZ?: number;
  mug?: boolean;
  skin: PatronSkin;
  geometry: PatronGeometry;
}) {
  const shoulderY = seatY + 0.53;
  const hipY = seatY + 0.06;
  const materials = useMemo(() => createPatronMaterials(skin), [skin]);
  const { plate, trim, cloth, leather } = materials;

  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      {[-1, 1].map((side) => (
        <group key={side}>
          <NCyl a={[side * 0.105, hipY, 0.04]} b={[side * 0.12, seatY + 0.05, 0.37]} r={0.085} color={skin.cloth} rough={0.85} />
          <NCyl a={[side * 0.12, seatY + 0.05, 0.37]} b={[side * 0.12, 0.06, 0.4]} r={0.066} color="#2a231d" rough={0.85} />
          <mesh position={[side * 0.12, 0.045, 0.47]} scale={[0.06, 0.042, 0.108]} geometry={geometry.round} material={leather} />
        </group>
      ))}
      <group position={[0, shoulderY, 0]}>
        <mesh geometry={geometry.cuirass} material={plate} />
        <mesh geometry={geometry.badgeRim} material={trim} />
        <mesh geometry={geometry.badgeField} material={cloth} />
      </group>
      <mesh position={[0, hipY + 0.08, 0]}>
        <cylinderGeometry args={[0.185, 0.185, 0.034, 16, 1, true]} />
        <meshStandardMaterial color="#302015" roughness={0.72} side={THREE.DoubleSide} />
      </mesh>

      <NPatronHead headY={shoulderY + 0.2} skin={skin} geometry={geometry} materials={materials} />

      {[-1, 1].map((side) => {
        const shoulder: [number, number, number] = [side * 0.21, shoulderY - 0.04, 0.02];
        const elbow: [number, number, number] = [side * 0.27, seatY + 0.33, 0.16];
        const hand: [number, number, number] = [side * 0.14, handY, handZ];
        return (
          <group key={side}>
            <NCyl a={shoulder} b={elbow} r={0.072} r2={0.06} color={skin.plate} rough={plate.roughness} metal={plate.metalness} />
            <NCyl a={elbow} b={hand} r={0.058} r2={0.05} color={skin.plate} rough={plate.roughness} metal={plate.metalness} />
            <group position={[side * 0.209, shoulderY - 0.065, 0.026]} rotation-z={side * -0.22} scale={[0.109, 0.109, 0.092]}>
              <mesh geometry={geometry.pauldron} material={plate} />
              <mesh geometry={geometry.pauldronRim} material={trim} />
              <mesh geometry={geometry.pauldronLining} material={cloth} />
            </group>
            <mesh position={[hand[0] + side * 0.015, handY + 0.015, handZ + 0.03]} scale={0.048} geometry={geometry.round} material={leather} />
          </group>
        );
      })}
      {mug && <NMug x={0.14} y={handY - 0.06} z={handZ + 0.14} rotY={0.4} />}
    </group>
  );
}

function NPatrons() {
  const geometry = useMemo(createPatronGeometry, []);
  return (
    <>
      <NPatron x={0.4} z={1.62} rotY={Math.PI} mug skin={PATRON_SKINS.crimson} geometry={geometry} />
      <NPatron x={-0.7} z={0.18} mug skin={PATRON_SKINS.cobalt} geometry={geometry} />
      <NPatron x={5.15} z={2.7} rotY={Math.PI} skin={PATRON_SKINS.ivory} geometry={geometry} />
      <NPatron x={3.65} z={1.3} mug skin={PATRON_SKINS.forest} geometry={geometry} />
      <NPatron x={6.42} z={2.25} rotY={Math.PI / 2} mug handZ={0.5} skin={PATRON_SKINS.copper} geometry={geometry} />
      <NPatron x={-6.35} z={2.42} rotY={-Math.PI / 2} handZ={0.5} skin={PATRON_SKINS.violet} geometry={geometry} />
      <NPatron x={5.85} z={-3.98} rotY={Math.PI} seatY={0.78} handY={1.27} handZ={0.6} skin={PATRON_SKINS.teal} geometry={geometry} />
    </>
  );
}

function NBartender({ x, z, rotY = 0 }: { x: number; z: number; rotY?: number }) {
  const skin = '#d8a982';
  const shirt = '#e3dbca';
  const vest = '#2e2b27';
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <NCyl a={[s * 0.1, 0.05, 0]} b={[s * 0.1, 0.92, 0]} r={0.075} color="#231d18" rough={0.85} />
          <mesh position={[s * 0.1, 0.045, 0.04]} scale={[1, 0.7, 1.8]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color="#161009" roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.19, 0.2, 0.14, 14]} />
        <meshStandardMaterial color="#231d18" roughness={0.85} />
      </mesh>
      <NCyl a={[0, 1.0, 0]} b={[0, 1.46, 0]} r={0.2} r2={0.185} color={shirt} rough={0.82} />
      <mesh position={[0, 1.45, 0]} scale={[1.12, 0.6, 0.86]}>
        <sphereGeometry args={[0.2, 14, 10]} />
        <meshStandardMaterial color={shirt} roughness={0.82} />
      </mesh>
      {/* dark waistcoat */}
      <mesh position={[0, 1.2, 0.155]}>
        <boxGeometry args={[0.3, 0.42, 0.06]} />
        <meshStandardMaterial color={vest} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.33, 0.19]}>
        <boxGeometry args={[0.08, 0.05, 0.05]} />
        <meshStandardMaterial color="#1a1512" roughness={0.6} />
      </mesh>
      {/* rolled sleeves + forearms on the counter */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <NCyl a={[s * 0.225, 1.42, 0.02]} b={[s * 0.285, 1.16, 0.14]} r={0.075} r2={0.064} color={shirt} rough={0.82} />
          <NCyl a={[s * 0.285, 1.16, 0.14]} b={[s * 0.19, 1.26, 0.6]} r={0.06} r2={0.05} color={skin} rough={0.75} />
          <mesh position={[s * 0.18, 1.26, 0.64]}>
            <sphereGeometry args={[0.052, 10, 8]} />
            <meshStandardMaterial color={skin} roughness={0.75} />
          </mesh>
        </group>
      ))}
      {/* head */}
      <mesh position={[0, 1.56, 0]}>
        <cylinderGeometry args={[0.055, 0.062, 0.1, 10]} />
        <meshStandardMaterial color={skin} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.68, 0]} scale={[0.95, 1.06, 1]}>
        <sphereGeometry args={[0.12, 18, 14]} />
        <meshStandardMaterial color={skin} roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.66, 0.11]}>
        <sphereGeometry args={[0.027, 8, 8]} />
        <meshStandardMaterial color={skin} roughness={0.72} />
      </mesh>
      {[-0.045, 0.045].map((ex) => (
        <mesh key={ex} position={[ex, 1.7, 0.103]}>
          <sphereGeometry args={[0.013, 8, 6]} />
          <meshBasicMaterial color="#17110c" />
        </mesh>
      ))}
      <mesh position={[0, 1.63, 0.108]}>
        <boxGeometry args={[0.075, 0.018, 0.025]} />
        <meshStandardMaterial color="#3a2a1c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.72, -0.022]} scale={[1.02, 0.82, 1.02]}>
        <sphereGeometry args={[0.124, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color="#2b1c12" roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* -------------------------- tables & props ------------------------ */

function NLongTableWood({
  x,
  z,
  len,
  width = 1.0,
  rotY = 0,
  height = 0.8,
}: {
  x: number;
  z: number;
  len: number;
  width?: number;
  rotY?: number;
  height?: number;
}) {
  const top = useNWood('#d8b58c', 0.32);
  const leg = useMemo(() => new THREE.MeshStandardMaterial({ color: '#24140b', roughness: 0.55, metalness: 0.08 }), []);
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      <mesh position={[0, height, 0]} material={top}>
        <boxGeometry args={[len, 0.075, width]} />
      </mesh>
      <mesh position={[0, height - 0.075, 0]} material={leg}>
        <boxGeometry args={[len - 0.2, 0.12, width - 0.18]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (len / 2 - 0.3), 0, 0]}>
          {[-1, 1].map((zs) => (
            <mesh key={zs} position={[0, height / 2 - 0.05, zs * (width / 2 - 0.13)]} material={leg}>
              <boxGeometry args={[0.1, height - 0.1, 0.1]} />
            </mesh>
          ))}
          <mesh position={[0, height * 0.4, 0]} material={leg}>
            <boxGeometry args={[0.07, 0.09, width - 0.28]} />
          </mesh>
          <mesh position={[0, 0.03, 0]} material={leg}>
            <boxGeometry args={[0.14, 0.06, width - 0.1]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function NRoundTableWood({ x, z, radius = 0.6 }: { x: number; z: number; radius?: number }) {
  return (
    <group position={[x, 0, z]}>
      <Barrel x={0} z={0} scale={0.97} />
      <mesh position={[0, 0.99, 0]}>
        <cylinderGeometry args={[radius * 0.96, radius * 0.96, 0.05, 28]} />
        <meshStandardMaterial color="#24140b" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.04, 0]}>
        <cylinderGeometry args={[radius, radius, 0.07, 30]} />
        <meshStandardMaterial color="#5d3a20" roughness={0.3} metalness={0.08} />
      </mesh>
    </group>
  );
}

function NBarrelTable({
  x,
  z,
  scale = 0.85,
  crate = true,
}: {
  x: number;
  z: number;
  scale?: number;
  crate?: boolean;
}) {
  const topY = 0.96 * scale + 0.03;
  return (
    <group position={[x, 0, z]}>
      <Barrel x={0} z={0} scale={scale} />
      <mesh position={[0, 0.96 * scale, 0]}>
        <cylinderGeometry args={[0.56 * scale + 0.06, 0.56 * scale + 0.06, 0.06, 26]} />
        <meshStandardMaterial color="#5a3a20" roughness={0.34} metalness={0.06} />
      </mesh>
      {crate && (
        <group position={[0, topY, 0]} rotation-y={0.3}>
          <mesh position={[0, 0.085, 0]}>
            <boxGeometry args={[0.46, 0.17, 0.32]} />
            <meshStandardMaterial color="#4a2e18" roughness={0.62} />
          </mesh>
          <NBottle x={-0.12} y={0.16} z={0} color="#2f6b3a" h={0.26} r={0.045} />
          <NBottle x={0.04} y={0.16} z={0.03} color="#8a4a22" h={0.28} r={0.048} />
          <NBottle x={0.16} y={0.16} z={-0.04} color="#c49a3f" h={0.24} r={0.042} />
        </group>
      )}
    </group>
  );
}

function NTableDress({
  x,
  z,
  topY = 0.84,
  caddy = true,
  candle = true,
  cx = 0.2,
  cz = -0.18,
}: {
  x: number;
  z: number;
  topY?: number;
  caddy?: boolean;
  candle?: boolean;
  cx?: number;
  cz?: number;
}) {
  return (
    <group>
      {caddy && <TableCaddy x={x} y={topY} z={z} />}
      {candle && <NCandle x={x + cx} y={topY - 0.005} z={z + cz} />}
    </group>
  );
}

/* ------------------------------ hall ------------------------------ */

function NHall() {
  return (
    <group>
      {/* soft contact shadows grounding furniture on the plank floor */}
      <NContactShadow x={-6.3} z={-5.72} sx={2.1} sz={2.1} opacity={0.55} />
      <NContactShadow x={-4.7} z={-5.72} sx={2.1} sz={2.1} opacity={0.55} />
      <NContactShadow x={-5.6} z={-6.75} sx={4.3} sz={1.5} opacity={0.5} />
      <NContactShadow x={-7.05} z={0.15} sx={1.55} sz={2.4} opacity={0.45} />
      <NContactShadow x={-7.05} z={2.05} sx={1.55} sz={2.4} opacity={0.45} />
      <NContactShadow x={-0.7} z={0.9} sx={4.1} sz={1.9} opacity={0.5} />
      <NContactShadow x={4.4} z={2.0} sx={3.5} sz={1.85} opacity={0.5} />
      <NContactShadow x={7.25} z={1.9} sx={1.55} sz={2.0} opacity={0.45} />
      <NContactShadow x={7.25} z={-1.1} sx={1.55} sz={2.0} opacity={0.45} />
      <NContactShadow x={8.2} z={1.9} sx={1.45} sz={3.0} opacity={0.5} />
      <NContactShadow x={8.2} z={-1.1} sx={1.45} sz={3.0} opacity={0.5} />
      <NContactShadow x={5.55} z={3.65} sx={1.6} sz={1.6} opacity={0.5} />
      <NContactShadow x={-7.9} z={-6.15} sx={1.35} sz={1.35} opacity={0.45} />
      {[3.35, 4.6, 5.85, 7.1].map((x) => (
        <NContactShadow key={`bar-shadow-${x}`} x={x} z={-3.98} sx={0.8} sz={0.8} opacity={0.4} />
      ))}

      {/* green tufted banquette under the roundel */}
      <Banquette
        x={-5.6}
        z={-6.82}
        len={3.5}
        depth={0.6}
        base="#224534"
        dark="#142d20"
        light="#356a50"
        tuftKey="green-emb"
      />

      {/* round tables in front of the emblem bench */}
      <NRoundTableWood x={-6.3} z={-5.72} radius={0.6} />
      <NRoundTableWood x={-4.7} z={-5.72} radius={0.6} />
      {[
        [-6.65, -5.02],
        [-5.95, -5.02],
        [-5.05, -5.02],
        [-4.35, -5.02],
      ].map(([x, z], i) => (
        <BentChair key={`emb-${i}`} x={x} z={z} rotY={Math.PI} />
      ))}
      <NTableDress x={-6.3} z={-5.72} topY={1.11} cx={0.2} cz={-0.2} />
      <NTableDress x={-4.7} z={-5.72} topY={1.11} cx={-0.2} cz={0.18} />
      <NMug x={-6.12} y={1.11} z={-5.86} />
      <NMug x={-4.9} y={1.11} z={-5.58} rotY={0.6} />

      {/* long banquette tables along the picture wall */}
      <NLongTableWood x={-7.05} z={0.15} len={1.45} width={0.72} rotY={Math.PI / 2} />
      <NLongTableWood x={-7.05} z={2.05} len={1.45} width={0.72} rotY={Math.PI / 2} />
      {[
        [-6.35, -0.22],
        [-6.35, 0.52],
        [-6.35, 1.68],
        [-6.35, 2.42],
      ].map(([x, z], i) => (
        <BentChair key={`gal-${i}`} x={x} z={z} rotY={-Math.PI / 2} />
      ))}
      <NTableDress x={-7.05} z={0.15} cx={0.18} cz={-0.2} />
      <NTableDress x={-7.05} z={2.05} cx={-0.18} cz={0.2} />
      <NMug x={-7.0} y={0.84} z={0.35} rotY={1.2} />

      {/* central tables */}
      <NLongTableWood x={-0.7} z={0.9} len={3.1} width={1.0} />
      {[
        [-1.8, 0.18, 0],
        [-0.7, 0.18, 0],
        [0.4, 0.18, 0],
        [-1.8, 1.62, Math.PI],
        [-0.7, 1.62, Math.PI],
        [0.4, 1.62, Math.PI],
      ].map(([x, z, r], i) => (
        <BentChair key={`mid-${i}`} x={x} z={z} rotY={r} />
      ))}
      <NTableDress x={-0.7} z={0.9} cx={0.55} cz={-0.2} />
      <NCandle x={-1.75} y={0.835} z={1.02} />
      <NMug x={-1.35} y={0.84} z={0.62} rotY={0.8} />
      <NMug x={-0.2} y={0.84} z={1.15} rotY={-0.5} />

      <NLongTableWood x={4.4} z={2.0} len={2.5} width={0.98} />
      {[
        [3.65, 1.3, 0],
        [5.15, 1.3, 0],
        [3.65, 2.7, Math.PI],
        [5.15, 2.7, Math.PI],
      ].map(([x, z, r], i) => (
        <BentChair key={`mid2-${i}`} x={x} z={z} rotY={r} />
      ))}
      <NTableDress x={4.4} z={2.0} cx={-0.35} cz={0.15} />
      <NMug x={4.95} y={0.84} z={1.82} rotY={0.4} />

      {/* window tables with blue channel benches */}
      {[1.9, -1.1].map((wz) => (
        <group key={wz}>
          <Banquette
            x={8.24}
            z={wz}
            len={2.2}
            rotY={-Math.PI / 2}
            depth={0.58}
            base="#17475e"
            dark="#0f3042"
            light="#2b7896"
            tuftKey="win-blue"
          />
          <NLongTableWood x={7.22} z={wz} len={1.2} width={0.68} rotY={Math.PI / 2} />
          <BentChair x={6.42} z={wz - 0.35} rotY={Math.PI / 2} />
          <BentChair x={6.42} z={wz + 0.35} rotY={Math.PI / 2} />
          <NTableDress x={7.22} z={wz} cx={0.0} cz={0.34} />
          <NMug x={7.26} y={0.84} z={wz - 0.28} rotY={-1.2} />
        </group>
      ))}

      {/* bar stools */}
      {[3.35, 4.6, 5.85, 7.1].map((x) => (
        <BentChair key={`barstool-${x}`} x={x} z={-3.98} rotY={Math.PI} tall color="#3a2414" />
      ))}

      {/* barrel tables */}
      <NBarrelTable x={5.55} z={3.65} scale={0.85} />
      <NBarrelTable x={-7.9} z={-6.15} scale={0.72} crate={false} />

      <NPatrons />

      {/* bartender in a waistcoat and rolled sleeves */}
      <NBartender x={5.65} z={-5.92} />
    </group>
  );
}

function NRopeSwag({
  x0,
  x1,
  z,
  top = 5.78,
  sag = 2.56,
}: {
  x0: number;
  x1: number;
  z: number;
  top?: number;
  sag?: number;
}) {
  const geo = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x0, top, z),
      new THREE.Vector3((x0 + x1) / 2, top - sag, z),
      new THREE.Vector3(x1, top, z),
    );
    return new THREE.TubeGeometry(curve, 22, 0.022, 6, false);
  }, [x0, x1, z, top, sag]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#c8a878" roughness={0.8} />
    </mesh>
  );
}

function NCanopy() {
  const stretch = useMemo(() => canvasTexture('n-stretch', 768, 512, nDrawStretchCeilingV2, [1.5, 1.0]), []);
  const valance = useMemo(() => canvasTexture('n-valance', 1536, 512, nDrawValanceV2), []);
  const x0 = 2.35;
  const x1 = 8.75;
  const cx = (x0 + x1) / 2;
  const w = x1 - x0;
  const swags = 4;
  const sw = w / swags;
  return (
    <group>
      {/* stretched damask ceiling under the brick vault over the bar */}
      <mesh position={[cx, 5.9, -5.79]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[w, 3.02]} />
        <meshBasicMaterial map={stretch} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {/* front beam + hanger rods */}
      <mesh position={[cx, 5.98, -4.3]}>
        <boxGeometry args={[w, 0.15, 0.14]} />
        <meshStandardMaterial color="#24160c" roughness={0.7} />
      </mesh>
      {[3.1, 5.55, 8.1].map((x) => (
        <mesh key={x} position={[x, 6.36, -4.3]}>
          <cylinderGeometry args={[0.018, 0.018, 0.72, 6]} />
          <meshStandardMaterial color="#181310" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      {/* navy fabric valance with ornate band and scalloped edge */}
      <mesh position={[cx, 5.0, -4.27]}>
        <planeGeometry args={[w, 1.9]} />
        <meshBasicMaterial map={valance} transparent alphaTest={0.02} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {/* warm strip along the beam */}
      <mesh position={[cx, 5.88, -4.39]}>
        <boxGeometry args={[w - 0.3, 0.03, 0.05]} />
        <meshBasicMaterial color="#ffd88a" toneMapped={false} transparent opacity={0.8} />
      </mesh>
      {/* rope swags and gold tassels */}
      {Array.from({ length: swags }, (_, i) => {
        const sx0 = x0 + i * sw;
        const sx1 = sx0 + sw;
        const mid = (sx0 + sx1) / 2;
        return (
          <group key={i}>
            <NRopeSwag x0={sx0} x1={sx1} z={-4.15} top={5.78} sag={2.56} />
            <group position={[mid, 4.5, -4.12]}>
              <mesh position={[0, 0.1, 0]}>
                <cylinderGeometry args={[0.024, 0.024, 0.12, 8]} />
                <meshStandardMaterial color="#c9a24a" roughness={0.4} metalness={0.5} />
              </mesh>
              <mesh position={[0, -0.06, 0]}>
                <coneGeometry args={[0.05, 0.2, 8]} />
                <meshStandardMaterial color="#c9a24a" roughness={0.45} metalness={0.45} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

function NLightingV2() {
  return (
    <group>
      <ambientLight intensity={0.15} color="#ffd7b0" />
      <hemisphereLight args={['#ffd7a3', '#140c07', 0.2]} />
      <pointLight position={[-0.5, 4.4, 1.6]} intensity={17} distance={13} decay={2} color="#ffc98a" />
      <pointLight position={[-4.7, 4.3, -2.3]} intensity={15} distance={11} decay={2} color="#ffb25c" />
      <pointLight position={[3.7, 4.4, 1.0]} intensity={14} distance={11} decay={2} color="#ffb970" />
      <pointLight position={[4.8, 4.45, -4.9]} intensity={16} distance={10} decay={2} color="#ffc47a" />
      <pointLight position={[-7.6, 4.0, -3.8]} intensity={10} distance={8} decay={2} color="#ffcf85" />
      <pointLight position={[7.6, 4.1, -0.8]} intensity={8} distance={8} decay={2} color="#ffc17a" />
      <pointLight position={[1.8, 2.2, -5.3]} intensity={6} distance={5.5} decay={2} color="#ffd18a" />
      <NLamp x={-4.7} z={-2.3} y={4.5} shade="#21453a" />
      <NLamp x={-0.4} z={1.4} y={4.6} shade="#1d3f33" />
      <NLamp x={3.7} z={1.0} y={4.7} shade="#3a2a20" />
      <NLamp x={2.2} z={-2.7} y={4.55} shade="#1d3f33" />
      <NLamp x={4.2} z={-4.1} y={4.4} top={5.9} shade="#1f3a2e" size={0.9} />
      <NLamp x={6.8} z={-4.1} y={4.4} top={5.9} shade="#1f3a2e" size={0.9} />
    </group>
  );
}

export default function GarlicBar({ onKaban }: { onKaban?: () => void }) {
  return (
    <group>
      <NPubShellV2 />
      <NBackWall />
      <NBackBar />
      <NCounter />
      <NCanopy />
      <NLeftWallDecor />
      <NRightWallDecor />
      <NHall />
      <NLightingV2 />
      <NDust />
      <Kaban onKaban={onKaban} position={[-2.3, 0, -6.5]} />
      <GoblinPunch x={-0.55} z={-6.26} rotY={0} />
    </group>
  );
}

export const GarlicBarMemo = memo(GarlicBar);
