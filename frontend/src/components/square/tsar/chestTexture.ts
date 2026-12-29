import * as THREE from 'three';
import { makeCanvasTexture } from '../textures';

/** Gilt crown and crossed sabres painted on the tsar's tabard. */
let cachedTsarChest: THREE.CanvasTexture | null = null;
export function getTsarChestTexture(): THREE.CanvasTexture {
  return (cachedTsarChest ??= makeCanvasTexture(720, 1200, (ctx, w, h) => {
    const gold = '#d9a844';
    const goldDeep = '#9c6c26';
    const goldLite = '#f1cf6f';

    // Center on the visible red panel; the belt covers the bottom 80 px.
    ctx.save();
    ctx.translate(w / 2, (h - 80) / 2);

    // ---- gilt crown ----
    const crownGrad = ctx.createLinearGradient(0, -172, 0, 38);
    crownGrad.addColorStop(0, goldLite);
    crownGrad.addColorStop(0.5, '#d7a43d');
    crownGrad.addColorStop(1, '#a8772a');
    const bandY = -62;
    const point = (bx: number, topY: number, hb: number, lean: number) => {
      ctx.beginPath();
      ctx.moveTo(bx - hb, bandY);
      ctx.quadraticCurveTo(bx - hb * 0.18 + lean * 0.4, (bandY + topY) / 2, bx + lean, topY);
      ctx.quadraticCurveTo(bx + hb * 0.18 + lean * 0.4, (bandY + topY) / 2, bx + hb, bandY);
      ctx.closePath();
      ctx.fill();
    };
    ctx.fillStyle = crownGrad;
    ctx.strokeStyle = 'rgba(120,82,28,0.85)';
    ctx.lineWidth = 2.5;
    const points: Array<[number, number, number, number]> = [
      [-110, -110, 16, -26],
      [-64, -140, 21, -12],
      [0, -172, 26, 0],
      [64, -140, 21, 12],
      [110, -110, 16, 26],
    ];
    for (const [bx, ty, hb, ln] of points) {
      point(bx, ty, hb, ln);
      ctx.stroke();
    }
    // band
    const rr = (x: number, y: number, ww: number, hh: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + ww - r, y);
      ctx.quadraticCurveTo(x + ww, y, x + ww, y + r);
      ctx.lineTo(x + ww, y + hh - r);
      ctx.quadraticCurveTo(x + ww, y + hh, x + ww - r, y + hh);
      ctx.lineTo(x + r, y + hh);
      ctx.quadraticCurveTo(x, y + hh, x, y + hh - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };
    ctx.fillStyle = crownGrad;
    rr(-110, -64, 220, 54, 9);
    ctx.fill();
    ctx.stroke();

    // ---- crossed sabres ----
    const sword = (
      hx: number,
      hy: number,
      gx: number,
      gy: number,
      tx: number,
      ty: number,
      bow: number,
    ) => {
      const dx = gx - hx;
      const dy = gy - hy;
      const dl = Math.hypot(dx, dy);
      const ux = dx / dl;
      const uy = dy / dl;
      // grip
      ctx.lineCap = 'round';
      ctx.strokeStyle = goldDeep;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(gx, gy);
      ctx.stroke();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(gx, gy);
      ctx.stroke();
      // pommel
      ctx.beginPath();
      ctx.arc(hx, hy, 12, 0, Math.PI * 2);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = goldDeep;
      ctx.lineWidth = 3;
      ctx.stroke();
      // crossguard
      const px = -uy;
      const py = ux;
      ctx.strokeStyle = gold;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(gx - px * 28, gy - py * 28);
      ctx.lineTo(gx + px * 28, gy + py * 28);
      ctx.stroke();
      // curved blade tapering to the tip
      const bx = tx - gx;
      const by = ty - gy;
      const bl = Math.hypot(bx, by);
      const nx = -by / bl;
      const ny = bx / bl;
      const mx = (gx + tx) / 2 + nx * bow;
      const my = (gy + ty) / 2 + ny * bow;
      ctx.beginPath();
      ctx.moveTo(gx + nx * 9, gy + ny * 9);
      ctx.quadraticCurveTo(mx + nx * 9, my + ny * 9, tx, ty);
      ctx.quadraticCurveTo(mx - nx * 8, my - ny * 8, gx - nx * 8, gy - ny * 8);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = goldDeep;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    };
    sword(-210, 24, -144, 48, 195, 172, -12);
    sword(210, 24, 144, 48, -195, 172, 12);
    ctx.restore();

    // Let a little of the red cloth show through the gilt.
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(122,36,28,0.34)';
    let seed = 1337;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 260; i++) {
      const x = 40 + rnd() * 640;
      const y = 140 + rnd() * 1000;
      ctx.beginPath();
      ctx.arc(x, y, 1 + rnd() * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }));
}
