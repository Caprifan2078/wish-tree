export function drawGoblinEmblem(ctx: CanvasRenderingContext2D, w: number, h: number) {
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
