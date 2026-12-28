import * as THREE from 'three';
import { makeCanvasTexture } from '../textures';

/** Painted front of the tsar's tabard, faithfully after the Chivalry 2 reference: a dark
 *  double-headed eagle embroidered on the upper chest, the white square-notch neckline trim
 *  cutting across below it, and a gilt crown over two crossed sabres painted on the cloth.
 *  Canvas 720x1200 maps the plane of 0.36 x 0.60 world units at the tabard front. */
let cachedTsarChest: THREE.CanvasTexture | null = null;
export function getTsarChestTexture(): THREE.CanvasTexture {
  return (cachedTsarChest ??= makeCanvasTexture(720, 1200, (ctx, w) => {
    const cx = w / 2;
    const gold = '#d9a844';
    const goldDeep = '#9c6c26';
    const goldLite = '#f1cf6f';
    const EAGLE_RIM = '#c99b42';

    // ---- double-headed eagle (absorbs cloth: dark body with gold rim, red wing hides) ----
    const feather = (len: number, wid: number, ang: number, fill: string) => {
      ctx.save();
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.45, -wid * 0.8, len, 0);
      ctx.quadraticCurveTo(len * 0.5, wid * 0.75, 0, wid * 0.3);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = EAGLE_RIM;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(len * 0.14, 0);
      ctx.quadraticCurveTo(len * 0.5, -wid * 0.18, len * 0.9, -2);
      ctx.strokeStyle = 'rgba(241,207,111,0.6)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    };
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(cx, 330);
      ctx.scale(s, 1);
      // red wing hide behind the feathers
      ctx.beginPath();
      ctx.moveTo(18, -24);
      ctx.quadraticCurveTo(150, -118, 272, -56);
      ctx.quadraticCurveTo(212, 96, 66, 122);
      ctx.closePath();
      ctx.fillStyle = '#7c2019';
      ctx.fill();
      // primaries: long outer fan
      ctx.save();
      ctx.translate(40, -18);
      const prim: Array<[number, number]> = [
        [-0.82, 232],
        [-0.64, 258],
        [-0.46, 276],
        [-0.28, 284],
        [-0.1, 278],
        [0.08, 258],
        [0.26, 228],
        [0.44, 196],
      ];
      for (let i = prim.length - 1; i >= 0; i--) {
        feather(prim[i][1], 58, prim[i][0], i % 2 ? '#33201a' : '#2a1812');
      }
      ctx.restore();
      // secondaries
      ctx.save();
      ctx.translate(42, 26);
      for (const [ang, len] of [
        [0.16, 152],
        [0.38, 158],
        [0.6, 150],
        [0.82, 132],
        [1.04, 106],
      ] as Array<[number, number]>) {
        feather(len, 50, ang, '#3a251d');
      }
      ctx.restore();
      // coverts near the shoulder
      ctx.save();
      ctx.translate(28, 68);
      for (const [ang, len] of [
        [0.35, 90],
        [0.62, 88],
        [0.9, 76],
      ] as Array<[number, number]>) {
        feather(len, 40, ang, '#2f1c15');
      }
      ctx.restore();
      // neck and head facing outward
      ctx.beginPath();
      ctx.moveTo(8, -14);
      ctx.quadraticCurveTo(44, -64, 52, -118);
      ctx.quadraticCurveTo(60, -146, 78, -150);
      ctx.quadraticCurveTo(58, -168, 34, -150);
      ctx.quadraticCurveTo(4, -116, -10, -30);
      ctx.closePath();
      ctx.fillStyle = '#2e1b14';
      ctx.fill();
      ctx.strokeStyle = EAGLE_RIM;
      ctx.lineWidth = 4;
      ctx.stroke();
      // head
      ctx.beginPath();
      ctx.arc(62, -136, 21, 0, Math.PI * 2);
      ctx.fillStyle = '#2e1b14';
      ctx.fill();
      ctx.strokeStyle = EAGLE_RIM;
      ctx.lineWidth = 4;
      ctx.stroke();
      // hooked beak
      ctx.beginPath();
      ctx.moveTo(78, -146);
      ctx.quadraticCurveTo(104, -146, 112, -122);
      ctx.quadraticCurveTo(96, -128, 78, -124);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = goldDeep;
      ctx.lineWidth = 2;
      ctx.stroke();
      // eyes and small crownlets above both heads
      ctx.beginPath();
      ctx.arc(68, -142, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = goldLite;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(38, -162);
      ctx.lineTo(44, -188);
      ctx.lineTo(54, -172);
      ctx.lineTo(64, -192);
      ctx.lineTo(72, -172);
      ctx.lineTo(84, -188);
      ctx.lineTo(86, -160);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.restore();
    }
    // body, shield-heart and tail feathers
    ctx.save();
    ctx.translate(cx, 330);
    ctx.beginPath();
    ctx.moveTo(-26, -10);
    ctx.quadraticCurveTo(-38, 70, -16, 138);
    ctx.lineTo(16, 138);
    ctx.quadraticCurveTo(38, 70, 26, -10);
    ctx.closePath();
    ctx.fillStyle = '#2e1b14';
    ctx.fill();
    ctx.strokeStyle = EAGLE_RIM;
    ctx.lineWidth = 4;
    ctx.stroke();
    // red breast shield
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(22, 14, 22, 34);
    ctx.quadraticCurveTo(20, 66, 0, 82);
    ctx.quadraticCurveTo(-20, 66, -22, 34);
    ctx.quadraticCurveTo(-22, 14, 0, 6);
    ctx.closePath();
    ctx.fillStyle = '#8c231b';
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.stroke();
    // tail fan inside the neckline notch
    for (const [ax, ay, ang, len] of [
      [-10, 130, 1.92, 90],
      [0, 134, 1.57, 104],
      [10, 130, 1.22, 90],
    ] as Array<[number, number, number, number]>) {
      ctx.save();
      ctx.translate(ax, ay);
      feather(len, 34, ang, '#2a1812');
      ctx.restore();
    }
    ctx.restore();

    // ---- white square-notch neckline trim ----
    const trim = (width: number, color: string, dy: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'miter';
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(58, 386 + dy);
      ctx.lineTo(240, 386 + dy);
      ctx.lineTo(240, 570 + dy);
      ctx.lineTo(480, 570 + dy);
      ctx.lineTo(480, 386 + dy);
      ctx.lineTo(662, 386 + dy);
      ctx.stroke();
    };
    trim(36, 'rgba(28,12,9,0.4)', 5);
    trim(33, '#d9d3c5', 0);
    trim(29, '#eae4d6', 0);
    trim(9, '#f8f3e7', 0);

    // ---- gilt crown ----
    const crownGrad = ctx.createLinearGradient(0, 790, 0, 1000);
    crownGrad.addColorStop(0, goldLite);
    crownGrad.addColorStop(0.5, '#d7a43d');
    crownGrad.addColorStop(1, '#a8772a');
    const bandY = 900;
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
      [250, 852, 16, -26],
      [296, 822, 21, -12],
      [360, 790, 26, 0],
      [424, 822, 21, 12],
      [470, 852, 16, 26],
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
    rr(250, 898, 220, 54, 9);
    ctx.fill();
    ctx.stroke();
    // curved lower rim below the band
    ctx.beginPath();
    ctx.moveTo(272, 960);
    ctx.quadraticCurveTo(360, 1012, 448, 960);
    ctx.lineTo(448, 980);
    ctx.quadraticCurveTo(360, 1032, 272, 980);
    ctx.closePath();
    ctx.fillStyle = '#c8942f';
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
    sword(142, 972, 218, 990, 555, 1078, -16);
    sword(182, 1122, 254, 1092, 572, 962, -16);

    // ---- worn paint: let the red cloth show through the gilt and the white piping ----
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
