import { useTexture } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { type CardInstance, getCachedBranchData, TWIG_VARIANTS } from './branchCards';

function CardVariantMesh({ texture, items }: { texture: THREE.Texture; items: CardInstance[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((item, i) => {
      mesh.setMatrixAt(i, item.matrix);
      mesh.setColorAt(i, item.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial
        map={texture}
        alphaTest={0.32}
        side={THREE.DoubleSide}
        roughness={0.82}
        metalness={0.02}
        emissive="#031810"
        emissiveIntensity={0.34}
      />
    </instancedMesh>
  );
}

function TreeCore() {
  return (
    <group>
      <mesh position={[0, 3.0, 0]}>
        <coneGeometry args={[1.72, 3.5, 24]} />
        <meshStandardMaterial color="#071f16" roughness={0.95} />
      </mesh>
      <mesh position={[0, 4.75, 0]}>
        <coneGeometry args={[1.15, 2.9, 24]} />
        <meshStandardMaterial color="#071f16" roughness={0.95} />
      </mesh>
      <mesh position={[0, 6.25, 0]}>
        <coneGeometry args={[0.62, 2.3, 18]} />
        <meshStandardMaterial color="#08241a" roughness={0.95} />
      </mesh>
    </group>
  );
}

export function DetailedTree({ withNeedles = true }: { withNeedles?: boolean }) {
  const data = useMemo(getCachedBranchData, []);
  const urls = useMemo(
    () => Array.from({ length: TWIG_VARIANTS }, (_, i) => `/tree/twig-${i + 1}.webp`),
    [],
  );
  const textures = useTexture(urls);
  useEffect(() => {
    for (const texture of textures) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
    }
  }, [textures]);

  const clumpsRef = useRef<THREE.InstancedMesh>(null);
  const needlesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    const mesh = needlesRef.current;
    if (!mesh) return;
    data.needles.forEach((needle, i) => {
      mesh.setMatrixAt(i, needle.matrix);
      mesh.setColorAt(i, needle.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);
  useEffect(() => {
    const mesh = clumpsRef.current;
    if (!mesh) return;
    data.clumps.forEach((clump, i) => {
      dummy.position.copy(clump.position);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(clump.scale * 1.7, clump.scale * 0.55, clump.scale * 1.4);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [data, dummy]);

  return (
    <group>
      <TreeCore />
      {textures.map((texture, i) => (
        <CardVariantMesh key={i} texture={texture} items={data.variants[i]} />
      ))}
      {withNeedles && (
        <instancedMesh
          ref={needlesRef}
          args={[undefined, undefined, data.needles.length]}
          frustumCulled={false}
        >
          <coneGeometry args={[0.016, 0.2, 4, 1]} />
          <meshStandardMaterial
            color="#ffffff"
            roughness={0.78}
            metalness={0.02}
            emissive="#031810"
            emissiveIntensity={0.26}
          />
        </instancedMesh>
      )}
      <instancedMesh
        ref={clumpsRef}
        args={[undefined, undefined, data.clumps.length]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color="#d6e4f7"
          roughness={0.9}
          metalness={0.02}
          emissive="#4f6c9f"
          emissiveIntensity={0.12}
        />
      </instancedMesh>
    </group>
  );
}
