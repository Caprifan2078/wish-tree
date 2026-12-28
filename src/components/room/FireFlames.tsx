import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { makeCanvasTexture } from './textures';

let cachedFlameTex: THREE.CanvasTexture | null = null;

function flameTexture(): THREE.CanvasTexture {
  if (cachedFlameTex) return cachedFlameTex;
  cachedFlameTex = makeCanvasTexture(128, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, 'rgba(255, 235, 150, 1)');
    grad.addColorStop(0.32, 'rgba(255, 168, 54, 0.96)');
    grad.addColorStop(0.72, 'rgba(255, 96, 24, 0.78)');
    grad.addColorStop(1, 'rgba(255, 55, 10, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.03);
    ctx.bezierCurveTo(w * 0.64, h * 0.24, w * 0.88, h * 0.42, w * 0.83, h * 0.7);
    ctx.bezierCurveTo(w * 0.8, h * 0.92, w * 0.63, h * 0.98, w * 0.5, h * 0.98);
    ctx.bezierCurveTo(w * 0.36, h * 0.98, w * 0.16, h * 0.9, w * 0.18, h * 0.66);
    ctx.bezierCurveTo(w * 0.2, h * 0.45, w * 0.4, h * 0.3, w * 0.5, h * 0.03);
    ctx.closePath();
    ctx.fill();
    const core = ctx.createLinearGradient(0, h * 0.9, 0, h * 0.32);
    core.addColorStop(0, 'rgba(255, 250, 220, 0.95)');
    core.addColorStop(0.6, 'rgba(255, 210, 105, 0.55)');
    core.addColorStop(1, 'rgba(255, 165, 45, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.34);
    ctx.bezierCurveTo(w * 0.62, h * 0.57, w * 0.71, h * 0.72, w * 0.68, h * 0.86);
    ctx.bezierCurveTo(w * 0.66, h * 0.94, w * 0.56, h * 0.96, w * 0.5, h * 0.96);
    ctx.bezierCurveTo(w * 0.42, h * 0.96, w * 0.33, h * 0.92, w * 0.32, h * 0.82);
    ctx.bezierCurveTo(w * 0.32, h * 0.68, w * 0.42, h * 0.52, w * 0.5, h * 0.34);
    ctx.closePath();
    ctx.fill();
  });
  return cachedFlameTex;
}

function makeTeardropGeometry(stops: Array<[number, string]>): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.13, 0.035),
    new THREE.Vector2(0.19, 0.14),
    new THREE.Vector2(0.185, 0.28),
    new THREE.Vector2(0.15, 0.45),
    new THREE.Vector2(0.1, 0.62),
    new THREE.Vector2(0.048, 0.8),
    new THREE.Vector2(0.0, 1.0),
  ];
  const geo = new THREE.LatheGeometry(pts, 14);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp(pos.getY(i), 0, 1);
    let k = 0;
    while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
    const [t0, c0] = stops[k];
    const [t1, c1] = stops[k + 1];
    c.set(c0);
    tmp.set(c1);
    c.lerp(tmp, THREE.MathUtils.clamp((t - t0) / Math.max(0.0001, t1 - t0), 0, 1));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

export function FireFlames() {
  const outerGeo = useMemo(
    () =>
      makeTeardropGeometry([
        [0.0, '#ffd35a'],
        [0.22, '#ff9a23'],
        [0.6, '#ff5508'],
        [1.0, '#d92505'],
      ]),
    [],
  );
  const innerGeo = useMemo(
    () =>
      makeTeardropGeometry([
        [0.0, '#fffad4'],
        [0.35, '#ffe680'],
        [0.75, '#ffb133'],
        [1.0, '#ff7412'],
      ]),
    [],
  );
  useEffect(
    () => () => {
      outerGeo.dispose();
      innerGeo.dispose();
    },
    [outerGeo, innerGeo],
  );
  const ref = useRef<THREE.Group>(null);
  const defs = useMemo(
    () => [
      { x: -0.37, z: 0.08, sx: 0.64, sy: 0.86, ry: -0.45, phase: 0.3, kind: 'o' },
      { x: -0.18, z: 0.06, sx: 0.86, sy: 1.22, ry: -0.2, phase: 1.7, kind: 'o' },
      { x: 0.02, z: 0.05, sx: 0.98, sy: 1.52, ry: 0.05, phase: 2.9, kind: 'o' },
      { x: 0.22, z: 0.06, sx: 0.82, sy: 1.16, ry: 0.25, phase: 4.1, kind: 'o' },
      { x: 0.4, z: 0.08, sx: 0.58, sy: 0.86, ry: 0.5, phase: 5.5, kind: 'o' },
      { x: -0.26, z: 0.11, sx: 0.42, sy: 0.68, ry: -0.3, phase: 1.1, kind: 'i' },
      { x: -0.06, z: 0.1, sx: 0.54, sy: 0.98, ry: -0.05, phase: 2.3, kind: 'i' },
      { x: 0.14, z: 0.1, sx: 0.5, sy: 1.02, ry: 0.15, phase: 3.6, kind: 'i' },
      { x: 0.3, z: 0.11, sx: 0.4, sy: 0.68, ry: 0.35, phase: 4.9, kind: 'i' },
    ],
    [],
  );
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.children.forEach((child, i) => {
      const d = defs[i];
      const sway = 0.86 + 0.24 * Math.sin(t * (5.4 + i * 0.35) + d.phase);
      child.scale.set(
        d.sx * (1 + 0.06 * Math.sin(t * 4.3 + d.phase)),
        d.sy * sway,
        d.sx * (1 + 0.05 * Math.sin(t * 3.7 + d.phase)),
      );
      child.position.x = d.x + Math.sin(t * (2.6 + i * 0.17) + d.phase) * 0.035;
      child.rotation.z = Math.sin(t * (3.1 + i * 0.2) + d.phase) * 0.14;
      child.rotation.y += 0.004;
    });
  });
  return (
    <group ref={ref} position={[0, 0.36, 0.67]}>
      {defs.map((d, i) => (
        <mesh
          key={i}
          position={[d.x, 0, d.z]}
          rotation-y={d.ry}
          scale={[d.sx, d.sy, d.sx]}
          geometry={d.kind === 'o' ? outerGeo : innerGeo}
        >
          <meshBasicMaterial
            color={d.kind === 'o' ? '#ff5a08' : '#ffd35a'}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
