import { useTexture } from '@react-three/drei';
import { memo, useLayoutEffect } from 'react';
import { SRGBColorSpace } from 'three';
import { BAR_PAINTINGS } from '../lib/barPaintings';
import { NBackWall } from './bar/architecture/BackWall';
import { NCanopy } from './bar/architecture/Canopy';
import { NPubShellV2 } from './bar/architecture/PubShell';
import { GoblinPunch } from './bar/attractions/GoblinPunch';
import { Kaban } from './bar/attractions/Kaban';
import { NFramedArt } from './bar/decor/FramedArt';
import { NLeftWallDecor, NRightWallDecor } from './bar/decor/WallDecor';
import { NDust } from './bar/Dust';
import { NBackBar } from './bar/furniture/BackBar';
import { NCounter } from './bar/furniture/Counter';
import { NHall } from './bar/Hall';
import { NLightingV2 } from './bar/Lighting';

const BAR_ARTWORK = { ...BAR_PAINTINGS, kaban: '/kaban.webp' };

export default function GarlicBar({ onKaban }: { onKaban?: () => void }) {
  const artwork = useTexture(BAR_ARTWORK);
  useLayoutEffect(() => {
    for (const texture of Object.values(artwork)) {
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
    }
  }, [artwork]);

  return (
    <group>
      <NPubShellV2 />
      <NBackWall />
      <NBackBar />
      <NCounter />
      <NCanopy />
      <NLeftWallDecor paintings={artwork} />
      <NRightWallDecor bridge={artwork.stoneBridge} />
      <NFramedArt x={1.32} y={2.67} z={-7.10} w={0.84} h={1.18} art={artwork.punch} wood="#4b2e20" brass="#bd9355" />
      <NHall />
      <NLightingV2 />
      <NDust />
      <Kaban texture={artwork.kaban} onKaban={onKaban} position={[-2.3, 0, -6.5]} />
      <GoblinPunch x={-0.55} z={-6.26} rotY={0} />
    </group>
  );
}

export const GarlicBarMemo = memo(GarlicBar);
