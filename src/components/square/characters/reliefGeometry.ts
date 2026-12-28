import * as THREE from 'three';

export function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function roundedFrameShape(
  w: number,
  h: number,
  r: number,
  iw: number,
  ih: number,
  ir: number,
): THREE.Shape {
  const s = roundedRectShape(w, h, r);
  const hole = new THREE.Path();
  const x = -iw / 2;
  const y = -ih / 2;
  hole.moveTo(x + ir, y);
  hole.lineTo(x + iw - ir, y);
  hole.quadraticCurveTo(x + iw, y, x + iw, y + ir);
  hole.lineTo(x + iw, y + ih - ir);
  hole.quadraticCurveTo(x + iw, y + ih, x + iw - ir, y + ih);
  hole.lineTo(x + ir, y + ih);
  hole.quadraticCurveTo(x, y + ih, x, y + ih - ir);
  hole.lineTo(x, y + ir);
  hole.quadraticCurveTo(x, y, x + ir, y);
  s.holes.push(hole);
  return s;
}

export function extrudeRelief(shape: THREE.Shape, depth: number, bevel = 0.0026): THREE.ExtrudeGeometry {
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 10,
  });
}
