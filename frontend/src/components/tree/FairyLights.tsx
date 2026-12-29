import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { useAttachedFrame } from '../scene/useAttachedFrame';
import { treeSurfaceRadius } from './treeProfile';

const LIGHT_COUNT = 175;
const LIGHT_COLORS = ['#ffd27a', '#ff7a7a', '#7fe7ff', '#a8ff9e', '#ff9ee0', '#fff2c4'];

function useLightData() {
  return useMemo(() => {
    const dummy = new THREE.Object3D();
    const items: Array<{ matrix: THREE.Matrix4; color: THREE.Color; phase: number; pos: [number, number, number] }> = [];
    for (let i = 0; i < LIGHT_COUNT; i++) {
      const t = i / (LIGHT_COUNT - 1);
      const y = 1.4 + Math.pow(t, 0.9) * 5.2;
      const angle = t * Math.PI * 2 * 10 + 0.35;
      const r = treeSurfaceRadius(y) + 0.09;
      const pos: [number, number, number] = [Math.cos(angle) * r, y, Math.sin(angle) * r];
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      items.push({
        matrix: dummy.matrix.clone(),
        color: new THREE.Color(LIGHT_COLORS[i % LIGHT_COLORS.length]),
        phase: i * 1.37,
        pos,
      });
    }
    return items;
  }, []);
}

export function FairyLights() {
  const data = useLightData();
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const scratch = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    data.forEach((d, i) => {
      mesh.setMatrixAt(i, d.matrix);
      mesh.setColorAt(i, d.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);

  useAttachedFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < data.length; i++) {
      const d = data[i];
      const k = 0.68 + 0.32 * Math.sin(t * 2.1 + d.phase);
      scratch.copy(d.color).multiplyScalar(k);
      mesh.setColorAt(i, scratch);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, LIGHT_COUNT]}>
      <sphereGeometry args={[0.048, 8, 8]} />
      <meshBasicMaterial toneMapped={false} color="#ffffff" />
    </instancedMesh>
  );
}

export function LightHalos({ step = 4 }: { step?: number }) {
  const data = useLightData();
  const halos = useMemo(() => data.filter((_, i) => i % step === 0), [data, step]);
  return (
    <group>
      {halos.map((h, i) => (
        <sprite key={i} position={h.pos} scale={[0.62, 0.62, 1]}>
          <spriteMaterial
            map={glowTexture()}
            color={h.color}
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      ))}
    </group>
  );
}
