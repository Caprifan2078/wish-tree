export function drawFridge(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#bfe7ff');
  g.addColorStop(0.5, '#7bb7de');
  g.addColorStop(1, '#3f7398');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // shelves and drinks
  const colors = ['#f1e5c8', '#c23a2f', '#2c7a4c', '#e2a03a', '#573b2a', '#e8e0d2', '#2e5c8a'];
  for (let row = 0; row < 4; row++) {
    const y = h * (0.16 + row * 0.21);
    ctx.fillStyle = 'rgba(20,30,38,0.55)';
    ctx.fillRect(0, y, w, 6);
    for (let i = 0; i < 7; i++) {
      const x = w * (0.07 + i * 0.13);
      const c = colors[(row * 3 + i) % colors.length];
      ctx.fillStyle = c;
      ctx.fillRect(x, y - h * 0.105, w * 0.075, h * 0.105);
      ctx.fillRect(x + w * 0.02, y - h * 0.13, w * 0.035, h * 0.03);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(x + 2, y - h * 0.1, 3, h * 0.08);
    }
  }
  // condensation and blue light
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.55, 0);
  ctx.lineTo(w * 0.2, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(80,170,230,0.18)';
  ctx.fillRect(0, 0, w, h);
}
