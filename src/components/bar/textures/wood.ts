import { nRnd } from './random';

export function nDrawWood(ctx: CanvasRenderingContext2D, w: number, h: number) {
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

export function nDrawWoodBump(ctx: CanvasRenderingContext2D, w: number, h: number) {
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

export function nDrawPlanks(ctx: CanvasRenderingContext2D, w: number, h: number) {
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
