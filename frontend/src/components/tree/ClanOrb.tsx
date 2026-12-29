import { useTexture } from '@react-three/drei';
import { useLayoutEffect } from 'react';
import * as THREE from 'three';
import { type BadgeId, badgeInfo } from '../../../../backend/shared/types';
import { glowTexture } from '../scene/glowTexture';

/** 3D glossy Christmas orb for the two clan crests: high-poly textured sphere + gold cap and bow. */
export function ClanOrb({ badge }: { badge: BadgeId }) {
  const info = badgeInfo(badge);
  const texture = useTexture(info.orb!);
  useLayoutEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
  }, [texture]);
  return (
    <group>
      <mesh rotation-y={-Math.PI / 2}>
        <sphereGeometry args={[0.255, 72, 56]} />
        <meshPhysicalMaterial
          map={texture}
          roughness={0.16}
          metalness={0.22}
          clearcoat={1}
          clearcoatRoughness={0.08}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={0.07}
        />
      </mesh>
      <sprite position={[-0.095, 0.11, 0.21]} scale={[0.26, 0.26, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffffff"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <mesh position={[0, 0.27, 0]}>
        <torusGeometry args={[0.082, 0.014, 10, 40]} />
        <meshStandardMaterial
          color="#f6c453"
          metalness={0.92}
          roughness={0.2}
          emissive="#7a4a10"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[0, 0.312, 0]}>
        <cylinderGeometry args={[0.052, 0.068, 0.075, 24]} />
        <meshStandardMaterial
          color="#f6c453"
          metalness={0.92}
          roughness={0.2}
          emissive="#7a4a10"
          emissiveIntensity={0.42}
        />
      </mesh>
      <mesh position={[0, 0.365, 0]}>
        <torusGeometry args={[0.033, 0.012, 10, 28]} />
        <meshStandardMaterial color="#f6c453" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0.06, 0.335, 0.025]} rotation-z={-0.55} scale={[1, 0.6, 0.4]}>
        <sphereGeometry args={[0.058, 14, 10]} />
        <meshStandardMaterial color="#c92635" roughness={0.45} />
      </mesh>
      <mesh position={[-0.06, 0.335, 0.025]} rotation-z={0.55} scale={[1, 0.6, 0.4]}>
        <sphereGeometry args={[0.058, 14, 10]} />
        <meshStandardMaterial color="#c92635" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.335, 0.035]}>
        <sphereGeometry args={[0.03, 12, 10]} />
        <meshStandardMaterial color="#e53545" roughness={0.4} />
      </mesh>
    </group>
  );
}
