import { useLayoutEffect, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Collapses static leaf meshes inside this subtree into a few merged meshes (one per material signature).
 * Draw calls drop from thousands to dozens on the square while the picture stays pixel-identical.
 *
 * Skipped automatically:
 *  - anything under a node with `userData.noMerge === true`;
 *  - meshes with `userData.noReceiveShadow === true`;
 *  - anything under an object that has R3F pointer handlers (`__r3f.eventCount > 0`);
 *  - instanced meshes, sprites, points, lines, skinned/morph meshes, invisible nodes;
 *  - meshes that have children, multi-materials, transparent/vertex-colored materials;
 *  - geometries without position/normal/uv.
 */

interface Removed {
  mesh: THREE.Mesh;
  parent: THREE.Object3D;
  index: number;
}

interface Candidate {
  mesh: THREE.Mesh;
  rel: THREE.Matrix4;
  negative: boolean;
  signature: string;
  material: THREE.Material;
}

const KEEP_ATTRIBUTES = new Set(['position', 'normal', 'uv']);

function signatureOf(material: THREE.Material): string | null {
  const m = material as unknown as Record<string, unknown>;
  if (m.transparent === true || m.vertexColors === true) return null;
  if (material.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return null;
  const skip = new Set(['uuid', 'id', 'name', 'version', 'userData', 'type', 'needsUpdate', 'onBeforeCompile']);
  const parts: string[] = [material.type];
  for (const key of Object.keys(m).sort()) {
    if (skip.has(key)) continue;
    const value = m[key];
    if (value === null || typeof value === 'number' || typeof value === 'boolean' || typeof value === 'string') {
      parts.push(key + '=' + String(value));
    } else if (typeof value === 'object' && value !== null) {
      const v = value as Record<string, unknown> & { isColor?: boolean; isTexture?: boolean; isVector2?: boolean; isVector3?: boolean; isVector4?: boolean; isMatrix3?: boolean; isMatrix4?: boolean };
      if (v.isTexture) parts.push(key + '=tex:' + String(v.uuid));
      else if (v.isColor) parts.push(key + '=#' + (value as THREE.Color).getHexString());
      else if (v.isVector2 || v.isVector3 || v.isVector4) parts.push(key + '=[' + (value as THREE.Vector4).toArray().join(',') + ']');
      else if (v.isMatrix3 || v.isMatrix4) parts.push(key + '=[' + (value as THREE.Matrix4).toArray().join(',') + ']');
      else if (Array.isArray(value)) parts.push(key + '=[' + value.map((x) => String(x)).join(',') + ']');
    }
  }
  return parts.join('|');
}

function flipWinding(geometry: THREE.BufferGeometry) {
  const index = geometry.getIndex();
  if (index) {
    for (let i = 0; i + 2 < index.count; i += 3) {
      const second = index.array[i + 1];
      index.array[i + 1] = index.array[i + 2];
      index.array[i + 2] = second;
    }
    index.needsUpdate = true;
    return;
  }

  for (const name of Object.keys(geometry.attributes)) {
    const attr = geometry.attributes[name] as THREE.BufferAttribute;
    const arr = attr.array as Float32Array | Uint16Array | Uint32Array;
    const item = attr.itemSize;
    for (let i = 0; i + 2 < attr.count; i += 3) {
      for (let k = 0; k < item; k++) {
        const a = (i + 1) * item + k;
        const b = (i + 2) * item + k;
        const tmp = arr[a];
        arr[a] = arr[b];
        arr[b] = tmp;
      }
    }
    attr.needsUpdate = true;
  }
}

function hasBlockingAncestor(node: THREE.Object3D, root: THREE.Object3D): boolean {
  let cur: THREE.Object3D | null = node;
  while (cur) {
    if (cur.userData?.noMerge === true) return true;
    const r3f = (cur as unknown as { __r3f?: { eventCount?: number } }).__r3f;
    if (r3f && (r3f.eventCount ?? 0) > 0) return true;
    if (cur !== node && cur.visible === false) return true;
    if (cur === root) break;
    cur = cur.parent;
  }
  return false;
}

/**
 * Flags every opaque PBR mesh inside a subtree as shadow caster + receiver.
 * Used for scene parts that are not batched by StaticMerge (the tree, gifts).
 */
export function ShadowFlags({ version, children }: { version?: unknown; children?: ReactNode }) {
  const ref = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const material = mesh.material;
      if (!material || Array.isArray(material)) return;
      if (material.transparent === true || material.opacity < 0.9 || material.depthWrite === false) return;
      if ((material as THREE.MeshBasicMaterial).isMeshBasicMaterial) return;
      if ((material as THREE.SpriteMaterial).isSpriteMaterial) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    });
  }, [version]);

  return <group ref={ref}>{children}</group>;
}

export default function StaticMerge({ children }: { children?: ReactNode }) {
  const ref = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.updateWorldMatrix(true, true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();

    const candidates: Candidate[] = [];
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || (mesh as THREE.InstancedMesh).isInstancedMesh) return;
      if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) return;
      if (mesh.children.length > 0) return;
      if (mesh.visible === false || mesh.userData.noReceiveShadow === true) return;
      if (hasBlockingAncestor(mesh, root)) return;
      const material = mesh.material;
      if (Array.isArray(material) || !material) return;
      if (material.transparent === true || material.vertexColors === true) return;
      const geometry = mesh.geometry;
      if (!geometry || !geometry.attributes.position || !geometry.attributes.normal || !geometry.attributes.uv) return;
      if (geometry.morphAttributes && Object.keys(geometry.morphAttributes).length > 0) return;
      const signature = signatureOf(material);
      if (!signature) return;
      const rel = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld);
      candidates.push({ mesh, rel, negative: rel.determinant() < 0, signature, material });
    });

    const bySignature = new Map<string, Candidate[]>();
    for (const c of candidates) {
      const list = bySignature.get(c.signature);
      if (list) list.push(c);
      else bySignature.set(c.signature, [c]);
    }

    const mergedMeshes: THREE.Mesh[] = [];
    const removed: Removed[] = [];
    const mergedGeometries: THREE.BufferGeometry[] = [];

    for (const group of bySignature.values()) {
      if (group.length < 2) continue;
      // An indexed batch can reuse vertices throughout merging and rendering.
      const keepIndices = group.every(({ mesh }) => mesh.geometry.index !== null);
      const geometries: THREE.BufferGeometry[] = [];
      for (const c of group) {
        let g: THREE.BufferGeometry = c.mesh.geometry.clone();
        if (g.index && !keepIndices) {
          const nonIndexed = g.toNonIndexed();
          g.dispose();
          g = nonIndexed;
        }
        for (const name of Object.keys(g.attributes)) {
          if (!KEEP_ATTRIBUTES.has(name)) g.deleteAttribute(name);
        }
        g.applyMatrix4(c.rel);
        if (c.negative) flipWinding(g);
        geometries.push(g);
      }
      const mergedGeometry = mergeGeometries(geometries, false);
      for (const g of geometries) g.dispose();
      if (!mergedGeometry) continue;
      mergedGeometry.computeBoundingSphere();
      const mergedMesh = new THREE.Mesh(mergedGeometry, group[0].material);
      mergedMesh.frustumCulled = true;
      mergedGeometries.push(mergedGeometry);
      mergedMeshes.push(mergedMesh);
      for (const c of group) {
        const parent = c.mesh.parent;
        if (!parent) continue;
        const index = parent.children.indexOf(c.mesh);
        if (index < 0) continue;
        parent.children.splice(index, 1);
        c.mesh.parent = null;
        removed.push({ mesh: c.mesh, parent, index });
      }
    }

    for (const m of mergedMeshes) root.add(m);

    // Opaque PBR meshes receive sun shadows; only sizeable ones cast them (tiny trim is not worth a depth pass).
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const material = mesh.material;
      if (!material || Array.isArray(material)) return;
      if (material.transparent === true || material.opacity < 0.9 || material.depthWrite === false) return;
      if ((material as THREE.MeshBasicMaterial).isMeshBasicMaterial) return;
      if ((material as THREE.SpriteMaterial).isSpriteMaterial) return;
      mesh.receiveShadow = mesh.userData.noReceiveShadow !== true;
      const geometry = mesh.geometry;
      if (!geometry) return;
      if (!geometry.boundingSphere) geometry.computeBoundingSphere();
      if ((geometry.boundingSphere?.radius ?? 0) >= 0.7 || mesh.castShadow) mesh.castShadow = true;
    });

    return () => {
      for (const m of mergedMeshes) {
        if (m.parent) m.parent.remove(m);
      }
      for (const g of mergedGeometries) g.dispose();
      // Restore in reverse so the original child order (and transparent sorting) comes back exactly.
      for (let i = removed.length - 1; i >= 0; i--) {
        const r = removed[i];
        if (r.mesh.parent) continue;
        r.parent.children.splice(Math.min(r.index, r.parent.children.length), 0, r.mesh);
        r.mesh.parent = r.parent;
      }
    };
  }, []);

  return <group ref={ref}>{children}</group>;
}
