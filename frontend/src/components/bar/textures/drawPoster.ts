export function drawPoster(ctx: CanvasRenderingContext2D, w: number, h: number) {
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
