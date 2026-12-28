import * as THREE from 'three';

export function makeTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  opts?: { repeat?: [number, number]; srgb?: boolean },
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts?.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (opts?.repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  t.anisotropy = 4;
  return t;
}

/** Worn crimson tabard cloth with a broad gold saltire — royal heavy knight heraldry. */
let cachedTabard: THREE.CanvasTexture | null = null;
let cachedTasset: THREE.CanvasTexture | null = null;
let cachedBackTabard: THREE.CanvasTexture | null = null;

function weave(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 2400; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,190,160,0.035)' : 'rgba(24,4,6,0.05)';
    ctx.fillRect(x, y, 1 + rnd() * 2, 5 + rnd() * 9);
  }
  return rnd;
}

function saltireCloth(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cy: number,
  slope: number,
  band: number,
  seed: number,
) {
  const rnd = weave(ctx, w, h, seed);
  const cx = w / 2;
  const ang = Math.atan(slope);
  // heraldic field: terracotta-red top and bottom wedges, dark umber side wedges
  const red = ctx.createLinearGradient(0, 0, 0, h);
  red.addColorStop(0, '#c23b2a');
  red.addColorStop(0.5, '#b63526');
  red.addColorStop(1, '#a93022');
  ctx.fillStyle = red;
  ctx.fillRect(0, 0, w, h);
  const dark = ctx.createLinearGradient(0, 0, 0, h);
  dark.addColorStop(0, '#3d1c13');
  dark.addColorStop(0.5, '#34160f');
  dark.addColorStop(1, '#2a100b');
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(-12, cy - slope * (cx + 12));
  ctx.lineTo(-12, cy + slope * (cx + 12));
  ctx.closePath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(w + 12, cy - slope * (w + 12 - cx));
  ctx.lineTo(w + 12, cy + slope * (w + 12 - cx));
  ctx.closePath();
  ctx.fill();
  // clip to the two gold saltire arms
  ctx.save();
  ctx.beginPath();
  for (const a of [ang, -ang]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.rect(-w * 2, -band / 2, w * 4, band);
    ctx.restore();
  }
  ctx.clip();
  const gold = ctx.createLinearGradient(0, 0, w, h);
  gold.addColorStop(0, '#efc232');
  gold.addColorStop(0.35, '#e4b320');
  gold.addColorStop(0.7, '#eec02e');
  gold.addColorStop(1, '#d6a419');
  ctx.fillStyle = gold;
  ctx.fillRect(0, 0, w, h);
  // subtle woven cloth grain, no wear or dirt — clean heraldic paint
  for (let i = 0; i < 700; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,236,170,0.06)' : 'rgba(120,84,12,0.05)';
    ctx.fillRect(x, y, 5 + rnd() * 8, 1 + rnd() * 2);
  }
  ctx.restore();
  // soft fold shading over the whole cloth
  for (let i = 0; i < 12; i++) {
    const x = rnd() * w;
    const r = 60 + rnd() * 120;
    const g = ctx.createRadialGradient(x, h * 0.5, 0, x, h * 0.5, r);
    g.addColorStop(0, 'rgba(20,8,6,0.07)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
}

export function getTabardTexture(): THREE.CanvasTexture {
  return (cachedTabard ??= makeTex(512, 704, (ctx, w, h) => {
    saltireCloth(ctx, w, h, 336, 0.68, 150, 7331);
    // side fold shading
    const sideG = ctx.createLinearGradient(0, 0, w, 0);
    sideG.addColorStop(0, 'rgba(10,2,3,0.4)');
    sideG.addColorStop(0.14, 'rgba(10,2,3,0)');
    sideG.addColorStop(0.86, 'rgba(10,2,3,0)');
    sideG.addColorStop(1, 'rgba(10,2,3,0.4)');
    ctx.fillStyle = sideG;
    ctx.fillRect(0, 0, w, h);
    const hem = ctx.createLinearGradient(0, h - 80, 0, h);
    hem.addColorStop(0, 'rgba(12,4,5,0)');
    hem.addColorStop(1, 'rgba(12,4,5,0.5)');
    ctx.fillStyle = hem;
    ctx.fillRect(0, h - 80, w, 80);
  }));
}

export function getTassetTexture(): THREE.CanvasTexture {
  return (cachedTasset ??= makeTex(384, 512, (ctx, w, h) => {
    saltireCloth(ctx, w, h, 248, 0.72, 112, 1887);
    ctx.strokeStyle = 'rgba(44,20,12,0.85)';
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    const hem = ctx.createLinearGradient(0, h - 100, 0, h);
    hem.addColorStop(0, 'rgba(10,4,4,0)');
    hem.addColorStop(1, 'rgba(10,4,4,0.55)');
    ctx.fillStyle = hem;
    ctx.fillRect(0, h - 100, w, 100);
  }));
}

export function getBackTabardTexture(): THREE.CanvasTexture {
  return (cachedBackTabard ??= makeTex(512, 512, (ctx, w, h) => {
    saltireCloth(ctx, w, h, 256, 0.68, 140, 4417);
    const sideG = ctx.createLinearGradient(0, 0, w, 0);
    sideG.addColorStop(0, 'rgba(10,2,3,0.45)');
    sideG.addColorStop(0.16, 'rgba(10,2,3,0)');
    sideG.addColorStop(0.84, 'rgba(10,2,3,0)');
    sideG.addColorStop(1, 'rgba(10,2,3,0.45)');
    ctx.fillStyle = sideG;
    ctx.fillRect(0, 0, w, h);
    const hem = ctx.createLinearGradient(0, h - 70, 0, h);
    hem.addColorStop(0, 'rgba(10,4,4,0)');
    hem.addColorStop(1, 'rgba(10,4,4,0.6)');
    ctx.fillStyle = hem;
    ctx.fillRect(0, h - 70, w, 70);
  }));
}

/** Tiling grime, rust and scratches for the plate steel albedo. */
let cachedSteelWear: THREE.CanvasTexture | null = null;
export function getSteelWear(): THREE.CanvasTexture {
  return (cachedSteelWear ??= makeTex(
    256,
    256,
    (ctx, w, h) => {
      const base = ctx.createLinearGradient(0, 0, w, h);
      base.addColorStop(0, '#e2e5ea');
      base.addColorStop(0.45, '#d4d8df');
      base.addColorStop(1, '#dde1e7');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      let seed = 7331;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      // faint cool patches, like well-kept blued steel
      for (let i = 0; i < 26; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const r = 14 + rnd() * 40;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rnd() < 0.7 ? `rgba(48,54,68,${0.04 + rnd() * 0.07})` : `rgba(120,86,52,${0.03 + rnd() * 0.05})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // fine polishing lines
      for (let i = 0; i < 110; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const a = rnd() * Math.PI;
        const l = 8 + rnd() * 40;
        ctx.strokeStyle = rnd() < 0.5 ? `rgba(255,255,255,${0.04 + rnd() * 0.08})` : `rgba(30,34,42,${0.03 + rnd() * 0.07})`;
        ctx.lineWidth = 0.5 + rnd() * 0.9;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        ctx.stroke();
      }
      // sparse small dings and specks
      for (let i = 0; i < 50; i++) {
        ctx.fillStyle = `rgba(30,32,38,${0.05 + rnd() * 0.09})`;
        ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.6, 1 + rnd() * 1.6);
      }
    },
    { repeat: [2.4, 2.4] },
  ));
}

/** Tiling steel micro-surface: fine scratches and hammer dings for bump maps. */
let cachedSteelBump: THREE.CanvasTexture | null = null;
export function getSteelBump(): THREE.CanvasTexture {
  return (cachedSteelBump ??= makeTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      let seed = 4411;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      for (let i = 0; i < 110; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const r = 0.5 + rnd() * 1.6;
        const g = 118 + Math.floor(rnd() * 24);
        ctx.fillStyle = `rgba(${g},${g},${g},0.22)`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 60; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const a = rnd() * Math.PI;
        const l = 8 + rnd() * 40;
        ctx.strokeStyle = rnd() > 0.5 ? 'rgba(170,170,170,0.16)' : 'rgba(86,86,86,0.16)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        ctx.stroke();
      }
    },
    { repeat: [2, 2], srgb: false },
  ));
}

/** Tiling chainmail rings. */
let cachedCrabMail: THREE.CanvasTexture | null = null;
export function getKnightMail(): THREE.CanvasTexture {
  return (cachedCrabMail ??= makeTex(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#242830';
      ctx.fillRect(0, 0, w, h);
      const step = 16;
      for (let y = -step; y < h + step; y += step) {
        for (let x = -step; x < w + step; x += step) {
          const ox = ((y / step) & 1) === 0 ? 0 : step / 2;
          ctx.strokeStyle = '#8b95a5';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(x + ox, y, 6.4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(15,17,22,0.9)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(x + ox + 1, y + 1.4, 5.2, 0.2, Math.PI * 1.4);
          ctx.stroke();
        }
      }
    },
    { repeat: [9, 7] },
  ));
}
