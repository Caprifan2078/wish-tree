import type { ThreeEvent } from '@react-three/fiber';
import type { PublicWish } from '../../../../backend/shared/types';
import type { OrnamentSwing } from './ornamentPlacement';
import { WishOrnamentMemo } from './WishOrnament';

export function WishOrnaments({
  wishes,
  hoveredWishId,
  selectedId,
  swingRef,
  onHoverStart,
  onHoverMove,
  onHoverEnd,
  onSelect,
}: {
  wishes: PublicWish[];
  hoveredWishId: number | null;
  selectedId: number | null;
  swingRef: { current: OrnamentSwing };
  onHoverStart: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverMove: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverEnd: (wish: PublicWish) => void;
  onSelect: (wish: PublicWish) => void;
}) {
  return (
    <group>
      {wishes.map((wish) => (
        <WishOrnamentMemo
          key={wish.id}
          wish={wish}
          hovered={hoveredWishId === wish.id}
          selected={selectedId === wish.id}
          swingRef={swingRef}
          onHoverStart={onHoverStart}
          onHoverMove={onHoverMove}
          onHoverEnd={onHoverEnd}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}
