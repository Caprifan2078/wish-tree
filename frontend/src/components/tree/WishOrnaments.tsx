import { useTexture } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { badgeInfo, type PublicWish } from '../../../../backend/shared/types';
import { cookieTextureUrls } from './ClanCookie';
import type { OrnamentSwing } from './ornamentPlacement';
import { WishOrnamentMemo } from './WishOrnament';

export function preloadWishTextures(wishes: PublicWish[]) {
  const badges = new Set(wishes.map(({ badge }) => badge));
  for (const id of badges) {
    const badge = badgeInfo(id);
    if (badge.kind === 'orb') useTexture.preload(badge.orb);
    if (badge.kind === 'figurine') useTexture.preload(cookieTextureUrls(badge.image));
  }
}

export function WishOrnaments({
  wishes,
  animatedWishId,
  onMounted,
  hoveredWishId,
  selectedId,
  swingRef,
  onHoverStart,
  onHoverMove,
  onHoverEnd,
  onSelect,
}: {
  wishes: PublicWish[];
  animatedWishId: number | null;
  onMounted?: (wishes: PublicWish[]) => void;
  hoveredWishId: number | null;
  selectedId: number | null;
  swingRef: { current: OrnamentSwing };
  onHoverStart: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverMove: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverEnd: (wish: PublicWish) => void;
  onSelect: (wish: PublicWish) => void;
}) {
  useLayoutEffect(() => {
    onMounted?.(wishes);
  }, [wishes, onMounted]);

  return (
    <group>
      {wishes.map((wish) => (
        <WishOrnamentMemo
          key={wish.id}
          wish={wish}
          animateEntrance={wish.id === animatedWishId}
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
