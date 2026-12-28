import { nRnd } from './random';

export function nDrawNightGlass(ctx: CanvasRenderingContext2D, w: number, h: number) {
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
