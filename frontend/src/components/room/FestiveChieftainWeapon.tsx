import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';

export function FestiveChieftainWeapon() {
  const bladeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.02, 0.18);
    shape.lineTo(0.3, 0.36);
    shape.quadraticCurveTo(0.54, 0.28, 0.56, 0.08);
    shape.quadraticCurveTo(0.57, -0.13, 0.45, -0.25);
    shape.quadraticCurveTo(0.31, -0.33, 0.12, -0.24);
    shape.lineTo(0.02, -0.1);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.052,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -0.026);
    return geo;
  }, []);
  const hookGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.01, 0.1);
    shape.quadraticCurveTo(-0.15, 0.22, -0.31, 0.15);
    shape.quadraticCurveTo(-0.37, 0.07, -0.29, 0.0);
    shape.quadraticCurveTo(-0.2, -0.04, -0.1, 0.01);
    shape.lineTo(-0.01, -0.07);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.038,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.019);
    return geo;
  }, []);
  const edgeGeo = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.3, 0.365, 0.03),
          new THREE.Vector3(0.45, 0.33, 0.03),
          new THREE.Vector3(0.545, 0.2, 0.03),
          new THREE.Vector3(0.568, 0.06, 0.03),
          new THREE.Vector3(0.535, -0.11, 0.03),
          new THREE.Vector3(0.45, -0.255, 0.03),
          new THREE.Vector3(0.31, -0.33, 0.03),
          new THREE.Vector3(0.12, -0.245, 0.03),
        ]),
        44,
        0.012,
        6,
        false,
      ),
    [],
  );
  const inlayGeo = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          [
            new THREE.Vector3(0.095, 0.145, 0.031),
            new THREE.Vector3(0.245, 0.22, 0.031),
            new THREE.Vector3(0.395, 0.15, 0.031),
            new THREE.Vector3(0.425, 0.005, 0.031),
            new THREE.Vector3(0.355, -0.13, 0.031),
            new THREE.Vector3(0.2, -0.15, 0.031),
            new THREE.Vector3(0.085, -0.065, 0.031),
          ],
          true,
        ),
        48,
        0.008,
        5,
        true,
      ),
    [],
  );
  const helixGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 92;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = 0.16 + t * 2.05;
      const a = t * Math.PI * 2 * 5.2;
      const r = 0.041 + (1 - t) * 0.011;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 150, 0.011, 5, false);
  }, []);
  useEffect(
    () => () => {
      bladeGeo.dispose();
      hookGeo.dispose();
      edgeGeo.dispose();
      inlayGeo.dispose();
      helixGeo.dispose();
    },
    [bladeGeo, hookGeo, edgeGeo, inlayGeo, helixGeo],
  );

  const GOLD = { color: '#e6b64d', metalness: 0.88, roughness: 0.24, emissive: '#6b3f07', emissiveIntensity: 0.3 } as const;
  const STEEL = { color: '#c8d2df', roughness: 0.24, metalness: 0.88 } as const;
  const RED_CLOTH = { color: '#c42538', roughness: 0.56 } as const;
  const RED_DEEP = { color: '#8f1524', roughness: 0.62 } as const;

  return (
    <group position={[-6.15, 0, -6.32]} rotation-y={0.28} rotation-x={-0.17} rotation-z={0.06}>
      {/* long festive emerald shaft with a spiral red ribbon and gold thread */}
      <mesh position={[0, 1.28, 0]}>
        <cylinderGeometry args={[0.032, 0.04, 2.56, 18]} />
        <meshPhysicalMaterial color="#1b5a3c" roughness={0.5} metalness={0.18} clearcoat={0.45} clearcoatRoughness={0.32} />
      </mesh>
      <mesh geometry={helixGeo}>
        <meshStandardMaterial {...RED_CLOTH} />
      </mesh>
      {[0.14, 0.72, 1.56, 2.12].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.048, 0.048, 0.045, 16]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}
      {/* leather grip with gold ferrules */}
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.043, 0.045, 0.36, 16]} />
        <meshStandardMaterial color="#3f2615" roughness={0.78} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[0, 1.04 + i * 0.052, 0]}>
          <cylinderGeometry args={[0.046, 0.046, 0.026, 14]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#57211b' : '#6b2c22'} roughness={0.7} />
        </mesh>
      ))}
      {/* butt spike with gold collar */}
      <mesh position={[0, 0.02, 0]} rotation-x={Math.PI}>
        <coneGeometry args={[0.045, 0.18, 12]} />
        <meshPhysicalMaterial {...STEEL} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.05, 0.055, 0.06, 16]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>

      {/* ornate emerald halberd head */}
      <group position={[0, 2.25, 0]}>
        {/* socket, rings and long riveted langets */}
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.058, 0.066, 0.32, 20]} />
          <meshPhysicalMaterial color="#1f7a53" roughness={0.3} metalness={0.55} clearcoat={0.5} />
        </mesh>
        {[-0.1, 0.02, 0.14].map((y, i) => (
          <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[i === 1 ? 0.068 : 0.062, 0.015, 8, 26]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.037, -0.36, 0]}>
              <boxGeometry args={[0.016, 0.62, 0.07]} />
              <meshPhysicalMaterial color="#1f7a53" roughness={0.32} metalness={0.55} />
            </mesh>
            <mesh position={[side * 0.047, -0.36, 0]}>
              <boxGeometry args={[0.012, 0.58, 0.022]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
            {[-0.62, -0.44, -0.26, -0.1].map((y) => (
              <mesh key={y} position={[side * 0.055, y, 0.024]}>
                <sphereGeometry args={[0.015, 10, 8]} />
                <meshPhysicalMaterial {...GOLD} />
              </mesh>
            ))}
          </group>
        ))}

        {/* main emerald blade with gold edge, inlaid snowflake and ruby cabochon */}
        <mesh geometry={bladeGeo}>
          <meshPhysicalMaterial
            color="#155f40"
            roughness={0.38}
            metalness={0.3}
            clearcoat={0.45}
            clearcoatRoughness={0.26}
            emissive="#08271a"
            emissiveIntensity={0.25}
          />
        </mesh>
        <mesh geometry={edgeGeo}>
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh geometry={inlayGeo}>
          <meshPhysicalMaterial color="#f3d07a" metalness={0.8} roughness={0.26} emissive="#6b3f07" emissiveIntensity={0.22} />
        </mesh>
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((a, i) => (
          <mesh key={i} position={[0.275, 0.055, 0.036]} rotation-z={a}>
            <boxGeometry args={[0.012, 0.16, 0.012]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}
        <mesh position={[0.275, 0.055, 0.048]}>
          <sphereGeometry args={[0.028, 14, 12]} />
          <meshPhysicalMaterial color="#c42538" roughness={0.18} metalness={0.25} clearcoat={0.8} emissive="#5a0d17" emissiveIntensity={0.35} />
        </mesh>
        {[
          [0.12, 0.18],
          [0.42, 0.17],
          [0.44, -0.09],
          [0.3, -0.19],
        ].map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.038]}>
            <sphereGeometry args={[0.014, 10, 8]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}

        {/* curved steel back fluke with gilt edge */}
        <mesh geometry={hookGeo}>
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[-0.31, 0.095, 0]} rotation-z={0.55}>
          <coneGeometry args={[0.035, 0.16, 8]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>

        {/* tall fluted top spike with gold socket */}
        <mesh position={[0, 0.54, 0]}>
          <coneGeometry args={[0.056, 0.48, 8]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 0.3, 0]} rotation-z={Math.PI / 8}>
          <cylinderGeometry args={[0.058, 0.07, 0.1, 8]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0.79, 0]}>
          <sphereGeometry args={[0.034, 12, 10]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>

        {/* red ribbon bow with long trailing tails */}
        <group position={[0.01, -0.06, 0.07]}>
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * 0.105, 0.03, 0.02]} rotation-z={side * 0.55} rotation-y={side * 0.25} scale={[1, 0.56, 0.32]}>
                <sphereGeometry args={[0.095, 16, 12]} />
                <meshStandardMaterial {...RED_CLOTH} />
              </mesh>
              <mesh position={[side * 0.11, 0.028, 0.055]} rotation-z={side * 0.55} rotation-y={side * 0.25} scale={[0.7, 0.34, 0.2]}>
                <sphereGeometry args={[0.07, 14, 10]} />
                <meshStandardMaterial {...RED_DEEP} />
              </mesh>
              <mesh position={[side * 0.12, -0.19, 0.065]} rotation-z={side * 0.16} rotation-x={0.08}>
                <boxGeometry args={[0.075, 0.38, 0.014]} />
                <meshStandardMaterial {...RED_CLOTH} />
              </mesh>
              <mesh position={[side * 0.124, -0.38, 0.072]} rotation-z={side * 0.22}>
                <boxGeometry args={[0.075, 0.08, 0.014]} />
                <meshStandardMaterial {...RED_DEEP} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.028, 0.07]} scale={[1, 0.9, 0.8]}>
            <sphereGeometry args={[0.048, 14, 12]} />
            <meshStandardMaterial color="#e02f43" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.028, 0.093]}>
            <sphereGeometry args={[0.022, 12, 10]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        </group>

        {/* holly sprig */}
        <group position={[0.19, 0.02, 0.065]}>
          {[-0.5, 0.1, 0.7].map((a, i) => (
            <mesh key={i} position={[i * 0.025 - 0.025, i === 1 ? 0.04 : 0, 0]} rotation-z={a} scale={[1.25, 0.5, 0.28]}>
              <sphereGeometry args={[0.05, 12, 10]} />
              <meshStandardMaterial color={i === 1 ? '#2b7d55' : '#1e6b47'} roughness={0.68} />
            </mesh>
          ))}
          {[
            [0.0, 0.025, 0.026],
            [0.045, 0.012, 0.022],
            [0.022, -0.01, 0.02],
          ].map(([x, y, r], i) => (
            <mesh key={i} position={[x, y, 0.035]}>
              <sphereGeometry args={[r, 10, 8]} />
              <meshStandardMaterial color="#d72c3b" roughness={0.38} />
            </mesh>
          ))}
        </group>

        {/* hanging gold-capped red tassel */}
        <group position={[-0.11, -0.16, 0.045]}>
          <mesh position={[0, -0.12, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.24, 8]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <sphereGeometry args={[0.03, 12, 10]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <coneGeometry args={[0.045, 0.18, 12]} />
            <meshStandardMaterial {...RED_CLOTH} />
          </mesh>
          {[-0.022, 0, 0.022].map((x, i) => (
            <mesh key={i} position={[x, -0.46, 0]} rotation-z={x * 3}>
              <cylinderGeometry args={[0.006, 0.004, 0.08, 6]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
          ))}
        </group>
      </group>

      {/* little Christmas lights spiralling on the shaft */}
      {[0.48, 0.84, 1.62, 1.86, 2.0, 2.08].map((y, i) => (
        <group key={i} position={[0.42 * Math.sin(i * 1.37), y, 0.42 * Math.cos(i * 1.37)]}>
          <mesh>
            <sphereGeometry args={[0.026, 10, 8]} />
            <meshBasicMaterial color={['#ffd35a', '#ff6a5e', '#7fe6a8', '#ffd35a', '#7fd8ff', '#ff6a5e'][i]} toneMapped={false} />
          </mesh>
          <sprite scale={[0.35, 0.35, 1]}>
            <spriteMaterial
              map={glowTexture()}
              color={['#ffd35a', '#ff6a5e', '#7fe6a8', '#ffd35a', '#7fd8ff', '#ff6a5e'][i]}
              transparent
              opacity={0.5}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        </group>
      ))}
    </group>
  );
}
