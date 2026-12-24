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

function drawMeadSign(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#1c130e';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#6b4526';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, w - 14, h - 14);
  ctx.fillStyle = '#e0ad4b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(w * 0.46)}px Georgia, "Times New Roman", serif`;
  ctx.fillText('MEAD', w / 2, h * 0.2);
  ctx.font = `800 ${Math.round(w * 0.6)}px Georgia, "Times New Roman", serif`;
  ctx.fillText('&', w / 2, h * 0.5);
  ctx.font = `800 ${Math.round(w * 0.43)}px Georgia, "Times New Roman", serif`;
  ctx.fillText('MEAT', w / 2, h * 0.8);
  ctx.strokeStyle = 'rgba(224,173,75,0.55)';
  ctx.lineWidth = 4;
  for (const y of [h * 0.35, h * 0.65]) {
    ctx.beginPath();
    ctx.moveTo(w * 0.2, y);
    ctx.lineTo(w * 0.8, y);
    ctx.stroke();
  }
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
  ctx.fillText('GARLIC KINGS', w / 2, h - 38);
  ctx.fillStyle = 'rgba(255,220,160,0.5)';
  ctx.fillRect(w * 0.25, h - 28, w * 0.5, 3);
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
  // carved wooden plaque
  ctx.fillStyle = '#3a2414';
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 18);
  ctx.fill();
  const wood = ctx.createLinearGradient(0, 0, 0, h);
  wood.addColorStop(0, '#6a4527');
  wood.addColorStop(0.5, '#4d311b');
  wood.addColorStop(1, '#352010');
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.roundRect(12, 12, w - 24, h - 24, 12);
  ctx.fill();
  ctx.strokeStyle = '#d8a54a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(18, 18, w - 36, h - 36, 9);
  ctx.stroke();
  for (const [x, y] of [
    [34, 34],
    [w - 34, 34],
    [34, h - 34],
    [w - 34, h - 34],
  ] as const) {
    ctx.fillStyle = '#c9973f';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#241408';
  ctx.font = '800 78px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('КАБАН', w / 2 + 2, h / 2 + 6);
  ctx.fillStyle = '#ffdf9a';
  ctx.fillText('КАБАН', w / 2, h / 2 + 2);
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
    () => new THREE.MeshStandardMaterial({ color: '#3a2113', roughness: 0.4, metalness: 0.06 }),
    [],
  );
  const dark = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#22130a', roughness: 0.72 }),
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
  color = '#341b0d',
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
    () => new THREE.MeshStandardMaterial({ color, roughness: 0.46, metalness: 0.04 }),
    [color],
  );
  const darkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#1f1108', roughness: 0.64 }),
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

function Pinball({ x, z, rotY = 0.14 }: { x: number; z: number; rotY?: number }) {
  const tex = useMemo(() => canvasTexture('pinball', 256, 256, drawPinball), []);
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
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
        <meshStandardMaterial color="#44291a" roughness={0.36} metalness={0.08} />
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

const PENNANT_COLORS = ['#cf4038', '#e3a13a', '#3f7fa0', '#5f9a60', '#8e609e', '#d86b86', '#ddc04e'];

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
      // the boar is always signed: a small wooden plaque hangs above it
      label.visible = true;
      const pulse = started > 0 ? Math.exp(-elapsed * 2.4) : 0;
      label.position.y = 2.62 + Math.sin(t * 1.9) * 0.025 + (pulse > 0 ? Math.abs(Math.sin(elapsed * 9.5)) * 0.16 * pulse : 0);
      label.rotation.z = Math.sin(t * 1.3) * 0.025 + (pulse > 0 ? Math.sin(elapsed * 22) * 0.08 * pulse : 0);
      label.scale.setScalar(1 + pulse * 0.12);
    }
    if (labelMatRef.current) {
      labelMatRef.current.opacity = 0.94;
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
    <group position={[1.6, 0, -1.05]}>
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
      {/* the boar's permanent name plaque */}
      <mesh ref={labelRef} position={[0, 2.62, 0.05]}>
        <planeGeometry args={[1.62, 0.51]} />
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
  const backTex = useMemo(() => brickTexture('back', 7, 3.2), []);
  const sideTex = useMemo(() => brickTexture('side', 5, 3), []);
  const ceilTex = useMemo(() => brickTexture('ceil', 5, 4), []);
  const floorTex = useMemo(() => canvasTexture('floor', 512, 512, drawFloor, [7, 5]), []);
  return (
    <group>
      {/* worn plank floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.005, -1.05]}>
        <planeGeometry args={[17.5, 12.3]} />
        <meshStandardMaterial map={floorTex} roughness={0.46} metalness={0.1} />
      </mesh>
      {/* back brick wall */}
      <mesh position={[0, 3.3, -7.28]}>
        <boxGeometry args={[17.8, 6.6, 0.3]} />
        <meshStandardMaterial map={backTex} color="#d4c3b1" roughness={0.93} />
      </mesh>
      {/* side brick walls */}
      {[-8.75, 8.75].map((x) => (
        <mesh key={x} position={[x, 3.3, -1.05]}>
          <boxGeometry args={[0.3, 6.6, 12.6]} />
          <meshStandardMaterial map={sideTex} color="#cdbba9" roughness={0.93} />
        </mesh>
      ))}
      {/* dark roof slab + warm underlit brick vault */}
      <mesh position={[0, 6.72, -1.05]}>
        <boxGeometry args={[17.8, 0.22, 12.6]} />
        <meshStandardMaterial color="#1a1009" roughness={0.92} />
      </mesh>
      <mesh position={[0, 6.585, -1.05]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[17.2, 12.2]} />
        <meshBasicMaterial map={ceilTex} color="#e3b65f" toneMapped={false} />
      </mesh>
      <VaultRibs />
      {[-6.2, -2.6, 1.0, 4.6].map((x) => (
        <mesh key={x} position={[x, 6.47, -1.05]}>
          <boxGeometry args={[0.26, 0.3, 12.6]} />
          <meshStandardMaterial color="#2a180d" roughness={0.84} />
        </mesh>
      ))}
      {/* warm strip of light along the top of the walls */}
      <mesh position={[0, 6.29, -7.06]}>
        <planeGeometry args={[17.0, 0.38]} />
        <meshBasicMaterial color="#e8a83e" toneMapped={false} transparent opacity={0.78} />
      </mesh>
      <mesh position={[-8.55, 6.29, -1.05]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[12.0, 0.34]} />
        <meshBasicMaterial color="#c98a2e" toneMapped={false} transparent opacity={0.66} />
      </mesh>
      <mesh position={[8.55, 6.29, -1.05]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[12.0, 0.34]} />
        <meshBasicMaterial color="#c98a2e" toneMapped={false} transparent opacity={0.66} />
      </mesh>
      {/* skirting boards */}
      <mesh position={[0, 0.12, -7.08]}>
        <boxGeometry args={[17.2, 0.24, 0.08]} />
        <meshStandardMaterial color="#22130a" roughness={0.8} />
      </mesh>
      {[-8.57, 8.57].map((x) => (
        <mesh key={x} position={[x, 0.12, -1.05]}>
          <boxGeometry args={[0.08, 0.24, 12.2]} />
          <meshStandardMaterial color="#22130a" roughness={0.8} />
        </mesh>
      ))}
      <CeilingDuct />
      <PennantGarland />
      <StringLights />
    </group>
  );
}

function WallDressing() {
  const emblemTex = useMemo(() => canvasTexture('goblin-emblem', 768, 768, drawGoblinEmblem), []);
  const posterTex = useMemo(() => canvasTexture('poster', 384, 512, drawPoster), []);
  const signTex = useMemo(() => canvasTexture('garlic-sign', 1024, 320, drawGarlicSign), []);
  const meadTex = useMemo(() => canvasTexture('mead-sign', 256, 640, drawMeadSign), []);
  const plaqueTex = useMemo(() => canvasTexture('garlic-plaque', 256, 320, drawGarlicPlaque), []);
  const pierBannerTex = useMemo(
    () => canvasTexture('banner-kings', 160, 320, (c, w, h) => drawBanner(c, w, h, 'KINGS', '#13271d', '#d9b25c')),
    [],
  );
  const shirts: Array<{ x: number; base: string; print: string; style: number; rot: number }> = [
    { x: -6.42, base: '#d8cbb1', print: '#241f1a', style: 0, rot: -0.025 },
    { x: -5.56, base: '#171615', print: '#e3d8bd', style: 2, rot: 0.03 },
    { x: -4.7, base: '#e7a8b8', print: '#8c2d3a', style: 1, rot: -0.02 },
    { x: -3.84, base: '#181716', print: '#408c67', style: 2, rot: 0.018 },
    { x: -2.98, base: '#d6ab6b', print: '#4b2b12', style: 3, rot: -0.03 },
    { x: -2.12, base: '#eee5d1', print: '#8d1f1a', style: 0, rot: 0.024 },
    { x: -1.26, base: '#161514', print: '#d8cfb9', style: 1, rot: -0.018 },
    { x: -0.4, base: '#e4d8bb', print: '#2b5a43', style: 3, rot: 0.028 },
  ];
  return (
    <group>
      {/* MEAD & MEAT board on the left corner pillar */}
      <mesh position={[-8.0, 4.25, -7.08]}>
        <boxGeometry args={[1.0, 2.55, 0.09]} />
        <meshStandardMaterial color="#2c1a0f" roughness={0.7} />
      </mesh>
      <mesh position={[-8.0, 4.25, -7.03]}>
        <planeGeometry args={[0.8, 2.3]} />
        <meshBasicMaterial map={meadTex} toneMapped={false} />
      </mesh>
      {/* painted GOBLINSKIE RIFMY emblem directly on the brick */}
      <mesh position={[-6.08, 3.86, -7.06]}>
        <planeGeometry args={[2.46, 2.46]} />
        <meshBasicMaterial map={emblemTex} transparent alphaTest={0.01} toneMapped={false} />
      </mesh>
      {/* framed occult painting between emblem and lettering */}
      <mesh position={[-3.94, 4.38, -7.09]}>
        <boxGeometry args={[1.3, 1.68, 0.09]} />
        <meshStandardMaterial color="#2b190e" roughness={0.62} />
      </mesh>
      <mesh position={[-3.94, 4.38, -7.035]}>
        <planeGeometry args={[1.08, 1.48]} />
        <meshBasicMaterial map={posterTex} toneMapped={false} />
      </mesh>
      {/* red dimensional GARLIC KINGS letters */}
      <mesh position={[-1.1, 4.38, -7.025]}>
        <planeGeometry args={[4.3, 1.3]} />
        <meshBasicMaterial map={signTex} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      {/* t-shirt display shelf above the wall art */}
      <mesh position={[-2.78, 5.97, -6.99]}>
        <boxGeometry args={[8.25, 0.12, 0.32]} />
        <meshStandardMaterial color="#3b2415" roughness={0.68} />
      </mesh>
      <mesh position={[-2.78, 5.86, -6.82]}>
        <boxGeometry args={[7.85, 0.025, 0.03]} />
        <meshBasicMaterial color="#ffc46a" toneMapped={false} transparent opacity={0.75} />
      </mesh>
      {shirts.map((s, i) => (
        <HangingShirt
          key={i}
          x={s.x}
          y={5.48}
          z={-6.955}
          base={s.base}
          print={s.print}
          style={s.style}
          rotZ={s.rot}
        />
      ))}
      {/* two tall arched windows with bottle-green curtains */}
      <ArchedWindow x={4.35} z={-7.085} />
      <ArchedWindow x={7.15} z={-7.085} flip />
      {/* central brick pier between the windows */}
      <Antlers x={5.75} y={4.58} z={-6.97} />
      <mesh position={[5.75, 2.95, -7.065]}>
        <planeGeometry args={[0.56, 1.24]} />
        <meshBasicMaterial map={pierBannerTex} toneMapped={false} />
      </mesh>
      {/* small framed garlic botanical prints above the windows */}
      {[4.0, 6.95].map((x) => (
        <group key={x} position={[x, 5.55, -7.075]}>
          <mesh>
            <boxGeometry args={[0.52, 0.66, 0.06]} />
            <meshStandardMaterial color="#2b1a10" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[0.42, 0.54]} />
            <meshBasicMaterial map={plaqueTex} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <WallBarrel x={8.25} y={5.55} z={-6.86} />
    </group>
  );
}

function BarCounter() {
  const fridgeTex = useMemo(() => canvasTexture('fridge-glass', 256, 384, drawFridge), []);
  const bottles = useMemo(() => {
    const colors = ['#2f5b2a', '#6b3a16', '#8a5a1e', '#1f3a4a', '#7a1f1f', '#d9c08a', '#3f6b3a', '#a35a1d'];
    const list: Array<{ x: number; y: number; z: number; color: string }> = [];
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 17; i++) {
        list.push({
          x: -3.86 + i * 0.3 + ((row * 5 + i * 3) % 3) * 0.018,
          y: row === 0 ? 2.31 : 3.055,
          z: -6.88 + ((i + row) % 2) * 0.11,
          color: colors[(i + row * 3) % colors.length],
        });
      }
    }
    return list;
  }, []);
  return (
    <group>
      {/* dark wood back-bar joinery */}
      <mesh position={[-1.3, 2.46, -7.085]}>
        <boxGeometry args={[5.55, 2.64, 0.1]} />
        <meshStandardMaterial color="#2a180e" roughness={0.66} />
      </mesh>
      {[-3.45, -1.3, 0.85].map((x) => (
        <mesh key={x} position={[x, 2.44, -7.015]}>
          <boxGeometry args={[1.62, 2.32, 0.055]} />
          <meshStandardMaterial color="#1b130e" roughness={0.24} metalness={0.32} />
        </mesh>
      ))}
      {/* back shelves */}
      {[2.28, 3.0, 3.5].map((y, i) => (
        <group key={y}>
          <mesh position={[-1.3, y, -6.94]}>
            <boxGeometry args={[5.25, 0.075, 0.3]} />
            <meshStandardMaterial color="#3b2516" roughness={0.66} />
          </mesh>
          <mesh position={[-1.3, y - 0.05, -6.8]}>
            <boxGeometry args={[4.95, 0.022, 0.03]} />
            <meshBasicMaterial color="#ffc46a" toneMapped={false} transparent opacity={i === 2 ? 0.6 : 0.85} />
          </mesh>
        </group>
      ))}
      {bottles.map((b, i) => (
        <Bottle key={i} x={b.x} y={b.y} z={b.z} color={b.color} />
      ))}
      {/* glassware on the top shelf */}
      {Array.from({ length: 13 }, (_, i) => (
        <mesh key={i} position={[-3.75 + i * 0.4, 3.6, -6.9]}>
          <cylinderGeometry args={[0.04, 0.032, 0.16, 8]} />
          <meshStandardMaterial color="#cfe4ee" roughness={0.12} metalness={0.15} transparent opacity={0.45} />
        </mesh>
      ))}
      {/* front counter body */}
      <mesh position={[-1.35, 0.53, -5.12]}>
        <boxGeometry args={[6.0, 1.06, 0.66]} />
        <meshStandardMaterial color="#12382b" roughness={0.42} metalness={0.1} />
      </mesh>
      <mesh position={[-1.35, 0.07, -5.12]}>
        <boxGeometry args={[6.12, 0.14, 0.78]} />
        <meshStandardMaterial color="#07130f" roughness={0.7} />
      </mesh>
      {[-3.7, -2.47, -1.24, -0.01, 1.22].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.54, -4.782]}>
            <boxGeometry args={[1.04, 0.66, 0.028]} />
            <meshStandardMaterial color="#0b261c" roughness={0.55} />
          </mesh>
          <mesh position={[x, 0.54, -4.762]}>
            <boxGeometry args={[0.92, 0.54, 0.03]} />
            <meshStandardMaterial color="#1b4e39" roughness={0.46} />
          </mesh>
        </group>
      ))}
      {/* polished top + brass edge rail */}
      <mesh position={[-1.35, 1.1, -5.12]}>
        <boxGeometry args={[6.34, 0.1, 0.98]} />
        <meshStandardMaterial color="#3b2314" roughness={0.26} metalness={0.22} />
      </mesh>
      <mesh position={[-1.35, 0.975, -4.66]}>
        <boxGeometry args={[6.02, 0.05, 0.05]} />
        <meshStandardMaterial color="#d3a04a" metalness={0.9} roughness={0.28} />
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
      {/* glass-door cooler with cold blue light */}
      <group position={[2.42, 0, -6.82]}>
        <mesh position={[0, 0.99, 0]}>
          <boxGeometry args={[1.08, 1.98, 0.62]} />
          <meshStandardMaterial color="#201611" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0, 1.02, 0.315]}>
          <planeGeometry args={[0.88, 1.64]} />
          <meshBasicMaterial map={fridgeTex} toneMapped={false} />
        </mesh>
        {[-0.48, 0.48].map((x) => (
          <mesh key={x} position={[x, 1.02, 0.33]}>
            <boxGeometry args={[0.08, 1.84, 0.05]} />
            <meshStandardMaterial color="#4a4037" roughness={0.45} metalness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 1.92, 0.33]}>
          <boxGeometry args={[1.04, 0.1, 0.05]} />
          <meshStandardMaterial color="#4a4037" roughness={0.45} metalness={0.4} />
        </mesh>
        <mesh position={[0.43, 1.02, 0.38]}>
          <cylinderGeometry args={[0.018, 0.018, 0.5, 8]} />
          <meshStandardMaterial color="#cfd6dd" metalness={0.85} roughness={0.25} />
        </mesh>
        <pointLight position={[0, 1.25, 0.72]} color="#78bfff" intensity={4.5} distance={4.5} decay={2} />
      </group>
    </group>
  );
}

function LeftWall() {
  const guinnessTex = useMemo(
    () => canvasTexture('banner-guinness-l', 160, 320, (c, w, h) => drawBanner(c, w, h, 'GUINNESS', '#0d1b2a', '#d8b25c')),
    [],
  );
  const flagTex = useMemo(
    () => canvasTexture('banner-1518-l', 160, 320, (c, w, h) => drawBanner(c, w, h, '1518', '#2a120c', '#e8c66a')),
    [],
  );
  return (
    <group>
      {/* flags on the left side wall, visible as the camera orbits */}
      <mesh position={[-8.58, 4.2, -4.55]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[0.82, 1.65]} />
        <meshBasicMaterial map={guinnessTex} toneMapped={false} />
      </mesh>
      <mesh position={[-8.58, 4.05, -3.35]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[0.74, 1.45]} />
        <meshBasicMaterial map={flagTex} toneMapped={false} />
      </mesh>
    </group>
  );
}

function RightWall() {
  const guinnessTex = useMemo(
    () => canvasTexture('banner-guinness-r', 160, 320, (c, w, h) => drawBanner(c, w, h, 'GUINNESS', '#0d1b2a', '#d8b25c')),
    [],
  );
  const posterTex = useMemo(() => canvasTexture('poster-small', 384, 512, drawPoster), []);
  return (
    <group>
      <mesh position={[8.58, 4.05, -4.85]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.82, 1.65]} />
        <meshBasicMaterial map={guinnessTex} toneMapped={false} />
      </mesh>
      <mesh position={[8.58, 3.35, -3.25]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.86, 1.15]} />
        <meshBasicMaterial map={posterTex} toneMapped={false} />
      </mesh>
      <mesh position={[8.58, 4.05, -1.9]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.8, 1.6]} />
        <meshBasicMaterial map={guinnessTex} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Hall() {
  return (
    <group>
      {/* blue tufted window seats under both arched windows and the emblem */}
      <Banquette
        x={5.75}
        z={-6.92}
        len={4.5}
        base="#1b4a63"
        dark="#103143"
        light="#2d7394"
        tuftKey="blue-win"
      />
      <Banquette
        x={-6.1}
        z={-6.92}
        len={2.35}
        base="#1b4a63"
        dark="#103143"
        light="#2d7394"
        tuftKey="blue-emb"
      />
      {/* little tables in front of the windows */}
      <LongTable x={4.35} z={-5.92} len={0.95} width={0.62} height={0.78} />
      <BentChair x={4.35} z={-5.3} rotY={Math.PI} />
      <TableCaddy x={4.35} y={0.84} z={-5.92} />
      <LongTable x={7.15} z={-5.92} len={0.95} width={0.62} height={0.78} />
      <BentChair x={7.15} z={-5.3} rotY={Math.PI} />
      <TableCaddy x={7.15} y={0.84} z={-5.92} />

      {/* high table with stools in front of the emblem */}
      <LongTable x={-6.1} z={-5.86} len={1.8} width={0.5} height={1.04} />
      <BentChair x={-6.55} z={-5.28} rotY={Math.PI} tall />
      <BentChair x={-5.65} z={-5.28} rotY={Math.PI} tall />
      <TableCaddy x={-6.1} y={1.1} z={-5.86} />

      {/* round barrel tables */}
      <RoundTable x={-6.95} z={-3.45} radius={0.6} />
      <BentChair x={-7.62} z={-3.45} rotY={Math.PI / 2} />
      <BentChair x={-6.28} z={-3.45} rotY={-Math.PI / 2} />
      <BentChair x={-6.95} z={-2.77} rotY={Math.PI} />
      <TableCaddy x={-6.95} y={1.09} z={-3.45} />
      <RoundTable x={-6.95} z={-0.6} radius={0.55} scale={0.95} />
      <BentChair x={-6.95} z={-1.28} rotY={0} />
      <BentChair x={-6.95} z={0.08} rotY={Math.PI} />
      <TableCaddy x={-6.95} y={1.05} z={-0.6} />

      {/* long communal table in the middle of the hall */}
      <LongTable x={-1.7} z={0.8} len={3.3} width={1.02} />
      {[-2.85, -1.7, -0.55].map((x) => (
        <BentChair key={`n-${x}`} x={x} z={0.08} rotY={0} />
      ))}
      {[-2.85, -1.7, -0.55].map((x) => (
        <BentChair key={`s-${x}`} x={x} z={1.52} rotY={Math.PI} />
      ))}
      <TableCaddy x={-2.55} y={0.85} z={0.8} />
      <TableCaddy x={-0.9} y={0.85} z={0.8} />

      {/* second communal table on the right */}
      <LongTable x={4.1} z={1.95} len={2.6} width={1.0} />
      {[3.3, 4.9].map((x) => (
        <BentChair key={`rn-${x}`} x={x} z={1.24} rotY={0} />
      ))}
      {[3.3, 4.9].map((x) => (
        <BentChair key={`rs-${x}`} x={x} z={2.66} rotY={Math.PI} />
      ))}
      <TableCaddy x={4.1} y={0.85} z={1.95} />

      {/* dark green button-tufted banquette along the right side */}
      <Banquette
        x={6.95}
        z={-2.4}
        len={2.7}
        rotY={-Math.PI / 2}
        base="#163d30"
        dark="#0c261d"
        light="#235744"
        tuftKey="green"
      />
      <LongTable x={5.82} z={-2.4} len={1.9} width={0.78} rotY={Math.PI / 2} />
      <BentChair x={5.02} z={-2.88} rotY={Math.PI / 2} />
      <BentChair x={5.02} z={-1.92} rotY={Math.PI / 2} />
      <TableCaddy x={5.82} y={0.85} z={-2.4} rotY={Math.PI / 2} />

      {/* pinball machine "Lord of the Rings" by the right windows */}
      <Pinball x={7.25} z={-4.95} rotY={-0.28} />

      {/* tall stools along the bar */}
      {[-3.45, -2.25, -1.05, 0.15, 1.35].map((x) => (
        <BentChair key={`bar-${x}`} x={x} z={-4.08} rotY={Math.PI} tall color="#2a170d" />
      ))}

      {/* spare barrels in the corners */}
      <Barrel x={-8.05} z={-6.0} scale={0.88} />
      <Barrel x={-7.95} z={-5.25} scale={0.72} />
    </group>
  );
}

function Lighting() {
  return (
    <group>
      <ambientLight intensity={0.15} color="#ffd6ae" />
      <hemisphereLight args={['#ffd6a4', '#1a0e08', 0.22]} />
      {/* warm pools across the bar, hall and the tufted booths */}
      <pointLight position={[-1.4, 4.4, -3.0]} intensity={24} distance={13} decay={2} color="#ffb45c" />
      <pointLight position={[-5.9, 5.2, -3.0]} intensity={16} distance={10} decay={2} color="#ffc470" />
      <pointLight position={[4.9, 5.2, -4.2]} intensity={15} distance={11} decay={2} color="#ffc470" />
      <pointLight position={[5.8, 2.8, -5.5]} intensity={10} distance={9} decay={2} color="#d6e6ff" />
      <pointLight position={[1.6, 2.6, -0.2]} intensity={10} distance={6} decay={2} color="#ffd18a" />
      <Lamp x={-4.8} y={4.95} z={-2.1} />
      <Lamp x={-1.1} y={4.95} z={-1.0} />
      <Lamp x={3.3} y={5.0} z={-2.1} />
      <Lamp x={-6.75} y={4.82} z={-3.85} shade="#24382d" />
      <Lamp x={6.1} y={4.85} z={-3.4} shade="#3a2a20" />
    </group>
  );
}

export default function GarlicBar({ onKaban }: { onKaban?: () => void }) {
  return (
    <group>
      <PubShell />
      <WallDressing />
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
