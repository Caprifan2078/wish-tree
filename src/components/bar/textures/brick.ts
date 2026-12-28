import { nRnd } from './random';

interface NBrickCell {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: number;
  seed: number;
}

export function nBrickCells(cols: number, rows: number, w: number, h: number, seed = 1518): NBrickCell[] {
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

export function nDrawBrickReal(ctx: CanvasRenderingContext2D, w: number, h: number) {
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

export function nDrawBrickBumpReal(ctx: CanvasRenderingContext2D, w: number, h: number) {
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
