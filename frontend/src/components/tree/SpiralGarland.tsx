import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { treeSurfaceRadius } from './treeProfile';

export function SpiralGarland() {
  const { tubeGeo, beads } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const samples = 200;
    const turns = 4.6;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const y = 1.48 + Math.pow(t, 0.94) * 5.35;
      const angle = 0.9 + t * Math.PI * 2 * turns;
      const r = treeSurfaceRadius(y) + 0.2;
      pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.024, 6, false);
    const dummy = new THREE.Object3D();
    const beadData: Array<{ matrix: THREE.Matrix4; color: THREE.Color }> = [];
    for (let i = 6; i < samples - 3; i += 4) {
      dummy.position.copy(pts[i]);
      const s = 0.62 + (i % 3) * 0.14;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      beadData.push({
        matrix: dummy.matrix.clone(),
        color: new THREE.Color(i % 8 === 0 ? '#e9b949' : i % 8 === 4 ? '#c62b3d' : '#fff0c2'),
      });
    }
    return { tubeGeo: tube, beads: beadData };
  }, []);
  const beadsRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = beadsRef.current;
    if (!mesh) return;
    beads.forEach((b, i) => {
      mesh.setMatrixAt(i, b.matrix);
      mesh.setColorAt(i, b.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [beads]);
  useEffect(() => () => tubeGeo.dispose(), [tubeGeo]);
  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshPhysicalMaterial
          color="#e6b64d"
          metalness={0.82}
          roughness={0.28}
          emissive="#6b3f07"
          emissiveIntensity={0.28}
          clearcoat={0.4}
        />
      </mesh>
      <instancedMesh ref={beadsRef} args={[undefined, undefined, beads.length]} frustumCulled={false}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.22}
          metalness={0.4}
          clearcoat={0.7}
          emissive="#2a1404"
          emissiveIntensity={0.3}
        />
      </instancedMesh>
    </group>
  );
}
