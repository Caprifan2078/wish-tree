import { nBrickCells } from './brick';
import { nRnd } from './random';

export function nDrawVault(ctx: CanvasRenderingContext2D, w: number, h: number) {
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

export function nDrawFloor(ctx: CanvasRenderingContext2D, w: number, h: number) {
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
