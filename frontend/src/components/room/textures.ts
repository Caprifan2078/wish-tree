import * as THREE from 'three';

export function makeCanvasTexture(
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

let cachedWoodWallTexture: THREE.CanvasTexture | null = null;
let cachedBrickTexture: THREE.CanvasTexture | null = null;
let cachedRugTexture: THREE.CanvasTexture | null = null;
let cachedWindowTexture: THREE.CanvasTexture | null = null;

export function getWoodWallTexture(): THREE.CanvasTexture {
  return (cachedWoodWallTexture ??= makeWoodWallTexture());
}
export function getBrickTexture(): THREE.CanvasTexture {
  return (cachedBrickTexture ??= makeBrickTexture());
}
export function getRugTexture(): THREE.CanvasTexture {
  return (cachedRugTexture ??= makeRugTexture());
}
export function getWindowTexture(): THREE.CanvasTexture {
  return (cachedWindowTexture ??= makeWindowTexture());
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
    // (no static snow dots here — falling snow is animated by WindowSnow)
  });
}
