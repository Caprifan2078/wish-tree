import * as THREE from 'three';
import { makeTex } from './textures';

let cachedFeatherTex: THREE.CanvasTexture | null = null;
export function getFeatherTexture(): THREE.CanvasTexture {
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
export function makeFeatherGeometry(): THREE.ExtrudeGeometry {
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
