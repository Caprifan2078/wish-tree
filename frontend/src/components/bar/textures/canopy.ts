export function nDrawStretchCeilingV2(ctx: CanvasRenderingContext2D, w: number, h: number) {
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

export function nDrawValanceV2(ctx: CanvasRenderingContext2D, w: number, h: number) {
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
