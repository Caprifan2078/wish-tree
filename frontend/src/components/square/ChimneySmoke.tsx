import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { seededRandom } from '../scene/seededRandom';
import { useAttachedFrame } from '../scene/useAttachedFrame';

let smokeTexture: THREE.CanvasTexture | undefined;

function getSmokeTexture() {
  if (smokeTexture) return smokeTexture;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Overlapping soft lobes give each puff an uneven silhouette.
  for (const [x, y, radius] of [
    [61, 64, 46],
    [47, 42, 34],
    [80, 48, 36],
    [88, 72, 32],
    [55, 85, 32],
    [34, 69, 27],
  ]) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, 'rgba(255,255,255,0.78)');
    gradient.addColorStop(0.42, 'rgba(255,255,255,0.52)');
    gradient.addColorStop(0.74, 'rgba(255,255,255,0.16)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  smokeTexture = new THREE.CanvasTexture(canvas);
  smokeTexture.colorSpace = THREE.SRGBColorSpace;
  smokeTexture.userData.shared = true;
  return smokeTexture;
}

export function ChimneySmoke({ capWidth, capDepth, houseRotation, strength }: {
  capWidth: number;
  capDepth: number;
  houseRotation: number;
  strength: number;
}) {
  const group = useRef<THREE.Group>(null);
  const puffs = useMemo(() => {
    const random = seededRandom(Math.round(strength * 100) * 10231);
    const count = 4 + Math.round(strength * 3);
    const offset = random();
    return Array.from({ length: count }, (_, i) => ({
      phase: offset + (i + random() * 0.4) / count,
      size: 0.86 + random() * 0.28,
      angle: random() * Math.PI * 2,
    }));
  }, [strength]);

  // Convert the shared wind direction to the rotated chimney's local coordinates.
  const windX = Math.cos(houseRotation);
  const windZ = Math.sin(houseRotation);
  const capEdge = Math.min(capWidth / (2 * Math.abs(windX)), capDepth / (2 * Math.abs(windZ)));
  const height = 1.65 + strength * 2.45;
  const spread = 0.76 + strength * 0.97;
  const opacity = 0.26 + strength * 0.42;
  const speed = 0.155 + strength * 0.055;

  useAttachedFrame(({ clock }) => {
    const children = group.current?.children;
    if (!children) return;
    const time = clock.elapsedTime;
    for (let i = 0; i < children.length; i++) {
      const puff = puffs[i];
      const sprite = children[i] as THREE.Sprite;
      const age = (time * speed + puff.phase) % 1;
      const exit = THREE.MathUtils.smoothstep(age, 0, 0.15);
      const rise = Math.max(0, (age - 0.12) / 0.88);
      const drift = exit * (capEdge + 0.13) + rise * (0.32 + strength * 0.82);
      const curl = Math.sin(rise * 7 - time * 0.55 + puff.angle) * rise * 0.38;

      sprite.position.set(
        windX * drift - windZ * curl,
        0.12 + rise * height,
        windZ * drift + windX * curl,
      );
      const size = (0.23 + exit * 0.28 + rise * spread) * puff.size;
      sprite.scale.set(size, size * 0.9, 1);
      sprite.material.rotation = puff.angle + rise * 0.8;
      sprite.material.opacity = opacity
        * THREE.MathUtils.smoothstep(age, 0.03, 0.2)
        * (1 - THREE.MathUtils.smoothstep(age, 0.34, 1));
    }
  });

  return (
    <group ref={group} name="chimney-smoke">
      {puffs.map(({ phase }) => (
        <sprite key={phase}>
          <spriteMaterial
            map={getSmokeTexture()}
            color="#c5cddd"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}
