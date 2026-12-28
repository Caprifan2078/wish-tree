import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

interface SceneResourceBucket {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
}

function collectSceneResources(root: THREE.Object3D, bucket: SceneResourceBucket) {
  root.traverse((o) => {
    const obj = o as unknown as {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (obj.geometry) bucket.geometries.add(obj.geometry);
    const material = obj.material;
    if (!material) return;
    const mats = Array.isArray(material) ? material : [material];
    for (const m of mats) {
      if (!m || bucket.materials.has(m)) continue;
      bucket.materials.add(m);
      for (const key in m) {
        const value = (m as unknown as Record<string, unknown>)[key];
        if (value && (value as THREE.Texture).isTexture) bucket.textures.add(value as THREE.Texture);
      }
    }
  });
}

/**
 * Releases geometries, materials and textures created outside the JSX graph (props / useMemo / canvas helpers)
 * when the scene branch unmounts. R3F only disposes objects it instantiated itself, so without this the scene
 * switch leaks GPU memory. Textures marked `userData.shared` are cached module-wide and stay alive.
 */
export function SceneResources({ children }: { children?: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const bucketRef = useRef<SceneResourceBucket | null>(null);
  bucketRef.current ??= { geometries: new Set(), materials: new Set(), textures: new Set() };
  useLayoutEffect(() => {
    if (ref.current) collectSceneResources(ref.current, bucketRef.current!);
  });
  useEffect(
    () => () => {
      const bucket = bucketRef.current;
      if (!bucket) return;
      if (ref.current) collectSceneResources(ref.current, bucket);
      bucket.textures.forEach((t) => {
        if (!t.userData?.shared) t.dispose();
      });
      bucket.materials.forEach((m) => m.dispose());
      bucket.geometries.forEach((g) => g.dispose());
      bucket.geometries.clear();
      bucket.materials.clear();
      bucket.textures.clear();
    },
    [],
  );
  return <group ref={ref}>{children}</group>;
}
