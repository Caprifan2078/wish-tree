import { useMemo } from 'react';
import * as THREE from 'three';
import { canvasTexture, nBumpTex } from '../textures/canvasTexture';
import { nDrawWood, nDrawWoodBump } from '../textures/wood';

/* ---------------------------- helpers ----------------------------- */
export function useNWood(tint = '#ffffff', rough = 0.4): THREE.MeshStandardMaterial {
  return useMemo(() => {
    const map = canvasTexture('n-wood-map', 512, 512, nDrawWood);
    const bump = nBumpTex('wood', 512, 512, nDrawWoodBump);
    return new THREE.MeshStandardMaterial({
      map,
      bumpMap: bump,
      bumpScale: 0.035,
      color: tint,
      roughness: rough,
      metalness: 0.06,
    });
  }, [tint, rough]);
}
