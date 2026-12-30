import { memo, Suspense, type ComponentProps, type RefObject } from 'react';
import type * as THREE from 'three';
import { ShadowFlags } from '../StaticMerge';
import { DetailedTree } from '../tree/DetailedTree';
import { FairyLights, LightHalos } from '../tree/FairyLights';
import { FrostDust } from '../tree/FrostDust';
import { Gifts } from '../tree/Gifts';
import { SpiralGarland } from '../tree/SpiralGarland';
import { StaticDecorations } from '../tree/StaticDecorations';
import { TreeStar } from '../tree/TreeStar';
import { TreeTrunk } from '../tree/TreeTrunk';
import { UnderTreeToys } from '../tree/UnderTreeToys';
import { WishOrnaments } from '../tree/WishOrnaments';
import { WishPickingCrown } from '../tree/WishPicking';
import { ROOM_TREE_SCALE } from './cameraPositions';
import { SceneResources } from './SceneResources';

const TreeTrunkMemo = memo(TreeTrunk);
const DetailedTreeMemo = memo(DetailedTree);
const FrostDustMemo = memo(FrostDust);
const FairyLightsMemo = memo(FairyLights);
const LightHalosMemo = memo(LightHalos);
const SpiralGarlandMemo = memo(SpiralGarland);
const TreeStarMemo = memo(TreeStar);
const GiftsMemo = memo(Gifts);
const UnderTreeToysMemo = memo(UnderTreeToys);
const StaticDecorationsMemo = memo(StaticDecorations);
const WishOrnamentsMemo = memo(WishOrnaments);

interface SceneTreeProps extends ComponentProps<typeof WishOrnaments> {
  inRoom: boolean;
  mobile: boolean;
  treeRef: RefObject<THREE.Group | null>;
}

export function SceneTree({ inRoom, mobile, treeRef, ...ornaments }: SceneTreeProps) {
  return (
    <SceneResources>
      <ShadowFlags version={inRoom}>
        <group ref={treeRef} scale={inRoom ? ROOM_TREE_SCALE : 1}>
          <TreeTrunkMemo />
          <DetailedTreeMemo needleDetailDistance={12} />
          {!inRoom && <WishPickingCrown />}
          <FrostDustMemo count={mobile ? 260 : 520} />
          <FairyLightsMemo />
          <LightHalosMemo step={mobile ? 7 : 4} />
          {!inRoom && <SpiralGarlandMemo />}
          <TreeStarMemo />
          <StaticDecorationsMemo />
          <Suspense fallback={null}>
            <ShadowFlags version={ornaments.wishes}>
              <WishOrnamentsMemo {...ornaments} />
            </ShadowFlags>
          </Suspense>
        </group>
        <group scale={inRoom ? ROOM_TREE_SCALE : 1}>
          <GiftsMemo />
          <UnderTreeToysMemo />
        </group>
      </ShadowFlags>
    </SceneResources>
  );
}
