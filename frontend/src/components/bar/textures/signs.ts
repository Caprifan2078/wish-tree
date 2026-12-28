import { nRnd } from './random';

export function nDrawBarrelLid(ctx: CanvasRenderingContext2D, w: number, h: number) {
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

export function nDrawMenu(ctx: CanvasRenderingContext2D, w: number, h: number) {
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
