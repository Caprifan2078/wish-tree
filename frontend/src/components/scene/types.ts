import type { PublicWish } from '../../../../backend/shared/types';

export interface HoverInfo {
  wish: PublicWish;
  x: number;
  y: number;
}

export type SceneKind = 'square' | 'room' | 'bar';

export interface TreeSceneProps {
  wishes: PublicWish[];
  scene: SceneKind;
  animatedWishId: number | null;
  snow: boolean;
  autoRotate: boolean;
  selectedId: number | null;
  onHoverChange: (info: HoverInfo | null) => void;
  onSelect: (wish: PublicWish) => void;
  onClearSelection: () => void;
  onReady?: (scene: SceneKind) => void;
  onEnterRoom?: () => void;
  onOpenMeetupPhoto?: () => void;
  onEnterBar?: () => void;
  onKaban?: () => void;
  onManualRotate?: () => void;
}
