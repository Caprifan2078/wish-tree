import { events, type RootStore } from '@react-three/fiber';
import { DoubleSide, LatheGeometry, Vector2 } from 'three';
import { TREE_BASE_Y, TREE_TOP_Y, treeSurfaceRadius } from './treeProfile';

export const WISH_PICK_TARGET = { wishPickTarget: true };
const CROWN_OCCLUDER = { wishCrownOccluder: true };
const CROWN_SEGMENTS = 12;
const crownProfile = Array.from({ length: CROWN_SEGMENTS }, (_, i) => {
  const y = TREE_BASE_Y + (TREE_TOP_Y - TREE_BASE_Y) * (i / CROWN_SEGMENTS);
  return new Vector2(treeSurfaceRadius(y) * 0.9, y);
});
const crownGeometry = new LatheGeometry([
  new Vector2(0, TREE_BASE_Y),
  ...crownProfile,
  new Vector2(0, TREE_TOP_Y),
], 32);

export function wishPickingEvents(store: RootStore) {
  const manager = events(store);
  manager.filter = (hits) => {
    const crown = hits.find((hit) => hit.object.userData.wishCrownOccluder);
    if (!crown) return hits;
    // Remove only blocked wishes so other scene controls and pointer misses still work.
    return hits.filter((hit) => hit !== crown &&
      (!hit.object.userData.wishPickTarget || hit.distance < crown.distance));
  };
  return manager;
}

export function WishPickingCrown() {
  // The simplified crown covers dense foliage without raycasting thousands of branch cards.
  // A move handler registers it with R3F, and the event filter consumes its hits.
  return (
    <mesh geometry={crownGeometry} visible={false} userData={CROWN_OCCLUDER} onPointerMove={() => {}}>
      <meshBasicMaterial side={DoubleSide} />
    </mesh>
  );
}
