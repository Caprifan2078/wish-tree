import * as THREE from 'three';

const UPPER_TIP = new THREE.Vector2(0.46, 0.4);
const LOWER_TIP = new THREE.Vector2(0.44, -0.38);
const FACE_HALF_DEPTH = 0.035;

function faceHalfDepth(y: number) {
  const tipFade = Math.min((UPPER_TIP.y - y) / 0.08, (y - LOWER_TIP.y) / 0.08);
  return FACE_HALF_DEPTH * THREE.MathUtils.clamp(tipFade, 0, 1);
}

export function createFestiveBlade() {
  const shoulder = new THREE.CubicBezierCurve(
    UPPER_TIP, new THREE.Vector2(0.56, 0.24), new THREE.Vector2(0.55, -0.15), LOWER_TIP,
  ).getPoints(24);
  const cuttingEdge = new THREE.CubicBezierCurve(
    UPPER_TIP, new THREE.Vector2(0.68, 0.27), new THREE.Vector2(0.68, -0.18), LOWER_TIP,
  ).getPoints(24);

  const shape = new THREE.Shape([
    new THREE.Vector2(0.02, 0.14),
    new THREE.Vector2(0.22, 0.25),
    ...shoulder,
    new THREE.Vector2(0.23, -0.24),
    new THREE.Vector2(0.02, -0.13),
  ]);
  const bladeGeo = new THREE.ExtrudeGeometry(shape, { depth: FACE_HALF_DEPTH * 2, bevelEnabled: false });
  const faceVertices = bladeGeo.getAttribute('position');
  for (let i = 0; i < faceVertices.count; i++) {
    const side = faceVertices.getZ(i) === 0 ? -1 : 1;
    faceVertices.setZ(i, side * faceHalfDepth(faceVertices.getY(i)));
  }
  bladeGeo.computeVertexNormals();

  const facetVertices: number[] = [];
  const facetIndices: number[] = [];
  for (const side of [1, -1]) {
    const offset = facetVertices.length / 3;
    shoulder.forEach(({ x, y }, i) => {
      facetVertices.push(x, y, side * faceHalfDepth(y), cuttingEdge[i].x, cuttingEdge[i].y, 0);
    });
    for (let i = 0; i < shoulder.length - 1; i++) {
      const current = offset + i * 2;
      const next = current + 2;
      if (side > 0) {
        facetIndices.push(current, next, current + 1, current + 1, next, next + 1);
      } else {
        facetIndices.push(current, current + 1, next, current + 1, next + 1, next);
      }
    }
  }

  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(facetVertices, 3));
  edgeGeo.setIndex(facetIndices);
  edgeGeo.computeVertexNormals();
  return { bladeGeo, edgeGeo };
}
