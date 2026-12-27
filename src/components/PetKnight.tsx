import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

/* ------------------------------------------------------------------ */
/* Materials — polished plate, gilt royal trim, red/gold heraldry      */
/* ------------------------------------------------------------------ */

const PLATE = {
  color: '#c9d2e0',
  metalness: 0.9,
  roughness: 0.24,
  clearcoat: 0.35,
  clearcoatRoughness: 0.2,
} as const;
const PLATE_BRIGHT = {
  color: '#e6ebf3',
  metalness: 0.94,
  roughness: 0.17,
  clearcoat: 0.4,
  clearcoatRoughness: 0.15,
} as const;
const PLATE_DARK = { color: '#5f6a7b', metalness: 0.85, roughness: 0.38 } as const;
const MAIL = { color: '#59616e', metalness: 0.45, roughness: 0.72 } as const;
const GOLD = {
  color: '#e9b74b',
  metalness: 0.93,
  roughness: 0.24,
  emissive: '#5a3a08',
  emissiveIntensity: 0.2,
  clearcoat: 0.35,
  clearcoatRoughness: 0.2,
} as const;
const GOLD_DEEP = { color: '#b17f28', metalness: 0.9, roughness: 0.34 } as const;
const BRONZE = { color: '#6d4c1f', metalness: 0.72, roughness: 0.4 } as const;
const LEATHER = { color: '#3d2313', roughness: 0.84, metalness: 0.02 } as const;
const LEATHER_RED = { color: '#6d1a20', roughness: 0.72, metalness: 0.02 } as const;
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

/** Quartered red-gold chequy tabard with a dark heraldic griffin, wear and weave. */
let cachedTabard: THREE.CanvasTexture | null = null;
function getTabardTexture(): THREE.CanvasTexture {
  return (cachedTabard ??= makeTex(512, 704, (ctx, w, h) => {
    const cell = 64;
    for (let gy = 0; gy < Math.ceil(h / cell); gy++) {
      for (let gx = 0; gx < w / cell; gx++) {
        const red = (gx + gy) % 2 === 0;
        ctx.fillStyle = red ? (gx % 3 === 0 ? '#93202b' : '#a8242f') : gx % 3 === 0 ? '#cf9c38' : '#d9a944';
        ctx.fillRect(gx * cell, gy * cell, cell, cell);
      }
    }
    // damask diamond highlights inside each square
    ctx.strokeStyle = 'rgba(255,236,180,0.16)';
    ctx.lineWidth = 2;
    for (let gy = 0; gy < Math.ceil(h / cell); gy++) {
      for (let gx = 0; gx < w / cell; gx++) {
        const cx = gx * cell + cell / 2;
        const cy = gy * cell + cell / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 16);
        ctx.lineTo(cx + 16, cy);
        ctx.lineTo(cx, cy + 16);
        ctx.lineTo(cx - 16, cy);
        ctx.closePath();
        ctx.stroke();
      }
    }
    // weave / linen texture
    let seed = 90210;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = `rgba(20,10,8,${0.03 + (y % 6 === 0 ? 0.025 : 0)})`;
      ctx.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 3) {
      ctx.fillStyle = `rgba(255,240,210,${0.02 + (x % 9 === 0 ? 0.02 : 0)})`;
      ctx.fillRect(x, 0, 1, h);
    }

    // ---- crowned heraldic griffin rampant, dexter, sable with or beak, tongue and talons ----
    const ink = '#17110d';
    const gold = '#e8b64c';
    const goldSoft = 'rgba(232,182,76,0.55)';
    const paintGold = (lw = 2.4) => {
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = '#2c1c0a';
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const leaf = (bx: number, by: number, a: number, len: number, wd: number, vein: boolean) => {
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const nx = -dy;
      const ny = dx;
      const tx = bx + dx * len;
      const ty = by + dy * len;
      const mx = bx + dx * len * 0.5;
      const my = by + dy * len * 0.5;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(mx + nx * wd * 0.62, my + ny * wd * 0.62, tx, ty);
      ctx.quadraticCurveTo(mx - nx * wd * 0.34, my - ny * wd * 0.34, bx, by);
      ctx.closePath();
      ctx.fillStyle = ink;
      ctx.fill();
      if (vein) {
        ctx.strokeStyle = goldSoft;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(mx + nx * wd * 0.1, my + ny * wd * 0.1, tx, ty);
        ctx.stroke();
      }
    };

    const limb = (pts: Array<[number, number]>, wd: number) => {
      ctx.strokeStyle = ink;
      ctx.lineWidth = wd;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const [px, py] = pts[i - 1];
        const [cx2, cy2] = pts[i];
        ctx.quadraticCurveTo(px, py, (px + cx2) / 2, (py + cy2) / 2);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last[0], last[1]);
      ctx.stroke();
    };

    const talon = (x: number, y: number, a: number, len = 20) => {
      for (const d of [-0.55, 0, 0.55]) {
        const ha = a + d * 0.7;
        const ex = x + Math.cos(ha) * len;
        const ey = y + Math.sin(ha) * len;
        const hx = ex + Math.cos(ha + 0.95) * len * 0.42;
        const hy = ey + Math.sin(ha + 0.95) * len * 0.42;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(ex, ey, hx, hy);
        ctx.quadraticCurveTo(ex - Math.cos(ha) * 5, ey - Math.sin(ha) * 5, x, y);
        ctx.closePath();
        paintGold(1.8);
      }
    };

    // far wing, lifted behind the shoulder
    for (const [bx, by, a, len, wd] of [
      [238, 344, -1.76, 136, 34],
      [240, 344, -1.54, 156, 38],
      [242, 342, -1.31, 172, 40],
      [244, 340, -1.08, 168, 38],
      [246, 338, -0.85, 150, 34],
    ] as Array<[number, number, number, number, number]>) {
      leaf(bx, by, a, len, wd, true);
    }

    // tail with a lion tuft, curling up behind the rump
    ctx.strokeStyle = ink;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(316, 440);
    ctx.bezierCurveTo(376, 470, 430, 426, 408, 366);
    ctx.bezierCurveTo(398, 336, 368, 328, 380, 296);
    ctx.stroke();
    for (const [a, len, wd] of [
      [-0.82, 46, 30],
      [-1.3, 48, 30],
      [-1.78, 42, 28],
    ] as Array<[number, number, number]>) {
      leaf(380, 296, a, len, wd, false);
    }

    // far hind leg, planted
    limb([[318, 462], [344, 512], [360, 552]], 24);
    talon(360, 552, 1.15, 22);
    // far foreleg, raised
    limb([[228, 360], [188, 366], [152, 344]], 22);
    talon(152, 344, -1.9, 20);

    // torso, haunch, neck and head
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(236, 332);
    ctx.bezierCurveTo(204, 354, 202, 398, 216, 434);
    ctx.bezierCurveTo(226, 464, 252, 484, 288, 486);
    ctx.bezierCurveTo(322, 488, 350, 464, 344, 430);
    ctx.bezierCurveTo(340, 398, 326, 366, 312, 338);
    ctx.bezierCurveTo(292, 312, 258, 310, 236, 332);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(290, 438, 48, 56, 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(236, 342);
    ctx.bezierCurveTo(216, 312, 198, 286, 186, 256);
    ctx.lineTo(218, 234);
    ctx.bezierCurveTo(238, 266, 256, 300, 272, 332);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(184, 224, 31, 24, -0.28, 0, Math.PI * 2);
    ctx.fill();

    // crest feathers on the nape
    for (const [a, len, wd] of [
      [-1.35, 34, 18],
      [-0.95, 38, 18],
      [-0.55, 34, 16],
    ] as Array<[number, number, number]>) {
      leaf(196, 210, a, len, wd, false);
    }

    // golden hooked beak, tongue and eye
    ctx.beginPath();
    ctx.moveTo(160, 208);
    ctx.bezierCurveTo(134, 206, 110, 218, 96, 246);
    ctx.bezierCurveTo(112, 240, 124, 246, 130, 260);
    ctx.bezierCurveTo(142, 244, 152, 238, 166, 236);
    ctx.closePath();
    paintGold(2.6);
    ctx.beginPath();
    ctx.moveTo(132, 250);
    ctx.lineTo(110, 268);
    ctx.lineTo(139, 258);
    ctx.closePath();
    paintGold(2.2);
    ctx.beginPath();
    ctx.arc(181, 219, 5.4, 0, Math.PI * 2);
    paintGold(2.2);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(179.5, 219.5, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // golden crown on the brow
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(156, 205);
    ctx.lineTo(152, 183);
    ctx.lineTo(166, 193);
    ctx.lineTo(175, 172);
    ctx.lineTo(188, 193);
    ctx.lineTo(202, 181);
    ctx.lineTo(200, 204);
    ctx.closePath();
    paintGold(2.4);
    for (const [cxr, cyr] of [[152, 182], [175, 171], [202, 180]] as Array<[number, number]>) {
      ctx.beginPath();
      ctx.arc(cxr, cyr, 3.6, 0, Math.PI * 2);
      paintGold(1.8);
    }

    // near hind leg and near foreleg
    limb([[286, 452], [258, 504], [232, 548]], 26);
    talon(232, 548, 2.2, 24);
    limb([[232, 368], [180, 402], [138, 420]], 24);
    talon(138, 420, 2.72, 22);

    // near wing, held high
    for (const [bx, by, a, len, wd] of [
      [262, 352, -1.52, 194, 42],
      [263, 352, -1.28, 210, 48],
      [264, 350, -1.02, 212, 50],
      [264, 348, -0.76, 198, 48],
      [264, 346, -0.5, 178, 44],
      [263, 344, -0.26, 150, 38],
    ] as Array<[number, number, number, number, number]>) {
      leaf(bx, by, a, len, wd, true);
    }

    // feathering on the neck and a muscle line on the haunch
    ctx.strokeStyle = 'rgba(232,182,76,0.34)';
    ctx.lineWidth = 2;
    for (const [sx, sy, ex, ey] of [
      [206, 282, 228, 268],
      [214, 302, 238, 288],
      [224, 322, 248, 308],
    ] as Array<[number, number, number, number]>) {
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + ex) / 2 + 5, (sy + ey) / 2 - 4, ex, ey);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(266, 400);
    ctx.quadraticCurveTo(300, 408, 318, 442);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(224, 372);
    ctx.quadraticCurveTo(244, 396, 246, 428);
    ctx.stroke();

    // subtle dark outline wear so the beast sits in the cloth
    ctx.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 420; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(30,14,10,0.12)' : 'rgba(255,225,160,0.07)';
      ctx.beginPath();
      ctx.ellipse(x, y, 1 + rnd() * 3, 0.6 + rnd() * 1.2, rnd() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // edge shading: darker folds near sides and hem
    ctx.globalCompositeOperation = 'source-over';
    const sideL = ctx.createLinearGradient(0, 0, 48, 0);
    sideL.addColorStop(0, 'rgba(18,8,8,0.5)');
    sideL.addColorStop(1, 'rgba(18,8,8,0)');
    ctx.fillStyle = sideL;
    ctx.fillRect(0, 0, 48, h);
    const sideR = ctx.createLinearGradient(w - 48, 0, w, 0);
    sideR.addColorStop(0, 'rgba(18,8,8,0)');
    sideR.addColorStop(1, 'rgba(18,8,8,0.5)');
    ctx.fillStyle = sideR;
    ctx.fillRect(w - 48, 0, 48, h);
    // gold embroidered hem
    ctx.fillStyle = '#c99733';
    ctx.fillRect(0, h - 26, w, 14);
    ctx.fillStyle = 'rgba(80,48,8,0.55)';
    ctx.fillRect(0, h - 30, w, 4);
    ctx.fillRect(0, h - 12, w, 4);
  }));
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
      for (let i = 0; i < 260; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const r = 0.6 + rnd() * 2.2;
        const g = 96 + Math.floor(rnd() * 70);
        ctx.fillStyle = `rgba(${g},${g},${g},0.35)`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 46; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const a = rnd() * Math.PI;
        const l = 10 + rnd() * 46;
        ctx.strokeStyle = rnd() > 0.5 ? 'rgba(210,210,210,0.28)' : 'rgba(50,50,50,0.28)';
        ctx.lineWidth = 0.8;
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
/* Heraldic griffin wings for the helmet                               */
/* ------------------------------------------------------------------ */

function makeWingGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.02, 0.11, 0.085, 0.245);
  s.quadraticCurveTo(0.082, 0.12, 0.07, 0.07);
  s.quadraticCurveTo(0.12, 0.13, 0.175, 0.15);
  s.quadraticCurveTo(0.125, 0.06, 0.105, 0.02);
  s.quadraticCurveTo(0.16, 0.04, 0.215, 0.03);
  s.quadraticCurveTo(0.12, -0.035, 0.04, -0.02);
  s.quadraticCurveTo(0.02, -0.015, 0, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 12,
  });
  g.translate(0, 0, -0.007);
  return g;
}

/* ------------------------------------------------------------------ */
/* Royal heavy quarterstaff (шестопер) — gilt shaft, six-flange head   */
/* ------------------------------------------------------------------ */

function makeFlangeGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.02, 0);
  s.quadraticCurveTo(0.085, 0.055, 0.082, 0.155);
  s.quadraticCurveTo(0.07, 0.235, 0.0, 0.305);
  s.quadraticCurveTo(-0.022, 0.225, -0.018, 0.135);
  s.quadraticCurveTo(-0.018, 0.05, -0.02, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.019,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 12,
  });
  g.translate(0, 0, -0.0095);
  return g;
}

function RoyalStaff({ position, bump }: { position: V3; bump: THREE.Texture }) {
  const geos = useMemo(() => {
    const flange = makeFlangeGeometry();
    const crownShape = new THREE.Shape();
    crownShape.moveTo(-0.05, 0);
    crownShape.lineTo(-0.062, 0.075);
    crownShape.lineTo(-0.03, 0.038);
    crownShape.lineTo(0, 0.092);
    crownShape.lineTo(0.03, 0.038);
    crownShape.lineTo(0.062, 0.075);
    crownShape.lineTo(0.05, 0);
    crownShape.closePath();
    const crown = new THREE.ExtrudeGeometry(crownShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    crown.translate(0, 0, -0.009);
    return { flange, crown };
  }, []);
  useEffect(
    () => () => {
      geos.flange.dispose();
      geos.crown.dispose();
    },
    [geos],
  );

  const rings = useMemo(() => {
    const out: number[] = [];
    for (let y = 0.24; y < 0.96; y += 0.12) out.push(y);
    return out;
  }, []);
  const cordWraps = useMemo(() => [-0.135, -0.09, -0.045, 0, 0.045, 0.09, 0.135], []);

  return (
    <group position={position} rotation-z={0.015}>
      {/* butt ferrule */}
      <mesh position={[0, 0.065, 0]}>
        <coneGeometry args={[0.042, 0.11, 16]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 0.135, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.035, 0.011, 10, 24]} />
        <meshPhysicalMaterial {...GOLD_DEEP} />
      </mesh>
      {/* lower shaft: burnished bronze */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.027, 0.029, 1.62, 18]} />
        <meshPhysicalMaterial {...BRONZE} bumpMap={bump} bumpScale={0.25} />
      </mesh>
      {/* gilt ribs along the shaft */}
      {rings.map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.0305, 0.0055, 8, 20]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}
      {/* leather grip with gilt cord wraps */}
      <mesh position={[0, 1.16, 0]}>
        <cylinderGeometry args={[0.034, 0.034, 0.34, 18]} />
        <meshStandardMaterial {...LEATHER} />
      </mesh>
      {cordWraps.map((dy) => (
        <mesh key={dy} position={[0, 1.16 + dy, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.0355, 0.0045, 8, 20]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}
      {/* upper collar */}
      <mesh position={[0, 1.72, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.04, 0.012, 10, 24]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 1.76, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.05, 0.014, 10, 24]} />
        <meshPhysicalMaterial {...GOLD_DEEP} />
      </mesh>
      {/* crimson tassel under the head */}
      <mesh position={[0, 1.7, 0]}>
        <coneGeometry args={[0.05, 0.14, 14, 1, true]} />
        <meshStandardMaterial {...PLUME_RED} side={THREE.DoubleSide} />
      </mesh>
      {/* head core */}
      <mesh position={[0, 1.92, 0]} castShadow>
        <cylinderGeometry args={[0.056, 0.05, 0.34, 20]} />
        <meshPhysicalMaterial {...GOLD_DEEP} bumpMap={bump} bumpScale={0.2} />
      </mesh>
      {/* six flanges */}
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[0, 1.885, 0]} rotation-y={a} castShadow>
            <primitive object={geos.flange} attach="geometry" />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        );
      })}
      {/* upper collar of the head */}
      <mesh position={[0, 2.2, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.062, 0.014, 10, 26]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      {/* crown finial */}
      <mesh position={[0, 2.225, 0]} rotation-y={Math.PI / 6} castShadow>
        <primitive object={geos.crown} attach="geometry" />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 2.345, 0]}>
        <sphereGeometry args={[0.03, 16, 12]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 2.395, 0]}>
        <coneGeometry args={[0.018, 0.085, 10]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} />
      </mesh>
      {/* ruby cabochons around the collar */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        return (
          <mesh key={i} position={[Math.sin(a) * 0.058, 2.2, Math.cos(a) * 0.058]}>
            <sphereGeometry args={[0.014, 10, 8]} />
            <meshPhysicalMaterial {...RUBY} />
          </mesh>
        );
      })}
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
  const upper = seg(shoulder, elbow);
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
      {/* rerebrace */}
      <mesh position={upper.pos} rotation={upper.rot} castShadow>
        <cylinderGeometry args={[0.07, 0.083, upper.len + 0.05, 18]} />
        <meshPhysicalMaterial {...PLATE} />
      </mesh>
      {/* couter (elbow cop) with fan wing */}
      <mesh position={elbow}>
        <sphereGeometry args={[0.088, 20, 16]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} />
      </mesh>
      <mesh position={[elbow[0] + wingOffset[0], elbow[1] + wingOffset[1], elbow[2] + wingOffset[2]]} scale={[0.42, 1.0, 0.82]}>
        <sphereGeometry args={[0.082, 18, 14]} />
        <meshPhysicalMaterial {...PLATE} />
      </mesh>
      <mesh position={[elbow[0] + wingOffset[0] * 1.26, elbow[1] + wingOffset[1], elbow[2] + wingOffset[2] * 1.2]}>
        <sphereGeometry args={[0.02, 10, 8]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      {/* vambrace */}
      <mesh position={fore.pos} rotation={fore.rot} castShadow>
        <cylinderGeometry args={[0.058, 0.069, fore.len + 0.02, 18]} />
        <meshPhysicalMaterial {...PLATE} bumpMap={bump} bumpScale={0.2} />
      </mesh>
      {/* flared gauntlet cuff */}
      <mesh position={cuff.pos} rotation={cuff.rot}>
        <cylinderGeometry args={[0.092, 0.066, cuff.len, 18]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} />
      </mesh>
      {/* back of hand */}
      <mesh position={[hand[0], hand[1] + 0.022, hand[2] - 0.012]} scale={[1.05, 0.8, 1.1]}>
        <sphereGeometry args={[0.06, 18, 14]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} />
      </mesh>
      {holdsStaff ? (
        <>
          {/* fingers curled around the front of the vertical shaft */}
          {[-0.05, -0.018, 0.014, 0.046].map((dy, i) => (
            <group key={i} position={[hand[0], hand[1] + dy, hand[2]]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh rotation-z={-Math.PI * 0.1}>
                <torusGeometry args={[0.044, 0.0145, 8, 18, Math.PI * 1.2]} />
                <meshPhysicalMaterial {...PLATE} />
              </mesh>
            </group>
          ))}
          {/* thumb wrapping from the front */}
          <mesh position={[hand[0] - 0.045, hand[1] + 0.055, hand[2] + 0.035]} rotation={[0.5, 0.4, 0.7]}>
            <capsuleGeometry args={[0.021, 0.05, 4, 10]} />
            <meshPhysicalMaterial {...PLATE} />
          </mesh>
        </>
      ) : (
        <>
          {/* closed fist holding the leash */}
          {[-0.048, -0.016, 0.016, 0.048].map((dy, i) => (
            <mesh key={i} position={[hand[0] - 0.012, hand[1] - 0.04 + dy * 0.55, hand[2] + 0.038]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.017, 0.052, 4, 10]} />
              <meshPhysicalMaterial {...PLATE} />
            </mesh>
          ))}
          <mesh position={[hand[0] + 0.03, hand[1] + 0.03, hand[2] + 0.02]} rotation={[0.9, 0, 0.5]}>
            <capsuleGeometry args={[0.021, 0.05, 4, 10]} />
            <meshPhysicalMaterial {...PLATE} />
          </mesh>
        </>
      )}
    </group>
  );
}

function Pauldron({ side }: { side: 1 | -1 }) {
  return (
    <group position={[side * 0.335, 1.45, 0]}>
      <mesh castShadow>
        <sphereGeometry args={[0.158, 26, 20]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} />
      </mesh>
      <mesh position={[-side * 0.03, 0.072, 0]} scale={[1.1, 0.55, 1.06]}>
        <sphereGeometry args={[0.1, 22, 16]} />
        <meshPhysicalMaterial {...PLATE} />
      </mesh>
      <mesh position={[side * 0.048, -0.072, 0]} scale={[0.96, 0.5, 1.06]}>
        <sphereGeometry args={[0.142, 22, 16]} />
        <meshPhysicalMaterial {...PLATE} />
      </mesh>
      <mesh position={[side * 0.074, -0.128, 0]} scale={[0.92, 0.42, 1.0]}>
        <sphereGeometry args={[0.13, 22, 16]} />
        <meshPhysicalMaterial {...PLATE_DARK} />
      </mesh>
      {/* gilt rim */}
      <mesh position={[side * 0.05, -0.103, 0]} rotation-x={Math.PI / 2} scale={[1, 1.05, 1]}>
        <torusGeometry args={[0.135, 0.009, 10, 34]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      {/* haute-piece guarding the neck */}
      <mesh position={[-side * 0.112, 0.07, 0]} rotation-z={side * 0.28}>
        <boxGeometry args={[0.026, 0.105, 0.16]} />
        <meshPhysicalMaterial {...PLATE} />
      </mesh>
      {/* gilt rivet at the shoulder crest */}
      <mesh position={[-side * 0.018, 0.142, 0]}>
        <sphereGeometry args={[0.022, 12, 10]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
    </group>
  );
}

function Leg({ side, bump }: { side: 1 | -1; bump: THREE.Texture }) {
  const fz = side > 0 ? 0.05 : -0.045;
  const hip: V3 = [side * 0.135, 0.97, 0];
  const knee: V3 = [side * 0.155, 0.545, fz * 0.45];
  const ankle: V3 = [side * 0.16, 0.115, fz];
  const cuisse = seg([hip[0], hip[1], hip[2]], [knee[0], knee[1] + 0.07, knee[2]]);
  const greave = seg([knee[0], knee[1] - 0.075, knee[2]], [ankle[0], ankle[1] + 0.01, ankle[2]]);
  return (
    <group>
      {/* cuisse */}
      <mesh position={cuisse.pos} rotation={cuisse.rot} castShadow>
        <cylinderGeometry args={[0.086, 0.108, cuisse.len + 0.06, 20]} />
        <meshPhysicalMaterial {...PLATE} bumpMap={bump} bumpScale={0.2} />
      </mesh>
      {/* knee cop (poleyn) with side wing and lames */}
      <group position={knee}>
        <mesh>
          <sphereGeometry args={[0.1, 22, 18]} />
          <meshPhysicalMaterial {...PLATE_BRIGHT} />
        </mesh>
        <mesh position={[0, 0.082, 0]} scale={[0.95, 0.52, 0.96]}>
          <sphereGeometry args={[0.1, 20, 14]} />
          <meshPhysicalMaterial {...PLATE} />
        </mesh>
        <mesh position={[0, -0.088, 0]} scale={[0.92, 0.5, 0.94]}>
          <sphereGeometry args={[0.096, 20, 14]} />
          <meshPhysicalMaterial {...PLATE} />
        </mesh>
        <mesh position={[side * 0.086, 0.0, -0.012]} scale={[0.32, 1.02, 0.95]}>
          <sphereGeometry args={[0.086, 18, 14]} />
          <meshPhysicalMaterial {...PLATE_BRIGHT} />
        </mesh>
        <mesh position={[side * 0.112, 0.0, -0.012]}>
          <sphereGeometry args={[0.024, 12, 10]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0.016, 0.098]}>
          <sphereGeometry args={[0.013, 10, 8]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      </group>
      {/* greave */}
      <mesh position={greave.pos} rotation={greave.rot} castShadow>
        <cylinderGeometry args={[0.062, 0.094, greave.len + 0.02, 20]} />
        <meshPhysicalMaterial {...PLATE} bumpMap={bump} bumpScale={0.2} />
      </mesh>
      {/* calf swell */}
      <mesh position={[knee[0], 0.36, knee[2] - 0.035]} scale={[1, 1.25, 1]}>
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshPhysicalMaterial {...PLATE_DARK} />
      </mesh>
      {/* shin ridge */}
      <mesh position={[knee[0], 0.32, knee[2] * 0.5 + fz * 0.5 + 0.075]} rotation-x={-0.06}>
        <boxGeometry args={[0.024, 0.32, 0.022]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} />
      </mesh>
      {/* ankle cuff */}
      <mesh position={[ankle[0], 0.125, ankle[2]]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.072, 0.018, 10, 22]} />
        <meshPhysicalMaterial {...PLATE} />
      </mesh>
      {/* sabaton */}
      <group position={[ankle[0], 0, ankle[2]]} rotation-y={side * 0.12}>
        <mesh position={[0, 0.014, 0.035]}>
          <boxGeometry args={[0.104, 0.022, 0.31]} />
          <meshStandardMaterial color="#2e3038" roughness={0.6} metalness={0.5} />
        </mesh>
        {/* heel */}
        <mesh position={[0, 0.075, -0.06]} scale={[0.95, 0.88, 1.1]}>
          <sphereGeometry args={[0.062, 16, 12]} />
          <meshPhysicalMaterial {...PLATE} />
        </mesh>
        {/* instep */}
        <mesh position={[0, 0.09, 0.045]} scale={[1.0, 0.62, 1.28]}>
          <sphereGeometry args={[0.065, 18, 12]} />
          <meshPhysicalMaterial {...PLATE} />
        </mesh>
        {/* pointed toe cap */}
        <mesh position={[0, 0.058, 0.16]} scale={[0.95, 0.52, 1.62]}>
          <sphereGeometry args={[0.06, 18, 12]} />
          <meshPhysicalMaterial {...PLATE_BRIGHT} />
        </mesh>
        {/* articulated lames across the instep */}
        {[0.085, 0.125].map((z) => (
          <mesh key={z} position={[0, 0.108 - (z - 0.085) * 0.32, z]}>
            <boxGeometry args={[0.112, 0.014, 0.02]} />
            <meshPhysicalMaterial {...PLATE_BRIGHT} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Head({ bump, wingGeo }: { bump: THREE.Texture; wingGeo: THREE.ExtrudeGeometry }) {
  const skull = useMemo(
    () =>
      latheGeo(
        [
          [0.075, 1.6],
          [0.116, 1.63],
          [0.13, 1.68],
          [0.137, 1.74],
          [0.136, 1.8],
          [0.125, 1.86],
          [0.1, 1.905],
          [0.06, 1.934],
          [0.0, 1.945],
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
        <meshPhysicalMaterial {...PLATE} bumpMap={bump} bumpScale={0.2} />
      </mesh>
      {/* skull */}
      <mesh geometry={skull} scale={[1, 1, 1.06]} castShadow>
        <meshPhysicalMaterial {...PLATE_BRIGHT} bumpMap={bump} bumpScale={0.25} />
      </mesh>
      {/* visor shell */}
      <mesh position={[0, 1.765, 0]} scale={[1, 1, 1.07]} castShadow>
        <sphereGeometry args={[0.143, 40, 20, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.3, 1.05]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} bumpMap={bump} bumpScale={0.2} />
      </mesh>
      {/* eye slit */}
      <mesh position={[0, 1.766, 0]} scale={[1, 1, 1.075]}>
        <sphereGeometry args={[0.147, 36, 6, Math.PI / 2 - 0.86, 1.72, Math.PI / 2 - 0.055, 0.11]} />
        <meshStandardMaterial color="#07080b" roughness={0.9} />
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
          <sphereGeometry args={[0.017, 12, 10]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}
      {/* comb ridge over the crown */}
      <mesh position={[0, 1.915, -0.02]} rotation-x={-0.25}>
        <boxGeometry args={[0.014, 0.028, 0.24]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      {/* gilt griffin wings on the temples */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.128, 1.8, -0.015]} scale={[s, 1, 1]} rotation={[0.1, -0.85, 0.22]}>
          <mesh geometry={wingGeo} castShadow>
            <meshPhysicalMaterial {...GOLD} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {/* socket + crimson feather plume sweeping back */}
      <mesh position={[0, 1.945, -0.03]}>
        <sphereGeometry args={[0.042, 14, 12]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      {[
        { x: 0, rx: -0.12, rz: 0.0, len: 0.62, rad: 0.052, col: '#e8372f' },
        { x: -0.035, rx: -0.36, rz: -0.18, len: 0.58, rad: 0.048, col: '#de2d2b' },
        { x: 0.035, rx: -0.36, rz: 0.18, len: 0.58, rad: 0.048, col: '#de2d2b' },
        { x: -0.06, rx: -0.64, rz: -0.38, len: 0.52, rad: 0.044, col: '#d42426' },
        { x: 0.06, rx: -0.64, rz: 0.38, len: 0.52, rad: 0.044, col: '#d42426' },
        { x: -0.085, rx: -0.9, rz: -0.56, len: 0.46, rad: 0.04, col: '#c81d22' },
        { x: 0.085, rx: -0.9, rz: 0.56, len: 0.46, rad: 0.04, col: '#c81d22' },
        { x: 0, rx: -0.98, rz: 0.0, len: 0.42, rad: 0.038, col: '#bd181f' },
      ].map((f, i) => (
        <group key={i} position={[f.x, 1.945, -0.045]} rotation={[f.rx, 0, f.rz]}>
          <mesh position={[0, f.len * 0.5, 0]} scale={[f.rad, f.len * 0.5, f.rad * 0.45]}>
            <sphereGeometry args={[1, 12, 14]} />
            <meshStandardMaterial
              color={f.col}
              roughness={0.58}
              metalness={0.02}
              emissive="#6a1012"
              emissiveIntensity={0.34}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Leash({ start }: { start: V3 }) {
  const geo = useMemo(() => {
    const pts = [
      new THREE.Vector3(...start),
      new THREE.Vector3(start[0] - 0.02, 0.79, start[2] + 0.1),
      new THREE.Vector3(-0.45, 0.55, 0.58),
      new THREE.Vector3(-0.56, 0.365, 0.72),
      new THREE.Vector3(-0.72, 0.32, 0.84),
      new THREE.Vector3(...LEASH_END),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 64, 0.0135, 8, false);
  }, [start]);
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
  const mail = useMemo(getKnightMail, []);
  const wingGeo = useMemo(makeWingGeometry, []);
  const plumeRef = useRef<THREE.Group>(null);

  useEffect(() => () => wingGeo.dispose(), [wingGeo]);

  // gentle idle: breathing chest and swaying plume
  const chest = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (chest.current) chest.current.position.y = Math.sin(t * 1.25) * 0.006;
    if (plumeRef.current) plumeRef.current.rotation.z = Math.sin(t * 1.5 + 0.6) * 0.035;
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
        [0.218, 0.985],
        [0.236, 1.03],
        [0.252, 1.09],
        [0.264, 1.16],
        [0.276, 1.24],
        [0.284, 1.32],
        [0.286, 1.38],
        [0.276, 1.43],
        [0.252, 1.47],
        [0.216, 1.5],
      ],
      26,
      -0.62,
      1.24,
    );
    const tabardSkirt = latheGeo(
      [
        [0.333, 0.605],
        [0.313, 0.7],
        [0.294, 0.8],
        [0.276, 0.9],
        [0.258, 1.0],
      ],
      22,
      -0.52,
      1.04,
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
    return { cuirass, plackart, tabardFront, tabardSkirt, gorget };
  }, []);
  useEffect(
    () => () => {
      geos.cuirass.dispose();
      geos.plackart.dispose();
      geos.tabardFront.dispose();
      geos.tabardSkirt.dispose();
      geos.gorget.dispose();
    },
    [geos],
  );

  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      <Leg side={1} bump={bump} />
      <Leg side={-1} bump={bump} />

      {/* hips: red skirt, mail underlay, fauld lames, belt */}
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.225, 0.285, 0.38, 32, 1, true]} />
        <meshStandardMaterial color="#8e1c25" roughness={0.88} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.612, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 1]}>
        <torusGeometry args={[0.287, 0.012, 10, 36]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 0.79, 0]} scale={[1, 1, 0.84]}>
        <cylinderGeometry args={[0.24, 0.3, 0.3, 32, 1, true]} />
        <meshStandardMaterial map={mail} color="#9aa3b2" roughness={0.7} metalness={0.5} side={THREE.DoubleSide} />
      </mesh>
      {[
        { y: 1.012, rt: 0.228, rb: 0.25 },
        { y: 0.955, rt: 0.24, rb: 0.262 },
        { y: 0.9, rt: 0.252, rb: 0.276 },
      ].map((l, i) => (
        <mesh key={i} position={[0, l.y, 0]} scale={[1, 1, 0.82]} castShadow>
          <cylinderGeometry args={[l.rb, l.rt, 0.072, 34, 1, true]} />
          <meshPhysicalMaterial {...PLATE} side={THREE.DoubleSide} bumpMap={bump} bumpScale={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 0.868, 0]} rotation-x={Math.PI / 2} scale={[1, 0.82, 1]}>
        <torusGeometry args={[0.276, 0.009, 8, 36]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 1.048, 0]} scale={[1, 1, 0.82]}>
        <cylinderGeometry args={[0.242, 0.246, 0.055, 34]} />
        <meshStandardMaterial {...LEATHER} />
      </mesh>
      <mesh position={[0, 1.048, 0.2]}>
        <boxGeometry args={[0.085, 0.072, 0.026]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 1.048, 0.216]}>
        <sphereGeometry args={[0.018, 12, 10]} />
        <meshPhysicalMaterial {...RUBY} />
      </mesh>

      <group ref={chest}>
        {/* cuirass */}
        <mesh geometry={geos.cuirass} scale={[1, 1, 0.74]} castShadow>
          <meshPhysicalMaterial {...PLATE} bumpMap={bump} bumpScale={0.25} />
        </mesh>
        {/* plackart (overlapping lower plate) with gilt top edge */}
        <mesh geometry={geos.plackart} scale={[1, 1, 0.765]} castShadow>
          <meshPhysicalMaterial {...PLATE_BRIGHT} bumpMap={bump} bumpScale={0.2} />
        </mesh>
        <mesh position={[0, 1.198, 0]} rotation-x={Math.PI / 2} scale={[1, 0.77, 1]}>
          <torusGeometry args={[0.257, 0.009, 8, 40]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 1.52, 0]} rotation-x={Math.PI / 2} scale={[1, 0.76, 1]}>
          <torusGeometry args={[0.158, 0.014, 10, 36]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        {/* gilt waist moulding */}
        <mesh position={[0, 1.015, 0]} rotation-x={Math.PI / 2} scale={[1, 0.82, 1]}>
          <torusGeometry args={[0.242, 0.012, 10, 36]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        {/* heraldic tabard front over the breastplate */}
        <mesh geometry={geos.tabardFront} scale={[1, 1, 0.77]} castShadow>
          <meshStandardMaterial map={tabard} side={THREE.DoubleSide} roughness={0.86} metalness={0.03} />
        </mesh>
        {/* gorget */}
        <mesh geometry={geos.gorget} castShadow>
          <meshPhysicalMaterial {...PLATE} bumpMap={bump} bumpScale={0.2} />
        </mesh>
        <mesh position={[0, 1.575, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.13, 0.018, 10, 32]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <Pauldron side={1} />
        <Pauldron side={-1} />
        <Arm side={1} shoulder={shoulderL} elbow={elbowL} wrist={wristL} hand={handL} holdsStaff bump={bump} />
        <Arm side={-1} shoulder={shoulderR} elbow={elbowR} wrist={wristR} hand={handR} holdsStaff={false} bump={bump} />
      </group>

      {/* tabard skirt flap */}
      <mesh geometry={geos.tabardSkirt} scale={[1, 1, 0.9]} castShadow>
        <meshStandardMaterial map={tabard} side={THREE.DoubleSide} roughness={0.86} metalness={0.03} />
      </mesh>

      <group ref={plumeRef}>
        <Head bump={bump} wingGeo={wingGeo} />
      </group>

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
