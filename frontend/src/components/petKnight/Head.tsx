import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useAttachedFrame } from '../scene/useAttachedFrame';
import StaticMerge from '../StaticMerge';
import { getFeatherTexture } from './feather';
import { latheGeo } from './geometry';
import { MAIL, PLATE, PLATE_BRIGHT, PLATE_DARK } from './materials';
import { getSteelWear } from './textures';

export function Head({ bump, featherGeo }: { bump: THREE.Texture; featherGeo: THREE.ExtrudeGeometry }) {
  const skull = useMemo(
    () =>
      latheGeo(
        [
          [0.075, 1.6],
          [0.114, 1.635],
          [0.131, 1.69],
          [0.139, 1.75],
          [0.137, 1.805],
          [0.126, 1.86],
          [0.104, 1.905],
          [0.072, 1.932],
          [0.032, 1.946],
          [0.0, 1.95],
        ],
        36,
      ),
    [],
  );
  useEffect(() => () => skull.dispose(), [skull]);

  const R = 0.146;
  const breaths = useMemo(() => {
    const out: Array<[number, number, number]> = [];
    for (const side of [1, -1]) {
      for (const dphi of [0.5, 0.68]) {
        for (let r = 0; r < 4; r++) {
          const phi = Math.PI / 2 - side * dphi;
          const theta = 1.66 + r * 0.085;
          out.push([-R * Math.cos(phi) * Math.sin(theta), 1.765 + R * Math.cos(theta), R * Math.sin(phi) * Math.sin(theta) * 1.07]);
        }
      }
    }
    return out;
  }, []);

  const featherTex = getFeatherTexture();
  const plumeRef = useRef<THREE.Group>(null);
  useAttachedFrame(({ clock }) => {
    if (plumeRef.current) plumeRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.5 + 0.6) * 0.035;
  });

  return (
    <group>
      {/* mailed neck */}
      <mesh position={[0, 1.585, 0]}>
        <cylinderGeometry args={[0.09, 0.1, 0.16, 20]} />
        <meshStandardMaterial {...MAIL} />
      </mesh>
      {/* bevor */}
      <mesh position={[0, 1.655, 0.008]} scale={[1, 1, 1.06]}>
        <cylinderGeometry args={[0.108, 0.132, 0.115, 24]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.22} />
      </mesh>
      {/* skull */}
      <mesh geometry={skull} scale={[1, 1, 1.06]} castShadow>
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.25} />
      </mesh>
      {/* visor shell */}
      <mesh position={[0, 1.765, 0]} scale={[1, 1, 1.07]} castShadow>
        <sphereGeometry args={[0.143, 40, 20, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.3, 1.05]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.2} />
      </mesh>
      {/* pointed prow of the visor */}
      <mesh position={[0, 1.752, 0.108]} scale={[0.56, 0.92, 0.6]} castShadow>
        <sphereGeometry args={[0.096, 26, 18]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.12} />
      </mesh>
      {/* eye slit */}
      <mesh position={[0, 1.77, 0]} scale={[1, 1, 1.07]}>
        <sphereGeometry args={[0.148, 36, 6, Math.PI / 2 - 0.9, 1.8, Math.PI / 2 - 0.07, 0.14]} />
        <meshStandardMaterial color="#06070a" roughness={0.92} />
      </mesh>
      {/* breathing holes on both cheeks */}
      {breaths.map((p, i) => (
        <mesh key={i} position={p} scale={[1, 1, 0.5]}>
          <sphereGeometry args={[0.0085, 8, 6]} />
          <meshStandardMaterial color="#0a0b0e" roughness={0.9} />
        </mesh>
      ))}
      {/* visor pivot rivets */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * 0.142, 1.772, 0.03]}>
          <sphereGeometry args={[0.011, 12, 10]} />
          <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
        </mesh>
      ))}
      {/* steel comb ridge over the crown */}
      <mesh position={[0, 1.928, -0.032]} scale={[0.16, 0.44, 1.08]} rotation-x={-0.16}>
        <sphereGeometry args={[0.1, 22, 14]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
      </mesh>
      {/* keel of the pointed visor */}
      <mesh position={[0, 1.732, 0.152]} rotation-x={-0.1}>
        <boxGeometry args={[0.013, 0.12, 0.02]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
      </mesh>
      {/* plume socket */}
      <mesh position={[0, 1.946, -0.035]}>
        <cylinderGeometry args={[0.03, 0.042, 0.044, 16]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
      </mesh>
      {/* red feather fan */}
      <group position={[0, 1.962, -0.035]} ref={plumeRef} userData={{ noMerge: true }}>
        <StaticMerge>
        {[
          { x: 0, z: -0.005, rz: 0.02, rx: -0.24, len: 0.57, wsc: 0.94 },
          { x: -0.01, z: -0.012, rz: 0.25, rx: -0.26, len: 0.54, wsc: 0.9 },
          { x: 0.01, z: -0.012, rz: -0.25, rx: -0.26, len: 0.54, wsc: 0.9 },
          { x: -0.02, z: -0.026, rz: 0.5, rx: -0.22, len: 0.48, wsc: 0.85 },
          { x: 0.02, z: -0.026, rz: -0.5, rx: -0.22, len: 0.48, wsc: 0.85 },
          { x: -0.028, z: -0.04, rz: 0.76, rx: -0.18, len: 0.41, wsc: 0.79 },
          { x: 0.028, z: -0.04, rz: -0.76, rx: -0.18, len: 0.41, wsc: 0.79 },
          { x: -0.036, z: -0.05, rz: 1.02, rx: -0.14, len: 0.32, wsc: 0.72 },
          { x: 0.036, z: -0.05, rz: -1.02, rx: -0.14, len: 0.32, wsc: 0.72 },
          { x: -0.006, z: -0.058, rz: 0.14, rx: -0.62, len: 0.45, wsc: 0.82 },
          { x: 0.006, z: -0.058, rz: -0.14, rx: -0.62, len: 0.45, wsc: 0.82 },
        ].map((f, i) => (
          <group key={i} position={[f.x, 0, f.z]} rotation={[f.rx, 0, f.rz]}>
            <mesh geometry={featherGeo} scale={[f.wsc, f.len, 0.9]} castShadow>
              <meshStandardMaterial
                map={featherTex}
                color={i % 2 === 0 ? '#ffffff' : '#ffe7df'}
                roughness={0.6}
                metalness={0.02}
                emissive="#3a0909"
                emissiveIntensity={0.28}
              />
            </mesh>
          </group>
        ))}
        </StaticMerge>
      </group>
    </group>
  );
}
