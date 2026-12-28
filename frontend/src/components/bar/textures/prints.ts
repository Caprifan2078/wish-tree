import { nRnd } from './random';

export function nDrawPunch(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: 'face' | 'side' | 'shadow',
) {
  ctx.clearRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const row = (text: string, y: number, maxSize: number, maxWidth: number) => {
    let size = maxSize;
    ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
    while (ctx.measureText(text).width > maxWidth && size > 40) {
      size -= 4;
      ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
    }
    if (mode === 'face') {
      const face = ctx.createLinearGradient(0, y - size * 0.5, 0, y + size * 0.5);
      face.addColorStop(0, '#ee5a36');
      face.addColorStop(0.42, '#d62f20');
      face.addColorStop(1, '#9e1a12');
      ctx.fillStyle = face;
      ctx.fillText(text, w / 2, y);
      ctx.strokeStyle = 'rgba(255,176,120,0.55)';
      ctx.lineWidth = 3;
      ctx.strokeText(text, w / 2, y);
      // inner bevel shade
      ctx.fillStyle = 'rgba(80,8,4,0.28)';
      ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y + size * 0.2, w, size * 0.5);
      ctx.clip();
      ctx.fillText(text, w / 2, y);
      ctx.restore();
    } else if (mode === 'side') {
      ctx.fillStyle = '#6b0f0b';
      ctx.fillText(text, w / 2, y);
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillText(text, w / 2, y);
    }
  };
  row('ГОБЛИНСКИЙ', 112, 152, 950);
  row('ПУНШЪ', 292, 188, 800);
}

export function nDrawBanner(ctx: CanvasRenderingContext2D, w: number, h: number, kind: 'blue' | 'red') {
  const navy = kind === 'blue';
  ctx.fillStyle = navy ? '#0e2138' : '#2a1210';
  ctx.fillRect(0, 0, w, h);
  const grd = ctx.createLinearGradient(0, 0, w, 0);
  grd.addColorStop(0, 'rgba(0,0,0,0.4)');
  grd.addColorStop(0.3, 'rgba(255,255,255,0.06)');
  grd.addColorStop(0.55, 'rgba(255,255,255,0.1)');
  grd.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, w, h);
  const trim = '#d8b25c';
  ctx.strokeStyle = trim;
  ctx.lineWidth = 7;
  ctx.strokeRect(9, 9, w - 18, h - 18);
  ctx.fillStyle = trim;
  ctx.fillRect(18, 30, w - 36, 58);
  ctx.fillStyle = '#1b1208';
  ctx.font = `800 ${Math.round(w * 0.16)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1518', w / 2, 60);
  // harp
  ctx.strokeStyle = trim;
  ctx.lineWidth = 6;
  const hx = w / 2;
  const hy = h * 0.39;
  const hs = w * 0.2;
  ctx.beginPath();
  ctx.moveTo(hx - hs, hy - hs * 1.1);
  ctx.lineTo(hx - hs, hy + hs * 1.2);
  ctx.lineTo(hx + hs * 0.95, hy + hs * 1.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hx - hs * 0.05, hy - hs, hs * 1.05, Math.PI * 0.84, Math.PI * 0.06, true);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx - hs, hy + hs * 1.2);
  ctx.quadraticCurveTo(hx + hs * 0.6, hy + hs * 0.7, hx + hs * 0.9, hy - hs * 1.05);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = 'rgba(216,178,92,0.7)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(hx - hs * 0.78 + i * hs * 0.32, hy - hs * 0.62);
    ctx.lineTo(hx - hs * 0.78 + i * hs * 0.32, hy + hs * 1.02);
    ctx.stroke();
  }
  const fitLine = (text: string, weight: string, maxSize: number, y: number, color: string) => {
    let size = maxSize;
    ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
    while (ctx.measureText(text).width > w - 52 && size > 10) {
      size -= 1;
      ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
    }
    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, y);
  };
  fitLine(navy ? 'GOBLINNES' : 'ГОБЛИНСКИЙ', '800', Math.round(w * (navy ? 0.145 : 0.12)), h * 0.66, '#f0e6cf');
  fitLine(navy ? 'Goblin Punch' : 'ПУНШЪ', 'italic 700', Math.round(w * 0.125), h * 0.76, '#cc4a30');
  ctx.fillStyle = trim;
  ctx.fillRect(26, h - 72, w - 52, 4);
}

export type BarPrint = 'goblinia' | 'parchment' | 'wanted';

export function nDrawPrint(ctx: CanvasRenderingContext2D, w: number, h: number, variant: BarPrint) {
  const rnd = nRnd(variant.length * 97 + 11);
  switch (variant) {
    case 'goblinia': {
      ctx.fillStyle = '#e6cd9c';
      ctx.fillRect(0, 0, w, h);
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
      sky.addColorStop(0, '#e8b76a');
      sky.addColorStop(1, '#f2dcae');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.55);
      ctx.fillStyle = '#f7e6b4';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.34, w * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9a5b3c';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.55);
      ctx.lineTo(w * 0.28, h * 0.38);
      ctx.lineTo(w * 0.48, h * 0.5);
      ctx.lineTo(w * 0.7, h * 0.34);
      ctx.lineTo(w, h * 0.52);
      ctx.lineTo(w, h * 0.7);
      ctx.lineTo(0, h * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6d3d2b';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.66);
      ctx.lineTo(w * 0.3, h * 0.5);
      ctx.lineTo(w * 0.55, h * 0.62);
      ctx.lineTo(w * 0.8, h * 0.48);
      ctx.lineTo(w, h * 0.62);
      ctx.lineTo(w, h * 0.78);
      ctx.lineTo(0, h * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a2620';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.76);
      ctx.lineTo(w, h * 0.76);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      // door on hill
      ctx.fillStyle = '#d8b25c';
      ctx.beginPath();
      ctx.arc(w * 0.68, h * 0.63, w * 0.09, Math.PI, 0);
      ctx.lineTo(w * 0.77, h * 0.76);
      ctx.lineTo(w * 0.59, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1e';
      ctx.beginPath();
      ctx.arc(w * 0.68, h * 0.64, w * 0.065, Math.PI, 0);
      ctx.lineTo(w * 0.745, h * 0.76);
      ctx.lineTo(w * 0.615, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1c120c';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#1c120c';
      ctx.font = `800 ${Math.round(w * 0.125)}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = 'center';
      ctx.fillText('VISIT', w / 2, h * 0.09);
      ctx.font = `800 ${Math.round(w * 0.115)}px Georgia, "Times New Roman", serif`;
      ctx.fillText('GOBLINIA', w / 2, h * 0.9);
      ctx.font = `italic 700 ${Math.round(w * 0.075)}px Georgia, "Times New Roman", serif`;
      ctx.fillText('the Shire', w / 2, h * 0.955);
      break;
    }
    case 'parchment': {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#d9c69b');
      bg.addColorStop(0.5, '#c8b182');
      bg.addColorStop(1, '#b59a68');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(80,50,20,0.08)' : 'rgba(255,240,200,0.08)';
        ctx.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 40, 1 + rnd() * 3);
      }
      ctx.fillStyle = '#3a2a18';
      ctx.font = `800 ${Math.round(w * 0.13)}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = 'center';
      ctx.fillText('ХРОНИКИ', w / 2, h * 0.13);
      ctx.font = `700 ${Math.round(w * 0.085)}px Georgia, "Times New Roman", serif`;
      ctx.fillText('КЛАНА', w / 2, h * 0.2);
      ctx.strokeStyle = '#4a3620';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.235);
      ctx.lineTo(w * 0.84, h * 0.235);
      ctx.stroke();
      // tiny goblin sigil
      ctx.fillStyle = '#4a3620';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.36, w * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c8b182';
      ctx.beginPath();
      ctx.moveTo(w / 2 - w * 0.06, h * 0.34);
      ctx.lineTo(w / 2 - w * 0.01, h * 0.36);
      ctx.lineTo(w / 2 - w * 0.06, h * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w / 2 + w * 0.06, h * 0.34);
      ctx.lineTo(w / 2 + w * 0.01, h * 0.36);
      ctx.lineTo(w / 2 + w * 0.06, h * 0.38);
      ctx.closePath();
      ctx.fill();
      // text lines
      for (let i = 0; i < 14; i++) {
        const y = h * (0.5 + i * 0.032);
        ctx.fillStyle = 'rgba(50,34,18,0.72)';
        ctx.fillRect(w * 0.12 + (i % 3) * 8, y, w * (0.5 + ((i * 37) % 30) / 100), 3.5);
      }
      break;
    }
    case 'wanted': {
      ctx.fillStyle = '#d7c091';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(90,60,30,0.08)' : 'rgba(255,245,215,0.1)';
        ctx.fillRect(rnd() * w, rnd() * h, 8 + rnd() * 40, 2 + rnd() * 6);
      }
      ctx.fillStyle = '#2a1c10';
      ctx.textAlign = 'center';
      {
        let size = Math.round(w * 0.17);
        ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
        while (ctx.measureText('РАЗЫСКИВАЕТСЯ').width > w * 0.86 && size > 12) {
          size -= 1;
          ctx.font = `900 ${size}px Georgia, "Times New Roman", serif`;
        }
      }
      ctx.fillText('РАЗЫСКИВАЕТСЯ', w / 2, h * 0.14);
      ctx.strokeStyle = '#2a1c10';
      ctx.lineWidth = 4;
      ctx.strokeRect(w * 0.08, h * 0.2, w * 0.84, h * 0.5);
      // chalk sketch: grinning goblin head with pointed ears and fangs
      ctx.fillStyle = 'rgba(60,40,24,0.16)';
      ctx.fillRect(w * 0.1, h * 0.22, w * 0.8, h * 0.46);
      ctx.strokeStyle = '#2a1c10';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      // head
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.45, w * 0.19, h * 0.15, 0, 0, Math.PI * 2);
      ctx.stroke();
      // pointed ears
      ctx.beginPath();
      ctx.moveTo(w * 0.33, h * 0.4);
      ctx.lineTo(w * 0.15, h * 0.3);
      ctx.lineTo(w * 0.34, h * 0.48);
      ctx.moveTo(w * 0.67, h * 0.4);
      ctx.lineTo(w * 0.85, h * 0.3);
      ctx.lineTo(w * 0.66, h * 0.48);
      ctx.stroke();
      // brows
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.4);
      ctx.lineTo(w * 0.46, h * 0.42);
      ctx.moveTo(w * 0.64, h * 0.4);
      ctx.lineTo(w * 0.54, h * 0.42);
      ctx.stroke();
      // eyes
      ctx.fillStyle = '#2a1c10';
      ctx.beginPath();
      ctx.ellipse(w * 0.42, h * 0.45, w * 0.03, h * 0.02, 0, 0, Math.PI * 2);
      ctx.ellipse(w * 0.58, h * 0.45, w * 0.03, h * 0.02, 0, 0, Math.PI * 2);
      ctx.fill();
      // nose
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.47);
      ctx.lineTo(w * 0.47, h * 0.52);
      ctx.lineTo(w * 0.5, h * 0.53);
      ctx.stroke();
      // toothy grin with two fangs
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(w * 0.37, h * 0.55);
      ctx.quadraticCurveTo(w * 0.5, h * 0.63, w * 0.63, h * 0.55);
      ctx.stroke();
      ctx.fillStyle = '#d7c091';
      for (const f of [0.42, 0.58]) {
        ctx.beginPath();
        ctx.moveTo(w * f - w * 0.022, h * 0.575);
        ctx.lineTo(w * f, h * 0.615);
        ctx.lineTo(w * f + w * 0.022, h * 0.575);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#2a1c10';
      ctx.font = `700 ${Math.round(w * 0.075)}px Georgia, "Times New Roman", serif`;
      ctx.fillText('Награда: 1000', w / 2, h * 0.79);
      ctx.fillText('золотых', w / 2, h * 0.86);
      break;
    }
  }
  // canvas edge vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}
