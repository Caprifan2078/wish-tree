import { useTexture } from '@react-three/drei';
import { useEffect, useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import { type BadgeId, badgeInfo } from '../../../../backend/shared/types';
import clanShapesJson from '../../data/clanShapes.json';

/** 3D shaped Christmas figurine (elephant, horse, boar): extruded golden body + textured front/back planes. */
interface CookieShapeData {
  width: number;
  height: number;
  polygons: number[][][];
}
const COOKIE_SHAPES = clanShapesJson as Record<string, CookieShapeData>;

export function cookieTextureUrls(image: string) {
  return [image, image.replace('.webp', '-rough.webp')];
}

/** 3D gingerbread cookie ornaments for the mascot symbols (puffed baked cookie + icing artwork + hanging ribbon). */
export function ClanCookie({ badge }: { badge: BadgeId }) {
  const info = badgeInfo(badge);
  const [texture, rough] = useTexture(cookieTextureUrls(info.image!));
  useLayoutEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    rough.colorSpace = THREE.NoColorSpace;
  }, [texture, rough]);
  const data = COOKIE_SHAPES[badge] ?? COOKIE_SHAPES.elephant;
  const scale = 0.64 / Math.max(data.width, data.height);
  const bodyGeometry = useMemo(() => {
    const shapes = data.polygons.map((poly) => {
      const pts = poly.map(
        ([px, py]) =>
          new THREE.Vector2((px - data.width / 2) * scale, (data.height / 2 - py) * scale),
      );
      return new THREE.Shape(pts);
    });
    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 1,
    });
    geo.translate(0, 0, -0.0375);
    return geo;
  }, [data, scale]);
  useEffect(() => () => bodyGeometry.dispose(), [bodyGeometry]);

  const planeW = data.width * scale;
  const planeH = data.height * scale;
  let minPy = data.height;
  for (const poly of data.polygons) for (const pt of poly) if (pt[1] < minPy) minPy = pt[1];
  const topY = (data.height / 2 - minPy) * scale;

  return (
    <group>
      <mesh geometry={bodyGeometry}>
        <meshStandardMaterial color="#9a5f2c" roughness={0.82} metalness={0} />
      </mesh>
      <mesh position={[0, 0, 0.0605]}>
        <planeGeometry args={[planeW, planeH]} />
        <meshStandardMaterial
          map={texture}
          roughnessMap={rough}
          roughness={1}
          metalness={0}
          alphaTest={0.5}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={0}
        />
      </mesh>
      <mesh position={[0, 0, -0.0605]} rotation-y={Math.PI}>
        <planeGeometry args={[planeW, planeH]} />
        <meshStandardMaterial
          map={texture}
          roughnessMap={rough}
          roughness={1}
          metalness={0}
          alphaTest={0.5}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={0}
        />
      </mesh>
      {/* ribbon loop + small bow at the top of the cookie */}
      <mesh position={[0, topY + 0.035, 0]}>
        <torusGeometry args={[0.034, 0.011, 10, 26]} />
        <meshStandardMaterial color="#d92d3f" roughness={0.4} metalness={0.15} />
      </mesh>
      <mesh position={[0, topY + 0.002, 0]}>
        <cylinderGeometry args={[0.028, 0.034, 0.035, 14]} />
        <meshStandardMaterial color="#d92d3f" roughness={0.4} metalness={0.15} />
      </mesh>
      <mesh position={[0.055, topY + 0.002, 0.01]} rotation-z={-0.5} scale={[1, 0.62, 0.35]}>
        <sphereGeometry args={[0.052, 14, 10]} />
        <meshStandardMaterial color="#d92d3f" roughness={0.4} />
      </mesh>
      <mesh position={[-0.055, topY + 0.002, 0.01]} rotation-z={0.5} scale={[1, 0.62, 0.35]}>
        <sphereGeometry args={[0.052, 14, 10]} />
        <meshStandardMaterial color="#d92d3f" roughness={0.4} />
      </mesh>
    </group>
  );
}
