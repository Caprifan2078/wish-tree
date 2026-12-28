export function drawGoblinPunchMarquee(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#3a0b08');
  g.addColorStop(0.5, '#8f1c15');
  g.addColorStop(1, '#2a0806');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d9a94e';
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  const lights = ['#ff5a3a', '#ffd24a', '#5ad0ff', '#7dff8a', '#ff7ad9'];
  for (let i = 0; i < lights.length; i++) {
    ctx.fillStyle = lights[i];
    const x = 34 + i * ((w - 68) / (lights.length - 1));
    ctx.beginPath();
    ctx.arc(x, 34, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe27a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 62;
  ctx.font = `800 ${size}px Georgia, "Times New Roman", serif`;
  while (ctx.measureText('GOBLIN').width > w - 56 && size > 20) {
    size -= 2;
    ctx.font = `800 ${size}px Georgia, "Times New Roman", serif`;
  }
  ctx.fillStyle = '#2a0806';
  ctx.fillText('GOBLIN', w / 2 + 3, h * 0.43 + 4);
  ctx.fillText('PUNCH', w / 2 + 3, h * 0.62 + 4);
  ctx.fillStyle = '#ffe27a';
  ctx.fillText('GOBLIN', w / 2, h * 0.43);
  ctx.fillText('PUNCH', w / 2, h * 0.62);
}
