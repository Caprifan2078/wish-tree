import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

/* ------------------------------------------------------------------ */
/* Materials — polished plate, gilt royal trim, red/gold heraldry      */
/* ------------------------------------------------------------------ */

const PLATE = {
  color: '#7c8390',
  metalness: 0.82,
  roughness: 0.44,
  clearcoat: 0.05,
  clearcoatRoughness: 0.4,
} as const;
const PLATE_BRIGHT = {
  color: '#959daa',
  metalness: 0.86,
  roughness: 0.36,
  clearcoat: 0.07,
  clearcoatRoughness: 0.34,
} as const;
const PLATE_DARK = { color: '#444b56', metalness: 0.78, roughness: 0.52 } as const;
const RED_PLATE = {
  color: '#8c181d',
  metalness: 0.36,
  roughness: 0.52,
  clearcoat: 0.06,
  clearcoatRoughness: 0.5,
} as const;
const MAIL = { color: '#59616e', metalness: 0.55, roughness: 0.68 } as const;
const GOLD = {
  color: '#c49633',
  metalness: 0.9,
  roughness: 0.33,
  emissive: '#35240a',
  emissiveIntensity: 0.12,
  clearcoat: 0.15,
  clearcoatRoughness: 0.3,
} as const;
const GOLD_DEEP = { color: '#8e661f', metalness: 0.88, roughness: 0.42 } as const;
const BRASS = { color: '#987a3c', metalness: 0.84, roughness: 0.42 } as const;
const BRONZE = { color: '#5e421d', metalness: 0.72, roughness: 0.46 } as const;
const LEATHER = { color: '#33200f', roughness: 0.86, metalness: 0.02 } as const;
const LEATHER_RED = { color: '#6a171b', roughness: 0.74, metalness: 0.02 } as const;
const ARMING_RED = { color: '#641418', roughness: 0.9, metalness: 0.02 } as const;
const CLOTH_RED = { color: '#6e151a', roughness: 0.92, metalness: 0.02 } as const;
const PLUME_RED = { color: '#a51e26', roughness: 0.68, metalness: 0.02 } as const;
const RUBY = { color: '#a5121d', roughness: 0.16, metalness: 0.2, clearcoat: 0.7, emissive: '#4a0508', emissiveIntensity: 0.5 } as const;

/* ------------------------------------------------------------------ */
/* Procedural textures                                                 */
/* ------------------------------------------------------------------ */

function makeTex(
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
  gold.addColorStop(0, '#a17c2c');
  gold.addColorStop(0.3, '#8d6a22');
  gold.addColorStop(0.62, '#ab8532');
  gold.addColorStop(1, '#7a5a1b');
  ctx.fillStyle = gold;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1200; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,224,150,0.06)' : 'rgba(56,34,6,0.08)';
    ctx.fillRect(x, y, 4 + rnd() * 7, 1 + rnd() * 2);
  }
  // light wear where the crimson ground starts to show through the gilt
  for (let i = 0; i < 32; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const rx = 2 + rnd() * 9;
    const ry = 2 + rnd() * 6;
    ctx.fillStyle = `rgba(112,24,28,${0.1 + rnd() * 0.24})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(48,30,8,0.62)';
  ctx.lineWidth = 5;
  for (const a of [ang, -ang]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.strokeRect(-w * 2, -band / 2, w * 4, band);
    ctx.restore();
  }
  ctx.restore();
  // grime and scuffs over the whole cloth
  for (let i = 0; i < 46; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 10 + rnd() * 46;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rnd() < 0.6 ? `rgba(28,10,10,${0.08 + rnd() * 0.16})` : `rgba(50,32,20,${0.08 + rnd() * 0.14})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 90; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const a = rnd() * Math.PI;
    const l = 8 + rnd() * 42;
    ctx.strokeStyle = rnd() < 0.5 ? `rgba(250,235,205,${0.05 + rnd() * 0.12})` : `rgba(22,8,8,${0.1 + rnd() * 0.2})`;
    ctx.lineWidth = 0.6 + rnd() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
}

function getTabardTexture(): THREE.CanvasTexture {
  return (cachedTabard ??= makeTex(512, 704, (ctx, w, h) => {
    const ground = ctx.createLinearGradient(0, 0, 0, h);
    ground.addColorStop(0, '#520d12');
    ground.addColorStop(0.22, '#6d141a');
    ground.addColorStop(0.72, '#691319');
    ground.addColorStop(1, '#3f0a0e');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, w, h);
    // side fold shading
    const sideG = ctx.createLinearGradient(0, 0, w, 0);
    sideG.addColorStop(0, 'rgba(10,2,3,0.45)');
    sideG.addColorStop(0.16, 'rgba(10,2,3,0)');
    sideG.addColorStop(0.84, 'rgba(10,2,3,0)');
    sideG.addColorStop(1, 'rgba(10,2,3,0.45)');
    ctx.fillStyle = sideG;
    ctx.fillRect(0, 0, w, h);
    saltireCloth(ctx, w, h, 350, 0.62, 122, 7331);
    // gilt edge trim down both sides of the tabard
    for (const [x0, dir] of [[6, 1], [w - 6, -1]] as Array<[number, number]>) {
      ctx.fillStyle = 'rgba(30,18,6,0.85)';
      ctx.fillRect(Math.min(x0, x0 + dir * 26), 0, 26, h);
      ctx.fillStyle = '#8f6b24';
      ctx.fillRect(Math.min(x0 + dir * 4, x0 + dir * 20), 0, 16, h);
      ctx.fillStyle = 'rgba(214,170,86,0.35)';
      ctx.fillRect(Math.min(x0 + dir * 8, x0 + dir * 11), 0, 3, h);
    }
    // V-neck braid and gilt clasp
    ctx.lineCap = 'round';
    for (const [x0, x1] of [[118, 256], [394, 256]] as Array<[number, number]>) {
      ctx.strokeStyle = '#2c1b06';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(x0, -4);
      ctx.lineTo(x1, 96);
      ctx.stroke();
      ctx.strokeStyle = '#a17c2c';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(x0, -4);
      ctx.lineTo(x1, 96);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,150,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0 - 2, -2);
      ctx.lineTo(x1 - 2, 94);
      ctx.stroke();
    }
    ctx.fillStyle = '#2a1a06';
    ctx.beginPath();
    ctx.arc(256, 98, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a17c2c';
    ctx.beginPath();
    ctx.arc(256, 98, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6d5018';
    ctx.beginPath();
    ctx.arc(256, 98, 5, 0, Math.PI * 2);
    ctx.fill();
    const hem = ctx.createLinearGradient(0, h - 90, 0, h);
    hem.addColorStop(0, 'rgba(12,4,5,0)');
    hem.addColorStop(1, 'rgba(12,4,5,0.6)');
    ctx.fillStyle = hem;
    ctx.fillRect(0, h - 90, w, 90);
  }));
}

function getTassetTexture(): THREE.CanvasTexture {
  return (cachedTasset ??= makeTex(384, 512, (ctx, w, h) => {
    const ground = ctx.createLinearGradient(0, 0, 0, h);
    ground.addColorStop(0, '#560e13');
    ground.addColorStop(0.25, '#70151b');
    ground.addColorStop(0.78, '#691319');
    ground.addColorStop(1, '#3d0a0e');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, w, h);
    saltireCloth(ctx, w, h, 250, 0.7, 78, 1887);
    ctx.strokeStyle = 'rgba(24,8,6,0.85)';
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = 'rgba(150,116,42,0.85)';
    ctx.lineWidth = 5;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    const hem = ctx.createLinearGradient(0, h - 110, 0, h);
    hem.addColorStop(0, 'rgba(10,4,4,0)');
    hem.addColorStop(1, 'rgba(10,4,4,0.62)');
    ctx.fillStyle = hem;
    ctx.fillRect(0, h - 110, w, 110);
  }));
}

function getBackTabardTexture(): THREE.CanvasTexture {
  return (cachedBackTabard ??= makeTex(512, 512, (ctx, w, h) => {
    const ground = ctx.createLinearGradient(0, 0, 0, h);
    ground.addColorStop(0, '#4d0c11');
    ground.addColorStop(0.22, '#661319');
    ground.addColorStop(0.75, '#611218');
    ground.addColorStop(1, '#3a090d');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, w, h);
    const sideG = ctx.createLinearGradient(0, 0, w, 0);
    sideG.addColorStop(0, 'rgba(10,2,3,0.5)');
    sideG.addColorStop(0.18, 'rgba(10,2,3,0)');
    sideG.addColorStop(0.82, 'rgba(10,2,3,0)');
    sideG.addColorStop(1, 'rgba(10,2,3,0.5)');
    ctx.fillStyle = sideG;
    ctx.fillRect(0, 0, w, h);
    saltireCloth(ctx, w, h, 262, 0.62, 96, 4417);
    const hem = ctx.createLinearGradient(0, h - 70, 0, h);
    hem.addColorStop(0, 'rgba(10,4,4,0)');
    hem.addColorStop(1, 'rgba(10,4,4,0.65)');
    ctx.fillStyle = hem;
    ctx.fillRect(0, h - 70, w, 70);
  }));
}

/** Tiling grime, rust and scratches for the plate steel albedo. */
let cachedSteelWear: THREE.CanvasTexture | null = null;
function getSteelWear(): THREE.CanvasTexture {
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
function getSteelBump(): THREE.CanvasTexture {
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
function getKnightMail(): THREE.CanvasTexture {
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

/* ------------------------------------------------------------------ */
/* Small geometry helpers                                              */
/* ------------------------------------------------------------------ */

type V3 = [number, number, number];

/** Midpoint, rotation and length of a Y-axis cylinder stretched from a to b. */
function seg(a: V3, b: V3) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(quat);
  return {
    pos: [mid.x, mid.y, mid.z] as V3,
    rot: [e.x, e.y, e.z] as V3,
    len,
  };
}

function latheGeo(points: Array<[number, number]>, segments = 40, phiStart = 0, phiLength = Math.PI * 2) {
  return new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
    phiStart,
    phiLength,
  );
}

/* ------------------------------------------------------------------ */
/* Red ostrich-feather plume                                           */
/* ------------------------------------------------------------------ */

let cachedFeatherTex: THREE.CanvasTexture | null = null;
function getFeatherTexture(): THREE.CanvasTexture {
  return (cachedFeatherTex ??= makeTex(128, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0, '#670e13');
    g.addColorStop(0.16, '#9e1b19');
    g.addColorStop(0.5, '#bd2b22');
    g.addColorStop(0.84, '#a81c1a');
    g.addColorStop(1, '#680f14');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    let seed = 5521;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 560; i++) {
      const y = h - rnd() * h;
      const side = i % 2 === 0 ? 1 : -1;
      const x0 = w / 2 + side * rnd() * w * 0.2;
      const l = w * (0.18 + rnd() * 0.32);
      ctx.strokeStyle = rnd() < 0.46 ? `rgba(48,6,8,${0.2 + rnd() * 0.32})` : `rgba(255,130,92,${0.06 + rnd() * 0.14})`;
      ctx.lineWidth = 0.8 + rnd() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + side * l, y - l * 0.6);
      ctx.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const y = h * (0.1 + rnd() * 0.8);
      const side = rnd() < 0.5 ? 1 : -1;
      ctx.strokeStyle = 'rgba(44,6,8,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(w / 2, y);
      ctx.lineTo(w / 2 + side * w * 0.48, y - w * 0.24);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h);
    ctx.lineTo(w * 0.492, h * 0.2);
    ctx.lineTo(w * 0.5, 0);
    ctx.lineTo(w * 0.508, h * 0.2);
    ctx.lineTo(w * 0.54, h);
    ctx.closePath();
    ctx.fillStyle = '#a8765c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56,16,12,0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }));
}

/** One feather, unit length: pointed vane, pale quill, bent back slightly. */
function makeFeatherGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.02);
  s.bezierCurveTo(-0.008, 0.16, -0.036, 0.4, -0.042, 0.58);
  s.bezierCurveTo(-0.046, 0.78, -0.026, 0.94, 0, 1);
  s.bezierCurveTo(0.028, 0.94, 0.048, 0.78, 0.044, 0.58);
  s.bezierCurveTo(0.038, 0.4, 0.012, 0.16, 0, 0.02);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 14,
  });
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) - 0.1 * y * y);
    pos.setY(i, y - 0.02);
    uv.setXY(i, x / 0.1 + 0.5, y);
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------------ */
/* Royal heavy quarterstaff (шестопер) — gilt shaft, six-flange head   */
/* ------------------------------------------------------------------ */

function makeFlangeGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0.0, 0.0);
  s.quadraticCurveTo(0.034, 0.024, 0.058, 0.066);
  s.quadraticCurveTo(0.078, 0.118, 0.062, 0.178);
  s.quadraticCurveTo(0.04, 0.246, 0.0, 0.3);
  s.quadraticCurveTo(-0.014, 0.24, -0.016, 0.16);
  s.quadraticCurveTo(-0.02, 0.07, 0.0, 0.0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 12,
  });
  g.translate(0, 0, -0.008);
  return g;
}

function RoyalStaff({ position, bump }: { position: V3; bump: THREE.Texture }) {
  const geos = useMemo(() => ({ flange: makeFlangeGeometry() }), []);
  useEffect(() => () => geos.flange.dispose(), [geos]);

  const cordWraps = useMemo(() => [-0.15, -0.112, -0.075, -0.038, 0.0, 0.038, 0.075, 0.112, 0.15], []);
  const collars = useMemo(() => [0.17, 0.5, 0.82, 0.915, 1.325, 1.56, 1.72], []);

  return (
    <group position={position} rotation-z={0.012}>
      {/* butt ferrule */}
      <mesh position={[0, 0.06, 0]}>
        <coneGeometry args={[0.036, 0.12, 16]} />
        <meshPhysicalMaterial {...GOLD_DEEP} />
      </mesh>
      {/* gilt shaft */}
      <mesh position={[0, 0.975, 0]} castShadow>
        <cylinderGeometry args={[0.023, 0.028, 1.75, 20]} />
        <meshPhysicalMaterial {...GOLD} bumpMap={bump} bumpScale={0.08} roughness={0.32} />
      </mesh>
      {collars.map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.028, 0.006, 8, 20]} />
          <meshPhysicalMaterial {...GOLD_DEEP} />
        </mesh>
      ))}
      {/* cord-wrapped leather grip where the gauntlet closes on the shaft */}
      <mesh position={[0, 1.12, 0]}>
        <cylinderGeometry args={[0.031, 0.031, 0.36, 18]} />
        <meshStandardMaterial {...LEATHER} />
      </mesh>
      {cordWraps.map((dy) => (
        <mesh key={dy} position={[0, 1.12 + dy, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.033, 0.0034, 8, 20]} />
          <meshStandardMaterial color="#24140c" roughness={0.85} />
        </mesh>
      ))}
      {/* gilt eagle-head finial above the grip */}
      <mesh position={[0, 1.845, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.044, 0.013, 10, 24]} />
        <meshPhysicalMaterial {...GOLD_DEEP} />
      </mesh>
      <mesh position={[0, 1.9, 0.008]} scale={[0.044, 0.088, 0.05]} castShadow>
        <sphereGeometry args={[1, 18, 14]} />
        <meshPhysicalMaterial {...GOLD} bumpMap={bump} bumpScale={0.1} />
      </mesh>
      <mesh position={[0, 1.985, 0.034]} scale={[0.036, 0.05, 0.058]} castShadow>
        <sphereGeometry args={[1, 18, 14]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      {/* hooked beak */}
      <mesh position={[0, 1.972, 0.092]} rotation-x={2.25}>
        <coneGeometry args={[0.022, 0.072, 12]} />
        <meshPhysicalMaterial {...GOLD_DEEP} />
      </mesh>
      {/* swept-back wings fanning up along the upper shaft */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.052, 1.895, -0.008]} rotation-z={s * -0.5}>
          <mesh scale={[0.017, 0.12, 0.048]} castShadow>
            <sphereGeometry args={[1, 14, 12]} />
            <meshPhysicalMaterial {...GOLD} bumpMap={bump} bumpScale={0.15} />
          </mesh>
          {[0.05, 0.0, -0.05].map((dy, i) => (
            <mesh key={i} position={[s * 0.012, dy, 0.01]} scale={[0.012, 0.024, 0.044]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshPhysicalMaterial {...GOLD_DEEP} />
            </mesh>
          ))}
        </group>
      ))}
      {/* six-petal flanged head at the tip — dark closed bud like the armory skin */}
      <mesh position={[0, 2.125, 0]} scale={[0.036, 0.07, 0.036]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[0, 2.05, 0]} rotation-y={a} scale={[0.84, 0.62, 0.84]} castShadow>
            <primitive object={geos.flange} attach="geometry" />
            <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} bumpMap={bump} bumpScale={0.1} />
          </mesh>
        );
      })}
      <mesh position={[0, 2.252, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.03, 0.008, 8, 20]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 2.315, 0]}>
        <coneGeometry args={[0.026, 0.09, 10]} />
        <meshPhysicalMaterial {...GOLD_DEEP} />
      </mesh>
      <mesh position={[0, 2.375, 0]}>
        <sphereGeometry args={[0.017, 12, 10]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Crab pet (optimised Realistic Crab GLB by Pigcraft, CC BY)          */
/* ------------------------------------------------------------------ */

const CRAB_POS: V3 = [-0.88, 0, 1.08];
/** Model faces local +Z; yaw turns the crab to face the home camera (group yaw -0.42). */
const CRAB_YAW = 0.13;
const CRAB_SCALE = 0.62;
const CRAB_LIFT = 0.39 * CRAB_SCALE;
/** Point on the crab's collar (back D-ring) where the leash ends, in knight-local space. */
const LEASH_END: V3 = [
  CRAB_POS[0] + 0.01 * Math.cos(CRAB_YAW) - 0.185 * Math.sin(CRAB_YAW),
  CRAB_LIFT + 0.1,
  CRAB_POS[2] - 0.01 * Math.sin(CRAB_YAW) - 0.185 * Math.cos(CRAB_YAW),
];

function CrabPet() {
  const { scene } = useGLTF('/crab/crab.glb');
  const inner = useRef<THREE.Group>(null);

  useMemo(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat && 'envMapIntensity' in mat) mat.envMapIntensity = 1.1;
      }
    });
  }, [scene]);

  useFrame(({ clock }) => {
    if (!inner.current) return;
    const t = clock.elapsedTime;
    inner.current.rotation.y = CRAB_YAW + Math.sin(t * 0.9) * 0.035;
    inner.current.position.y = CRAB_LIFT + Math.abs(Math.sin(t * 1.7)) * 0.012;
  });

  return (
    <group position={CRAB_POS}>
      <group ref={inner} position={[0, CRAB_LIFT, 0]} rotation-y={CRAB_YAW}>
        <primitive object={scene} scale={CRAB_SCALE} />
        {/* red leather collar with gilt buckle and tag */}
        <mesh rotation-x={Math.PI / 2} scale={[1.15, 1.35, 1]} position={[0, 0.07, 0.0]}>
          <torusGeometry args={[0.14, 0.013, 10, 36]} />
          <meshStandardMaterial {...LEATHER_RED} />
        </mesh>
        <mesh position={[0.02, 0.08, 0.2]} rotation-y={0.2}>
          <boxGeometry args={[0.045, 0.04, 0.018]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        {/* D-ring on the back of the collar where the leash clips */}
        <mesh position={[0.01, 0.1, -0.185]} rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.024, 0.007, 8, 18]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        {/* round gold pet tag */}
        <mesh position={[0.085, 0.015, 0.212]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.024, 0.024, 0.009, 14]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Full plate knight                                                    */
/* ------------------------------------------------------------------ */

function lerp3(a: V3, b: V3, t: number): V3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function Arm({
  side,
  shoulder,
  elbow,
  wrist,
  hand,
  holdsStaff,
  bump,
}: {
  side: 1 | -1;
  shoulder: V3;
  elbow: V3;
  wrist: V3;
  hand: V3;
  holdsStaff: boolean;
  bump: THREE.Texture;
}) {
  const sleeve = seg(shoulder, lerp3(shoulder, elbow, 0.56));
  const rere = seg(lerp3(shoulder, elbow, 0.5), elbow);
  const fore = seg(elbow, wrist);
  const cuff = seg(
    [
      wrist[0] - (hand[0] - elbow[0]) * 0.16,
      wrist[1] - (hand[1] - elbow[1]) * 0.16,
      wrist[2] - (hand[2] - elbow[2]) * 0.16,
    ],
    hand,
  );
  const wingOffset: V3 = [side * 0.075, 0.02, -0.045];
  return (
    <group>
      {/* red arming sleeve showing under the pauldron */}
      <mesh position={sleeve.pos} rotation={sleeve.rot} castShadow>
        <cylinderGeometry args={[0.072, 0.08, sleeve.len + 0.02, 16]} />
        <meshStandardMaterial {...ARMING_RED} />
      </mesh>
      {/* rerebrace */}
      <mesh position={rere.pos} rotation={rere.rot} castShadow>
        <cylinderGeometry args={[0.068, 0.084, rere.len + 0.05, 18]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.22} />
      </mesh>
      {/* couter (elbow cop) with fan wing */}
      <mesh position={elbow} scale={[0.95, 0.95, 0.95]}>
        <sphereGeometry args={[0.084, 20, 16]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.16} />
      </mesh>
      <mesh position={[elbow[0] + wingOffset[0], elbow[1] + wingOffset[1], elbow[2] + wingOffset[2]]} scale={[0.36, 1.0, 0.8]}>
        <sphereGeometry args={[0.068, 18, 14]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
      </mesh>
      <mesh position={[elbow[0] + wingOffset[0] * 1.3, elbow[1] + wingOffset[1], elbow[2] + wingOffset[2] * 1.24]}>
        <sphereGeometry args={[0.011, 10, 8]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
      </mesh>
      {/* vambrace */}
      <mesh position={fore.pos} rotation={fore.rot} castShadow>
        <cylinderGeometry args={[0.058, 0.069, fore.len + 0.02, 18]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.2} />
      </mesh>
      {/* flared gauntlet cuff */}
      <mesh position={cuff.pos} rotation={cuff.rot}>
        <cylinderGeometry args={[0.092, 0.066, cuff.len, 18]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} bumpMap={bump} bumpScale={0.15} />
      </mesh>
      {/* back of hand */}
      <mesh position={[hand[0], hand[1] + 0.022, hand[2] - 0.012]} scale={[1.05, 0.8, 1.1]}>
        <sphereGeometry args={[0.06, 18, 14]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
      </mesh>
      {holdsStaff ? (
        <>
          {/* fingers curled around the front of the vertical shaft */}
          {[-0.05, -0.018, 0.014, 0.046].map((dy, i) => (
            <group key={i} position={[hand[0], hand[1] + dy, hand[2]]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh rotation-z={-Math.PI * 0.1}>
                <torusGeometry args={[0.044, 0.0145, 8, 18, Math.PI * 1.2]} />
                <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
              </mesh>
            </group>
          ))}
          {/* thumb wrapping from the front */}
          <mesh position={[hand[0] - 0.045, hand[1] + 0.055, hand[2] + 0.035]} rotation={[0.5, 0.4, 0.7]}>
            <capsuleGeometry args={[0.021, 0.05, 4, 10]} />
            <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
          </mesh>
        </>
      ) : (
        <>
          {/* closed fist holding the leash */}
          {[-0.048, -0.016, 0.016, 0.048].map((dy, i) => (
            <mesh key={i} position={[hand[0] - 0.012, hand[1] - 0.04 + dy * 0.55, hand[2] + 0.038]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.017, 0.052, 4, 10]} />
              <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
            </mesh>
          ))}
          <mesh position={[hand[0] + 0.03, hand[1] + 0.03, hand[2] + 0.02]} rotation={[0.9, 0, 0.5]}>
            <capsuleGeometry args={[0.021, 0.05, 4, 10]} />
            <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
          </mesh>
        </>
      )}
    </group>
  );
}

function Pauldron({ side }: { side: 1 | -1 }) {
  return (
    <group position={[side * 0.328, 1.452, 0]} rotation-z={side * -0.09}>
      {/* main dome */}
      <mesh scale={[1, 0.88, 1.02]} castShadow>
        <sphereGeometry args={[0.146, 28, 20]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={getSteelBump()} bumpScale={0.14} />
      </mesh>
      {/* raised shoulder crest */}
      <mesh position={[-side * 0.026, 0.072, 0]} scale={[1.05, 0.5, 1.0]}>
        <sphereGeometry args={[0.102, 22, 16]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} bumpMap={getSteelBump()} bumpScale={0.12} />
      </mesh>
      {/* upper lame */}
      <mesh position={[side * 0.03, -0.068, 0]} scale={[0.98, 0.44, 1.04]}>
        <sphereGeometry args={[0.132, 24, 16]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={getSteelBump()} bumpScale={0.14} />
      </mesh>
      {/* lower lame */}
      <mesh position={[side * 0.05, -0.12, 0]} scale={[0.92, 0.38, 0.98]}>
        <sphereGeometry args={[0.122, 24, 16]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} bumpMap={getSteelBump()} bumpScale={0.14} />
      </mesh>
      {/* rolled steel rim instead of gilt trim */}
      <mesh position={[side * 0.036, -0.1, 0]} rotation-x={Math.PI / 2} scale={[1, 1.05, 1]}>
        <torusGeometry args={[0.126, 0.0075, 10, 36]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
      </mesh>
      {/* haute-piece guarding the neck */}
      <mesh position={[-side * 0.1, 0.064, 0]} rotation-z={side * 0.3}>
        <boxGeometry args={[0.022, 0.1, 0.15]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} bumpMap={getSteelBump()} bumpScale={0.12} />
      </mesh>
      {/* brass rivet at the shoulder crest */}
      <mesh position={[-side * 0.02, 0.132, 0]}>
        <sphereGeometry args={[0.011, 12, 10]} />
        <meshPhysicalMaterial {...BRASS} />
      </mesh>
    </group>
  );
}

function Leg({ side, bump }: { side: 1 | -1; bump: THREE.Texture }) {
  const fz = side > 0 ? 0.05 : -0.045;
  const hip: V3 = [side * 0.135, 0.97, 0];
  const knee: V3 = [side * 0.155, 0.545, fz * 0.45];
  const ankle: V3 = [side * 0.16, 0.115, fz];
  const cuisse = seg([hip[0], hip[1], hip[2]], [knee[0], knee[1] + 0.065, knee[2]]);
  const greave = seg([knee[0], knee[1] - 0.055, knee[2]], [ankle[0], ankle[1] + 0.02, ankle[2]]);
  const zAt = (y: number) => ankle[2] + ((knee[2] - ankle[2]) * (y - ankle[1])) / (knee[1] - ankle[1]);
  const redZ = zAt(0.385) + 0.003;
  const shinY = 0.215;
  const shinZ = zAt(shinY) + 0.061;
  return (
    <group>
      {/* cuisse */}
      <mesh position={cuisse.pos} rotation={cuisse.rot} castShadow>
        <cylinderGeometry args={[0.074, 0.104, cuisse.len + 0.05, 22]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.12} />
      </mesh>
      {/* knee cop (poleyn) with side wing and lames */}
      <group position={knee}>
        <mesh scale={[1, 0.98, 1.02]}>
          <sphereGeometry args={[0.086, 22, 18]} />
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.12} />
        </mesh>
        <mesh position={[0, 0.062, 0]} scale={[0.96, 0.5, 0.96]}>
          <sphereGeometry args={[0.084, 20, 14]} />
          <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
        </mesh>
        <mesh position={[0, -0.066, 0]} scale={[0.92, 0.46, 0.94]}>
          <sphereGeometry args={[0.08, 20, 14]} />
          <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
        </mesh>
        <mesh position={[side * 0.066, 0.0, -0.012]} scale={[0.3, 1.0, 0.92]}>
          <sphereGeometry args={[0.074, 18, 14]} />
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
        </mesh>
        <mesh position={[side * 0.09, 0.0, -0.012]}>
          <sphereGeometry args={[0.01, 12, 10]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
        <mesh position={[0, 0.012, 0.082]}>
          <sphereGeometry args={[0.0075, 10, 8]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
      </group>
      {/* greave */}
      <mesh position={greave.pos} rotation={greave.rot} castShadow>
        <cylinderGeometry args={[0.084, 0.056, greave.len + 0.02, 22]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.12} />
      </mesh>
      {/* red painted upper greave with raised dark bands */}
      <mesh position={[knee[0], 0.385, redZ]} castShadow>
        <cylinderGeometry args={[0.092, 0.082, 0.185, 22]} />
        <meshPhysicalMaterial {...RED_PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.12} />
      </mesh>
      {[
        [0.445, 0.092],
        [0.385, 0.089],
        [0.325, 0.086],
      ].map(([y, r]) => (
        <mesh key={y} position={[knee[0], y, zAt(y) + 0.003]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[r, 0.0055, 8, 26]} />
          <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
        </mesh>
      ))}
      {/* subtle shin ridge on the lower steel greave */}
      <mesh position={[knee[0], shinY, shinZ]} rotation-x={-0.06}>
        <boxGeometry args={[0.013, 0.12, 0.012]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
      </mesh>
      {/* ankle cuff */}
      <mesh position={[ankle[0], 0.135, ankle[2]]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.06, 0.01, 10, 24]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
      </mesh>
      {/* sabaton */}
      <group position={[ankle[0], 0, ankle[2]]} rotation-y={side * 0.12}>
        {/* ankle ball under the greave */}
        <mesh position={[0, 0.095, 0]}>
          <sphereGeometry args={[0.052, 16, 12]} />
          <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
        </mesh>
        {/* thin dark sole under the whole foot */}
        <mesh position={[0, 0.01, 0.048]}>
          <boxGeometry args={[0.086, 0.016, 0.262]} />
          <meshStandardMaterial color="#1c1611" roughness={0.72} metalness={0.15} />
        </mesh>
        {/* heel */}
        <mesh position={[0, 0.07, -0.058]} scale={[1, 0.82, 1.0]}>
          <sphereGeometry args={[0.058, 18, 12]} />
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
        </mesh>
        {/* instep */}
        <mesh position={[0, 0.085, 0.02]} scale={[0.98, 0.62, 1.35]}>
          <sphereGeometry args={[0.06, 20, 12]} />
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
        </mesh>
        {/* pointed toe cap */}
        <mesh position={[0, 0.055, 0.115]} scale={[0.9, 0.5, 1.6]}>
          <sphereGeometry args={[0.056, 20, 12]} />
          <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
        </mesh>
        <mesh position={[0, 0.046, 0.195]} scale={[0.5, 0.4, 0.85]}>
          <sphereGeometry args={[0.03, 14, 10]} />
          <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
        </mesh>
        {/* articulated lames across the instep */}
        {[
          [0.055, 0.105],
          [0.09, 0.094],
        ].map(([z, y]) => (
          <mesh key={z} position={[0, y, z]} rotation-x={-0.28}>
            <boxGeometry args={[0.1, 0.012, 0.018]} />
            <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
          </mesh>
        ))}
        {/* red leather strap with a small brass buckle across the instep */}
        <mesh position={[0, 0.116, 0.066]} rotation-x={-0.3}>
          <boxGeometry args={[0.104, 0.018, 0.028]} />
          <meshStandardMaterial {...LEATHER_RED} />
        </mesh>
        <mesh position={[0.052, 0.122, 0.066]} rotation-x={-0.3}>
          <boxGeometry args={[0.016, 0.02, 0.014]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
      </group>
    </group>
  );
}

function Head({ bump, featherGeo }: { bump: THREE.Texture; featherGeo: THREE.ExtrudeGeometry }) {
  const skull = useMemo(
    () =>
      latheGeo(
        [
          [0.075, 1.6],
          [0.114, 1.635],
          [0.131, 1.69],
          [0.139, 1.75],
          [0.137, 1.805],
          [0.126, 1.86],
          [0.104, 1.905],
          [0.072, 1.932],
          [0.032, 1.946],
          [0.0, 1.95],
        ],
        36,
      ),
    [],
  );
  useEffect(() => () => skull.dispose(), [skull]);

  const R = 0.146;
  const breaths = useMemo(() => {
    const out: Array<[number, number, number]> = [];
    for (const side of [1, -1]) {
      for (const dphi of [0.5, 0.68]) {
        for (let r = 0; r < 4; r++) {
          const phi = Math.PI / 2 - side * dphi;
          const theta = 1.66 + r * 0.085;
          out.push([-R * Math.cos(phi) * Math.sin(theta), 1.765 + R * Math.cos(theta), R * Math.sin(phi) * Math.sin(theta) * 1.07]);
        }
      }
    }
    return out;
  }, []);

  const featherTex = getFeatherTexture();
  const plumeRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (plumeRef.current) plumeRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.5 + 0.6) * 0.035;
  });

  return (
    <group>
      {/* mailed neck */}
      <mesh position={[0, 1.585, 0]}>
        <cylinderGeometry args={[0.09, 0.1, 0.16, 20]} />
        <meshStandardMaterial {...MAIL} />
      </mesh>
      {/* bevor */}
      <mesh position={[0, 1.655, 0.008]} scale={[1, 1, 1.06]}>
        <cylinderGeometry args={[0.108, 0.132, 0.115, 24]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.22} />
      </mesh>
      {/* skull */}
      <mesh geometry={skull} scale={[1, 1, 1.06]} castShadow>
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.25} />
      </mesh>
      {/* visor shell */}
      <mesh position={[0, 1.765, 0]} scale={[1, 1, 1.07]} castShadow>
        <sphereGeometry args={[0.143, 40, 20, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.3, 1.05]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.2} />
      </mesh>
      {/* pointed prow of the visor */}
      <mesh position={[0, 1.752, 0.108]} scale={[0.56, 0.92, 0.6]} castShadow>
        <sphereGeometry args={[0.096, 26, 18]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.12} />
      </mesh>
      {/* eye slit */}
      <mesh position={[0, 1.77, 0]} scale={[1, 1, 1.07]}>
        <sphereGeometry args={[0.148, 36, 6, Math.PI / 2 - 0.9, 1.8, Math.PI / 2 - 0.07, 0.14]} />
        <meshStandardMaterial color="#06070a" roughness={0.92} />
      </mesh>
      {/* breathing holes on both cheeks */}
      {breaths.map((p, i) => (
        <mesh key={i} position={p} scale={[1, 1, 0.5]}>
          <sphereGeometry args={[0.0085, 8, 6]} />
          <meshStandardMaterial color="#0a0b0e" roughness={0.9} />
        </mesh>
      ))}
      {/* visor pivot rivets */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * 0.142, 1.772, 0.03]}>
          <sphereGeometry args={[0.011, 12, 10]} />
          <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
        </mesh>
      ))}
      {/* steel comb ridge over the crown */}
      <mesh position={[0, 1.928, -0.032]} scale={[0.16, 0.44, 1.08]} rotation-x={-0.16}>
        <sphereGeometry args={[0.1, 22, 14]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
      </mesh>
      {/* keel of the pointed visor */}
      <mesh position={[0, 1.732, 0.152]} rotation-x={-0.1}>
        <boxGeometry args={[0.013, 0.12, 0.02]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
      </mesh>
      {/* plume socket */}
      <mesh position={[0, 1.946, -0.035]}>
        <cylinderGeometry args={[0.03, 0.042, 0.044, 16]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
      </mesh>
      {/* red feather fan */}
      <group position={[0, 1.962, -0.035]} ref={plumeRef}>
        {[
          { x: 0, z: -0.005, rz: 0.02, rx: -0.24, len: 0.57, wsc: 0.94 },
          { x: -0.01, z: -0.012, rz: 0.25, rx: -0.26, len: 0.54, wsc: 0.9 },
          { x: 0.01, z: -0.012, rz: -0.25, rx: -0.26, len: 0.54, wsc: 0.9 },
          { x: -0.02, z: -0.026, rz: 0.5, rx: -0.22, len: 0.48, wsc: 0.85 },
          { x: 0.02, z: -0.026, rz: -0.5, rx: -0.22, len: 0.48, wsc: 0.85 },
          { x: -0.028, z: -0.04, rz: 0.76, rx: -0.18, len: 0.41, wsc: 0.79 },
          { x: 0.028, z: -0.04, rz: -0.76, rx: -0.18, len: 0.41, wsc: 0.79 },
          { x: -0.036, z: -0.05, rz: 1.02, rx: -0.14, len: 0.32, wsc: 0.72 },
          { x: 0.036, z: -0.05, rz: -1.02, rx: -0.14, len: 0.32, wsc: 0.72 },
          { x: -0.006, z: -0.058, rz: 0.14, rx: -0.62, len: 0.45, wsc: 0.82 },
          { x: 0.006, z: -0.058, rz: -0.14, rx: -0.62, len: 0.45, wsc: 0.82 },
        ].map((f, i) => (
          <group key={i} position={[f.x, 0, f.z]} rotation={[f.rx, 0, f.rz]}>
            <mesh geometry={featherGeo} scale={[f.wsc, f.len, 0.9]} castShadow>
              <meshStandardMaterial
                map={featherTex}
                color={i % 2 === 0 ? '#ffffff' : '#ffe7df'}
                roughness={0.6}
                metalness={0.02}
                emissive="#3a0909"
                emissiveIntensity={0.28}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Leash({ start }: { start: V3 }) {
  const [sx, sy, sz] = start;
  const geo = useMemo(() => {
    const pts = [
      new THREE.Vector3(sx, sy, sz),
      new THREE.Vector3(sx - 0.02, 0.79, sz + 0.1),
      new THREE.Vector3(-0.45, 0.55, 0.58),
      new THREE.Vector3(-0.56, 0.365, 0.72),
      new THREE.Vector3(-0.72, 0.32, 0.84),
      new THREE.Vector3(...LEASH_END),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 64, 0.0135, 8, false);
  }, [sx, sy, sz]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial color="#6b4523" roughness={0.78} metalness={0.02} />
    </mesh>
  );
}

export default function PetKnight({
  position = [7.2, 0.03, -3.5],
  rotationY = -0.42,
  scale = 1.16,
}: {
  position?: V3;
  rotationY?: number;
  scale?: number;
}) {
  const bump = useMemo(getSteelBump, []);
  const tabard = useMemo(getTabardTexture, []);
  const tasset = useMemo(getTassetTexture, []);
  const backTabard = useMemo(getBackTabardTexture, []);
  const mail = useMemo(getKnightMail, []);
  const featherGeo = useMemo(makeFeatherGeometry, []);

  useEffect(() => () => featherGeo.dispose(), [featherGeo]);

  // gentle idle: breathing chest
  const chest = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (chest.current) chest.current.position.y = Math.sin(t * 1.25) * 0.006;
  });

  /* arm landmarks */
  const shoulderL: V3 = [0.335, 1.43, 0.0];
  const elbowL: V3 = [0.475, 1.17, 0.045];
  const wristL: V3 = [0.458, 1.14, 0.285];
  const handL: V3 = [0.45, 1.14, 0.35];
  const shoulderR: V3 = [-0.335, 1.43, 0.0];
  const elbowR: V3 = [-0.45, 1.16, 0.06];
  const wristR: V3 = [-0.345, 1.03, 0.285];
  const handR: V3 = [-0.33, 1.0, 0.35];

  const geos = useMemo(() => {
    const cuirass = latheGeo(
      [
        [0.205, 0.99],
        [0.222, 1.03],
        [0.238, 1.09],
        [0.25, 1.16],
        [0.262, 1.24],
        [0.27, 1.32],
        [0.272, 1.38],
        [0.262, 1.43],
        [0.238, 1.47],
        [0.2, 1.5],
        [0.155, 1.52],
      ],
      44,
    );
    const plackart = latheGeo(
      [
        [0.213, 0.998],
        [0.228, 1.035],
        [0.243, 1.09],
        [0.252, 1.145],
        [0.256, 1.2],
      ],
      44,
    );
    const tabardFront = latheGeo(
      [
        [0.222, 0.99],
        [0.238, 1.03],
        [0.253, 1.09],
        [0.265, 1.16],
        [0.277, 1.24],
        [0.285, 1.32],
        [0.287, 1.38],
        [0.277, 1.43],
        [0.253, 1.47],
        [0.217, 1.5],
      ],
      36,
      -0.96,
      1.92,
    );
    const tassetPts: Array<[number, number]> = [
      [0.33, 0.62],
      [0.318, 0.7],
      [0.304, 0.8],
      [0.29, 0.9],
      [0.272, 0.975],
      [0.262, 1.0],
    ];
    const tassetL = latheGeo(tassetPts, 10, 0.34, 0.68);
    const tassetR = latheGeo(tassetPts, 10, -1.02, 0.68);
    const backCloth = latheGeo(
      [
        [0.328, 0.6],
        [0.314, 0.7],
        [0.296, 0.82],
        [0.276, 0.94],
        [0.26, 1.0],
        [0.25, 1.03],
      ],
      18,
      Math.PI - 0.78,
      1.56,
    );
    const gorget = latheGeo(
      [
        [0.118, 1.49],
        [0.137, 1.53],
        [0.132, 1.585],
        [0.116, 1.64],
      ],
      30,
    );
    return { cuirass, plackart, tabardFront, tassetL, tassetR, backCloth, gorget };
  }, []);
  useEffect(
    () => () => {
      geos.cuirass.dispose();
      geos.plackart.dispose();
      geos.tabardFront.dispose();
      geos.tassetL.dispose();
      geos.tassetR.dispose();
      geos.backCloth.dispose();
      geos.gorget.dispose();
    },
    [geos],
  );

  const fauldLames = [
    { y: 1.016, rt: 0.226, rb: 0.246, h: 0.062 },
    { y: 0.964, rt: 0.24, rb: 0.262, h: 0.064 },
    { y: 0.91, rt: 0.254, rb: 0.278, h: 0.068 },
  ];
  const rivetAngles = [-0.95, -0.62, -0.3, 0.0, 0.3, 0.62, 0.95];

  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      <Leg side={1} bump={bump} />
      <Leg side={-1} bump={bump} />

      {/* hips: hanging chainmail skirt, red cloth tail, red fauld lames */}
      <mesh position={[0, 0.8, 0]} scale={[1, 1, 0.85]}>
        <cylinderGeometry args={[0.236, 0.3, 0.4, 32, 1, true]} />
        <meshStandardMaterial map={mail} color="#b3a696" roughness={0.62} metalness={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geos.backCloth} scale={[1, 1, 0.86]} castShadow>
        <meshStandardMaterial map={backTabard} side={THREE.DoubleSide} roughness={0.9} metalness={0.02} />
      </mesh>
      {fauldLames.map((l, i) => (
        <group key={i}>
          <mesh position={[0, l.y, 0]} scale={[1, 1, 0.84]} castShadow>
            <cylinderGeometry args={[l.rt, l.rb, l.h, 34, 1, true]} />
            <meshPhysicalMaterial {...RED_PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.24} side={THREE.DoubleSide} />
          </mesh>
          {rivetAngles.map((a) => (
            <mesh key={a} position={[Math.sin(a) * (l.rb + 0.002), l.y - l.h * 0.18, Math.cos(a) * (l.rb + 0.002) * 0.84]}>
              <sphereGeometry args={[0.009, 8, 6]} />
              <meshPhysicalMaterial {...BRASS} />
            </mesh>
          ))}
        </group>
      ))}
      {/* tassets: red panels with the gold saltire hanging over the thighs */}
      <mesh geometry={geos.tassetL} scale={[1, 1, 0.86]} castShadow>
        <meshStandardMaterial map={tasset} side={THREE.DoubleSide} roughness={0.88} metalness={0.02} />
      </mesh>
      <mesh geometry={geos.tassetR} scale={[1, 1, 0.86]} castShadow>
        <meshStandardMaterial map={tasset} side={THREE.DoubleSide} roughness={0.88} metalness={0.02} />
      </mesh>
      {/* broad red leather belt with a plain brass buckle */}
      <mesh position={[0, 1.046, 0]} scale={[1, 1, 0.84]}>
        <cylinderGeometry args={[0.244, 0.247, 0.066, 34]} />
        <meshStandardMaterial {...LEATHER_RED} />
      </mesh>
      {[0.0305, -0.0305].map((dy) => (
        <mesh key={`b${dy}`} position={[0, 1.046 + dy, 0.212]}>
          <boxGeometry args={[0.082, 0.011, 0.014]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
      ))}
      {[0.0355, -0.0355].map((dx) => (
        <mesh key={`s${dx}`} position={[dx, 1.046, 0.212]}>
          <boxGeometry args={[0.011, 0.05, 0.014]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
      ))}
      <mesh position={[0.006, 1.046, 0.219]}>
        <boxGeometry args={[0.044, 0.008, 0.009]} />
        <meshPhysicalMaterial {...BRASS} />
      </mesh>
      <mesh position={[0.085, 1.0, 0.195]} rotation-z={0.16}>
        <boxGeometry args={[0.034, 0.105, 0.012]} />
        <meshStandardMaterial {...LEATHER_RED} />
      </mesh>

      <group ref={chest}>
        {/* cuirass */}
        <mesh geometry={geos.cuirass} scale={[1, 1, 0.74]} castShadow>
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.25} />
        </mesh>
        {/* plackart (overlapping lower plate) */}
        <mesh geometry={geos.plackart} scale={[1, 1, 0.765]} castShadow>
          <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} bumpMap={bump} bumpScale={0.2} />
        </mesh>
        {/* heraldic tabard front over the breastplate */}
        <mesh geometry={geos.tabardFront} scale={[1, 1, 0.755]} castShadow>
          <meshStandardMaterial map={tabard} side={THREE.DoubleSide} roughness={0.88} metalness={0.02} />
        </mesh>
        {/* gorget */}
        <mesh geometry={geos.gorget} castShadow>
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.2} />
        </mesh>
        <mesh position={[0, 1.575, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.13, 0.015, 10, 32]} />
          <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
        </mesh>
        <Pauldron side={1} />
        <Pauldron side={-1} />
        <Arm side={1} shoulder={shoulderL} elbow={elbowL} wrist={wristL} hand={handL} holdsStaff bump={bump} />
        <Arm side={-1} shoulder={shoulderR} elbow={elbowR} wrist={wristR} hand={handR} holdsStaff={false} bump={bump} />
      </group>

      <Head bump={bump} featherGeo={featherGeo} />

      {/* the royal heavy quarterstaff, butt on the cobbles */}
      <RoyalStaff position={[0.45, 0.02, 0.35]} bump={bump} />

      {/* leather loop in the leash hand and the leash itself */}
      <mesh position={[handR[0], handR[1] - 0.005, handR[2] + 0.01]} rotation={[Math.PI / 2, 0.2, 0]}>
        <torusGeometry args={[0.038, 0.012, 8, 20]} />
        <meshStandardMaterial {...LEATHER} />
      </mesh>
      <Leash start={[handR[0], handR[1] - 0.04, handR[2] + 0.03]} />
      <Suspense fallback={null}>
        <CrabPet />
      </Suspense>
    </group>
  );
}
