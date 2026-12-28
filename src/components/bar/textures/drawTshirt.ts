export function drawTshirt(ctx: CanvasRenderingContext2D, w: number, h: number, base: string, print: string, style: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = base;
  // t-shirt silhouette
  ctx.beginPath();
  ctx.moveTo(w * 0.32, h * 0.06);
  ctx.quadraticCurveTo(w * 0.5, h * 0.14, w * 0.68, h * 0.06);
  ctx.lineTo(w * 0.91, h * 0.24);
  ctx.lineTo(w * 0.8, h * 0.38);
  ctx.lineTo(w * 0.72, h * 0.31);
  ctx.lineTo(w * 0.72, h * 0.95);
  ctx.lineTo(w * 0.28, h * 0.95);
  ctx.lineTo(w * 0.28, h * 0.31);
  ctx.lineTo(w * 0.2, h * 0.38);
  ctx.lineTo(w * 0.09, h * 0.24);
  ctx.closePath();
  ctx.fill();
  // folds
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.36, h * 0.4);
  ctx.quadraticCurveTo(w * 0.42, h * 0.62, w * 0.36, h * 0.88);
  ctx.moveTo(w * 0.64, h * 0.4);
  ctx.quadraticCurveTo(w * 0.6, h * 0.66, w * 0.64, h * 0.88);
  ctx.stroke();
  // collar
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.09, w * 0.14, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // print
  ctx.fillStyle = print;
  ctx.strokeStyle = print;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (style % 4 === 0) {
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, w * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, w * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = print;
    ctx.font = `700 ${Math.round(h * 0.055)}px Georgia, serif`;
    ctx.fillText('GARLIC', w * 0.5, h * 0.75);
  } else if (style % 4 === 1) {
    ctx.font = `800 ${Math.round(h * 0.085)}px Georgia, serif`;
    ctx.fillText('GARLIC', w * 0.5, h * 0.45);
    ctx.fillText('KINGS', w * 0.5, h * 0.57);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.73, w * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (style % 4 === 2) {
    // goblin face print
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5, w * 0.2, w * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(w * 0.43, h * 0.47, w * 0.035, 0, Math.PI * 2);
    ctx.arc(w * 0.57, h * 0.47, w * 0.035, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = print;
    ctx.font = `700 ${Math.round(h * 0.05)}px Georgia, serif`;
    ctx.fillText('РИФМЫ', w * 0.5, h * 0.78);
  } else {
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.33);
    ctx.lineTo(w * 0.68, h * 0.55);
    ctx.lineTo(w * 0.5, h * 0.73);
    ctx.lineTo(w * 0.32, h * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.54, w * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }
  // top highlight
  const hl = ctx.createLinearGradient(0, 0, 0, h * 0.4);
  hl.addColorStop(0, 'rgba(255,255,255,0.16)');
  hl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hl;
  ctx.fillRect(w * 0.2, h * 0.03, w * 0.6, h * 0.35);
}
