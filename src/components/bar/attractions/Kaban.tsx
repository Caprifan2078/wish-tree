import { useTexture } from '@react-three/drei';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { playHarmonica } from './audio';

export function Kaban({
  onKaban,
  position = [1.6, 0, -1.05],
}: {
  onKaban?: () => void;
  position?: [number, number, number];
}) {
  const kabanTex = useTexture('/kaban.webp');
  const swayRef = useRef<THREE.Group>(null);
  const notesRef = useRef<THREE.Group>(null);
  const playRef = useRef(0);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const sway = swayRef.current;
    const started = playRef.current;
    const elapsed = started > 0 ? (performance.now() - started) / 1000 : 0;
    if (started > 0 && elapsed > 2.1) playRef.current = 0;
    const playing = started > 0 && elapsed <= 2.1;
    if (sway) {
      const jump = playing ? Math.abs(Math.sin(elapsed * 9.5)) * 0.32 * Math.exp(-elapsed * 1.8) : 0;
      const dance = playing ? Math.sin(elapsed * 22) * 0.12 * Math.exp(-elapsed * 2.1) : 0;
      sway.position.y = jump;
      sway.rotation.z = Math.sin(t * 1.7) * 0.032 + dance;
    }
    const notes = notesRef.current;
    if (notes) {
      notes.visible = playing;
      if (playing) {
        notes.children.forEach((child, i) => {
          const phase = (elapsed * 2.1 + i * 0.27) % 1;
          child.position.set(Math.sin(i * 2.1 + elapsed * 4) * 0.7, 1.5 + phase * 1.1, 0.25);
          const s = 0.9 - phase * 0.55;
          child.scale.setScalar(Math.max(0.25, s));
        });
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 9) return;
    playRef.current = performance.now();
    playHarmonica();
    onKaban?.();
  };

  const kabanMat = useMemo(() => {
    kabanTex.colorSpace = THREE.SRGBColorSpace;
    kabanTex.anisotropy = 4;
    return new THREE.MeshStandardMaterial({
      map: kabanTex,
      transparent: true,
      alphaTest: 0.06,
      roughness: 0.82,
      metalness: 0.02,
      emissive: new THREE.Color('#3a2410'),
      emissiveIntensity: 0.22,
      side: THREE.DoubleSide,
    });
  }, [kabanTex]);

  return (
    <group position={position}>
      {/* soft ground shadow */}
      <mesh position={[0, 0.025, 0.05]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.62, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <group ref={swayRef}>
        <mesh
          position={[0, 0.98, 0]}
          material={kabanMat}
          onClick={handleClick}
        >
          <planeGeometry args={[1.48, 1.97]} />
        </mesh>
      </group>
      {/* music notes floating up */}
      <group ref={notesRef} visible={false}>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[0, 1.5, 0.25]}>
            <sphereGeometry args={[0.07, 8, 6]} />
            <meshBasicMaterial color={i % 2 ? '#ffd873' : '#ffb14a'} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
