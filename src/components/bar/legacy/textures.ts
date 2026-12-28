import * as THREE from 'three';
import { canvasTexture } from '../textures/canvasTexture';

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

export function brickTexture(key: string, rx: number, ry: number): THREE.CanvasTexture {
  return canvasTexture(`brick-${key}`, 512, 512, drawBrick, [rx, ry]);
}

export function drawFloor(ctx: CanvasRenderingContext2D, w: number, h: number) {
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

export function drawStreet(ctx: CanvasRenderingContext2D, w: number, h: number) {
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

export function drawArchedWindow(ctx: CanvasRenderingContext2D, w: number, h: number) {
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
